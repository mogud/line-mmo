# Run from any directory after build-game.ps1 -Zip. Requires a Windows graphics session.
[CmdletBinding(DefaultParameterSetName='Stress')]
param(
    [Parameter(ParameterSetName='Stress')][ValidateRange(0, 1800)][int]$StressSeconds = 0,
    [Parameter(ParameterSetName='Coop')][switch]$Party
)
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
    $mode = if ($Party) { 'party' } else { $StressSeconds }
    & .\check.exe $mode
    if ($LASTEXITCODE) { throw "Focus check failed. Logs are in $work" }
    if ($Party) {
        $sum = 0
        $room = 0
        $max = 0
        foreach ($slot in 1,2) {
            $log = Get-Content -LiteralPath "player$slot.log" -Raw -Encoding UTF8
            if ($log -notmatch 'reunion room 1002' -or
                $log -notmatch 'fight dungeon_cleared credit true' -or
                $log -notmatch 'team instance (\d+) members 2 crossings [1-9]\d*') {
                throw "Incomplete co-op route for player $slot. See $work\player$slot.log"
            }
            $id = [int]$Matches[1]
            if ($room -and $id -ne $room) { throw 'Players entered different dungeons.' }
            $room = $id
            if ($log -notmatch 'damage (\d+) max (\d+)') { throw 'Missing settlement.' }
            if ($max -and $max -ne [int]$Matches[2]) { throw 'Boss HP mismatch.' }
            $max = [int]$Matches[2]
            $sum += [int]$Matches[1]
        }
        if ($sum -ne $max -or $max -le 0) { throw "Damage mismatch $sum / $max" }
        Write-Host "Both players reached the same camp and cleared room $room together. Total damage $sum."
    } elseif (!$StressSeconds) {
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
