@echo off
setlocal
pushd "%~dp0"
powershell.exe -NoProfile -NonInteractive -Command "if (-not (Get-Process -Name StonewardServer -ErrorAction SilentlyContinue)) { Start-Process -FilePath '.\StonewardServer.exe' -ArgumentList '--idle' -WindowStyle Hidden }"
start "" /b ".\Stoneward.exe" --slot=2 --width=960 --height=540
popd
endlocal
