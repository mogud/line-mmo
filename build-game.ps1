# Windows x64. Run from any working directory with Lin on PATH.
[CmdletBinding()]
param([switch]$ClientOnly, [switch]$Zip)
$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath $PSScriptRoot
try {
    $dist = Join-Path $PSScriptRoot 'dist'
    $assets = Join-Path $dist 'assets'
    $buildRaylib = Join-Path $PSScriptRoot '../raylib/scripts/build_shared.ps1'
    if (!(Test-Path -LiteralPath $buildRaylib -PathType Leaf)) {
        throw 'Update the sibling lin-community/raylib checkout. Expected ../raylib/scripts/build_shared.ps1'
    }
    & $buildRaylib -OutDir $dist
    New-Item -Path $assets -ItemType Directory -Force | Out-Null
    Get-ChildItem -File -LiteralPath 'client/assets' | Copy-Item -Destination $assets -Force
    # Bake the game's actual character repertoire at build time.
    $set = [System.Collections.Generic.SortedSet[char]]::new()
    foreach ($code in 32..126) { [void]$set.Add([char]$code) }
    Get-ChildItem -Path 'client/src','shared/src' -Filter '*.lin' -File -Recurse | ForEach-Object {
        foreach ($c in [IO.File]::ReadAllText($_.FullName).ToCharArray()) {
            if ([int]$c -ge 127) { [void]$set.Add($c) }
        }
    }
    [IO.File]::WriteAllText("$assets/glyphs.txt", ($set -join ''), [Text.UTF8Encoding]::new($false))
    foreach ($project in @('client', 'devserver')) {
        if ($project -eq 'devserver' -and $ClientOnly) { continue }
        if (!(Test-Path -LiteralPath "$project/.lin/deps")) {
            if (Test-Path -LiteralPath '.lin/deps') {
                New-Item "$project/.lin" -ItemType Directory -Force | Out-Null
                Copy-Item -LiteralPath '.lin/deps' -Destination "$project/.lin/deps" -Recurse
            } else {
                Push-Location $project
                try {
                    lin fetch
                    if ($LASTEXITCODE -ne 0) { throw "Cannot fetch $project dependencies" }
                } finally { Pop-Location }
            }
        }
        $exe = if ($project -eq 'client') { 'Stoneward.exe' } else { 'StonewardServer.exe' }
        lin build $project -o "$dist/$exe"
        if ($LASTEXITCODE -ne 0) { throw "Build failed: $project" }
    }
    $bundle = @('Stoneward.exe','StonewardServer.exe','raylib.dll','RAYLIB-LICENSE.txt','GLFW-LICENSE.txt')
    foreach ($file in @('Play.cmd','Player2.cmd','README.txt')) {
        $raw = [IO.File]::ReadAllText("$PSScriptRoot/client/packaging/$file")
        [IO.File]::WriteAllText("$dist/$file", ($raw -replace "\r?\n","`r`n"), [Text.UTF8Encoding]::new($false))
        $bundle += $file
    }
    if ($Zip) {
        $files = @($bundle | ForEach-Object { Join-Path $dist $_ })
        $files += $assets
        Compress-Archive -LiteralPath $files -DestinationPath "$dist/Stoneward-win64.zip" -CompressionLevel Optimal -Force
    }
    Write-Host "Built $dist"
} finally {
    Pop-Location
}
