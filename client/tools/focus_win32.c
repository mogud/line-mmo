// Optional integration test for two packaged clients. Only the processes below
// share a private desktop and input queue. Never switch the user's desktop.
#define _WIN32_WINNT 0x0601
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <wchar.h>

typedef struct {
    PROCESS_INFORMATION process;
    HWND window;
    DWORD thread;
    unsigned foreign;
} Player;

static Player players[2];
static WCHAR desktopName[96];
static HANDLE job;

static void fail(const char *message)
{
    fprintf(stderr, "%s (last Win32 error %lu)\n", message, GetLastError());
    for (int i = 0; i < 2; ++i) {
        DWORD code;
        HANDLE p = players[i].process.hProcess;
        if (p && GetExitCodeProcess(p, &code) && code != STILL_ACTIVE)
            fprintf(stderr, "Player %d exited with 0x%08lx\n", i + 1, code);
    }
    exit(1);
}

// Shared input queues can block synchronously if a window stops pumping events.
static DWORD WINAPI watchdog(void *seconds)
{
    Sleep((DWORD)(UINT_PTR)seconds * 1000);
    fputs("Focus test timed out\n", stderr);
    ExitProcess(1);
}

static void launch(PROCESS_INFORMATION *process, WCHAR *cmd, const WCHAR *dir, const WCHAR *log)
{
    SECURITY_ATTRIBUTES sa = { sizeof(sa), NULL, TRUE };
    STARTUPINFOW si = {0};
    si.cb = sizeof(si);
    si.lpDesktop = desktopName;
    si.dwFlags = STARTF_USESTDHANDLES;
    si.hStdInput = CreateFileW(L"NUL", GENERIC_READ, FILE_SHARE_READ | FILE_SHARE_WRITE,
                              &sa, OPEN_EXISTING, FILE_ATTRIBUTE_NORMAL, NULL);
    si.hStdOutput = si.hStdError = CreateFileW(log, GENERIC_WRITE, FILE_SHARE_READ,
                                               &sa, CREATE_ALWAYS, FILE_ATTRIBUTE_NORMAL, NULL);
    if (si.hStdInput == INVALID_HANDLE_VALUE || si.hStdOutput == INVALID_HANDLE_VALUE)
        fail("Cannot open test logs");
    DWORD flags = CREATE_NO_WINDOW | CREATE_SUSPENDED;
    if (!CreateProcessW(NULL, cmd, NULL, NULL, TRUE, flags, NULL, dir, &si, process))
        fail("Cannot launch test process");
    CloseHandle(si.hStdInput);
    CloseHandle(si.hStdOutput);
    if (!AssignProcessToJobObject(job, process->hProcess)) {
        TerminateProcess(process->hProcess, 1);
        fail("Cannot isolate test process");
    }
    if (ResumeThread(process->hThread) == (DWORD)-1) fail("Cannot resume test process");
    CloseHandle(process->hThread);
}

static int startServer(void)
{
    PROCESS_INFORMATION server;
    WCHAR cmd[] = L"player1\\StonewardServer.exe --port=0 --idle";
    launch(&server, cmd, L"player1", L"server.log");
    for (int attempt = 0; attempt < 200; ++attempt) {
        Sleep(50);
        if (WaitForSingleObject(server.hProcess, 0) != WAIT_TIMEOUT) fail("Server exited");
        FILE *log = fopen("server.log", "rb");
        if (!log) continue;
        char line[512] = {0};
        fread(line, 1, sizeof(line) - 1, log);
        fclose(log);
        int port;
        if (strchr(line, '\n') && sscanf(line, "Stoneward | 127.0.0.1:%d", &port) == 1) {
            CloseHandle(server.hProcess);
            return port;
        }
    }
    fail("Server did not report a loopback port");
    return 0;
}

static BOOL CALLBACK findWindow(HWND window, LPARAM unused)
{
    (void)unused;
    DWORD pid;
    DWORD thread = GetWindowThreadProcessId(window, &pid);
    for (int i = 0; i < 2; ++i) {
        Player *p = &players[i];
        if (pid != p->process.dwProcessId) continue;
        // Check presence only. A GLFW property contains a process-local pointer.
        if (GetPropW(window, L"GLFW")) {
            p->window = window;
            p->thread = thread;
        }
    }
    return TRUE;
}

static void transfer(int target)
{
    HWND window = players[target].window;
    SetActiveWindow(window);
    SetFocus(window);
    Sleep(90);
    for (int i = 0; i < 2; ++i) {
        Player *p = &players[i];
        GUITHREADINFO state = {0};
        state.cbSize = sizeof(state);
        if (!GetGUIThreadInfo(p->thread, &state) ||
            state.hwndActive != window || state.hwndFocus != window)
            fail("Unexpected active window or keyboard focus");
        if (i != target) ++p->foreign;
        DWORD_PTR reply;
        if (!SendMessageTimeoutW(p->window, WM_NULL, 0, 0, SMTO_ABORTIFHUNG | SMTO_BLOCK, 2000, &reply))
            fail("Unresponsive game window");
    }
}

int main(int argc, char **argv)
{
    int team = argc == 2 && !strcmp(argv[1], "party");
    int seconds = argc == 2 && !team ? atoi(argv[1]) : 0;
    if (seconds < 0 || seconds > 1800) return 2;
    SetErrorMode(SEM_FAILCRITICALERRORS | SEM_NOGPFAULTERRORBOX);
    swprintf(desktopName, 96, L"Stoneward-%lu-%llu", GetCurrentProcessId(), GetTickCount64());
    DWORD rights = DESKTOP_CREATEWINDOW | DESKTOP_CREATEMENU | DESKTOP_READOBJECTS |
                   DESKTOP_WRITEOBJECTS | DESKTOP_ENUMERATE;
    HDESK desktop = CreateDesktopW(desktopName, NULL, NULL, 0, rights, NULL);
    if (!desktop || !SetThreadDesktop(desktop)) fail("Cannot create isolated desktop");
    MSG msg;
    PeekMessageW(&msg, NULL, 0, 0, PM_NOREMOVE); // Ensure the driver has an input queue.

    // The OS reaps only our own children on timeout, early failure or normal exit.
    job = CreateJobObjectW(NULL, NULL);
    JOBOBJECT_EXTENDED_LIMIT_INFORMATION limits = {0};
    limits.BasicLimitInformation.LimitFlags = JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE;
    if (!job || !SetInformationJobObject(job, JobObjectExtendedLimitInformation, &limits, sizeof(limits)))
        fail("Cannot create test job");
    HANDLE timer = CreateThread(NULL, 0, watchdog, (void *)(UINT_PTR)(seconds + 110), 0, NULL);
    if (!timer) fail("Cannot start watchdog");
    CloseHandle(timer);

    int port = startServer();
    for (int i = 0; i < 2; ++i) {
        WCHAR cmd[256];
        swprintf(cmd, 256, L"player%d\\Stoneward.exe --port=%d --slot=%d --width=960 --height=540 %ls",
                 i + 1, port, i + 1, seconds ? L"--mute" : team ? L"--party-tour" : L"--tour");
        launch(&players[i].process, cmd, i ? L"player2" : L"player1", i ? L"player2.log" : L"player1.log");
    }
    for (int tries = 0; !players[0].window || !players[1].window; ++tries) {
        if (tries >= 300) fail("Missing game window");
        Sleep(50);
        EnumDesktopWindows(desktop, findWindow, 0);
        for (int i = 0; i < 2; ++i)
            if (WaitForSingleObject(players[i].process.hProcess, 0) != WAIT_TIMEOUT)
                fail("Early client exit");
    }
    for (int i = 0; i < 2; ++i) ShowWindowAsync(players[i].window, SW_SHOWNOACTIVATE);
    Sleep(1200);
    DWORD driver = GetCurrentThreadId();
    for (int i = 0; i < 2; ++i)
        if (!AttachThreadInput(driver, players[i].thread, TRUE)) fail("Cannot share test input queue");

    ULONGLONG start = GetTickCount64();
    int target = GetActiveWindow() == players[0].window ? 1 : 0;
    unsigned count = 0;
    do {
        transfer(target);
        target = 1 - target;
        ++count;
    } while (seconds ? GetTickCount64() - start < (ULONGLONG)seconds * 1000 : count < 40);
    printf("%u focus checks in %llu ms. Foreign active HWNDs observed per client: %u and %u\n",
           count, GetTickCount64() - start, players[0].foreign, players[1].foreign);
    for (int i = 0; i < 2; ++i) {
        if (!players[i].foreign) fail("Missing foreign active window");
        if (!AttachThreadInput(driver, players[i].thread, FALSE)) fail("Cannot detach input queue");
        if (seconds) PostMessageW(players[i].window, WM_CLOSE, 0, 0);
    }
    for (int i = 0; i < 2; ++i) {
        DWORD code;
        HANDLE p = players[i].process.hProcess;
        if (WaitForSingleObject(p, 72000) != WAIT_OBJECT_0) fail("Client did not exit");
        if (!GetExitCodeProcess(p, &code) || code != 0) fail("Client failed");
    }
    CloseHandle(job);
    return 0;
}
