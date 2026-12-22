# Run from any directory after build-game.ps1 -Zip. Requires a Windows graphics session.
[CmdletBinding()]
param([ValidateRange(0, 1800)][int]$StressSeconds = 0)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath "$PSScriptRoot/../..").Path
$archive = Join-Path $root 'dist/Stoneward-win64.zip'
if (!(Test-Path -LiteralPath $archive)) { throw 'Run build-game.ps1 -Zip first.' }
$work = (New-Item -ItemType Directory -Path "$root/.lin/focus-check" -Force).FullName
Push-Location -LiteralPath $work
try {
    # Each client writes its own tour screenshots beside its executable.
    foreach ($slot in 1,2) {
        Expand-Archive -LiteralPath $archive -DestinationPath "player$slot" -Force
    }
    & gcc.exe -std=c11 -O2 -Wall -Wextra -static-libgcc "$PSScriptRoot/focus_win32.c" -luser32 -o check.exe
    if ($LASTEXITCODE) { throw 'Cannot compile Windows focus check' }
    & .\check.exe $StressSeconds
    if ($LASTEXITCODE) { throw "Focus check failed. Logs are in $work" }
    if (!$StressSeconds) {
        foreach ($slot in 1,2) {
            $log = Get-Content -LiteralPath "player$slot.log" -Raw -Encoding UTF8
            if ($log -notmatch 'world crossings [4-9]\d* ' -or
                $log -notmatch 'fight dungeon_cleared credit true' -or
                $log -notmatch 'result room \d+') {
                throw "Player $slot did not finish the tour. See $work\player$slot.log"
            }
        }
        Write-Host 'Both clients crossed four zone boundaries and received their dungeon rewards.'
    }
    Write-Host "PASS. Logs and screenshots are in $work"
} finally {
    Pop-Location
}
