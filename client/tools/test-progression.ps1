# Exercise the shipped binaries in a new directory. Never start the test
# server in dist/ or point its save files at an existing game.
[CmdletBinding()]
param(
    [ValidateSet('all','1','2','3','4')]
    [string]$Region = 'all',
    [int]$Width = 1280,
    [int]$Height = 720
)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../..')).Path
$archive = Join-Path $root 'dist/Stoneward-win64.zip'
$work = Join-Path $root ('.lin/expedition-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
Write-Host "Expedition files $work"
Expand-Archive -LiteralPath $archive -DestinationPath $work

function Invoke-StonewardRun {
    param([string]$Mode, [string]$Name, [bool]$IdleExit)
    $log = Join-Path $work "$Name-server.log"
    $server = Start-Process -FilePath (Join-Path $work 'StonewardServer.exe') -WorkingDirectory $work -WindowStyle Hidden -ArgumentList '--port=0','--idle','--save' -RedirectStandardOutput $log -PassThru
    try {
        $port = 0
        for ($i = 0; $i -lt 120; $i++) {
            Start-Sleep -Milliseconds 100
            $output = Get-Content -LiteralPath $log -Raw -Encoding utf8
            if ($output -match '127\.0\.0\.1:(\d+) .+local saves') {
                $port = [int]$Matches[1]
                break
            }
            if ($server.HasExited) { break }
        }
        if (!$port -or $server.HasExited) { throw "Cannot start test server. Check $log" }
        $trace = Join-Path $work "$Name.log"
        & (Join-Path $work 'Stoneward.exe') "--port=$port" --slot=3 $Mode "--width=$Width" "--height=$Height" --benchmark --mute | Tee-Object -FilePath $trace | ForEach-Object {
            if ($_ -notmatch '^fps ') { Write-Host $_ }
        }
        if ($LASTEXITCODE -ne 0) { throw "Native client failed. Check $trace" }
        if ($IdleExit) {
            if (!$server.WaitForExit(65000) -or $server.ExitCode -ne 0) { throw 'The idle server did not exit normally' }
        }
        return Get-Content -LiteralPath $trace -Raw
    } finally {
        if (!$server.HasExited) { $server.Kill(); $server.WaitForExit() }
        $server.Dispose()
    }
}

$expected = if ($Region -eq 'all') { 15 } else { 1 -shl ([int]$Region - 1) }
$rank = if ($Region -eq 'all') { 4 } else { 1 }
Push-Location -LiteralPath $work
try {
    $play = Invoke-StonewardRun "--forge=$Region" 'field' $true
    $match = [regex]::Match($play, "profile auto power (\d+) rank $rank equipped $expected redeemed $expected lights $rank")
    if (!$match.Success) { throw 'Field profile, equipment or journal mismatch' }
    $power = [int]$match.Groups[1].Value
    $wards = [regex]::Matches($play, 'ward zone 100[1-4] ember [1-3] hp ([1-9]\d*) -> \1 deaths 0')
    if ($wards.Count -ne $rank -or $play -match 'field death') {
        throw 'Missing protection, changed HP while forging, or an unexpected death'
    }
    $files = @(Get-ChildItem -LiteralPath (Join-Path $work 'saves') -File)
    if ($files.Count -ne 2 -or ($files.Name -notmatch '^slot-3-[01]\.json$')) {
        throw 'Expected two generations for slot 3 only'
    }
    $resume = Invoke-StonewardRun '--tour' 'resume' $false
    if ($resume -notmatch "profile auto power $power rank $rank equipped $expected redeemed $expected lights $rank") {
        throw 'Reloaded profile differs from the saved one'
    }
    if ($resume -notmatch 'fight dungeon_cleared credit true' -or $resume -notmatch "profile auto power \d+ rank $rank equipped $expected redeemed $expected lights $rank\s+result room 2") {
        throw 'Dungeon settlement or equipment after reload failed'
    }
    Write-Host "Verified progression, normal idle exit, restore and dungeon at $power power"
} finally {
    Pop-Location
}
