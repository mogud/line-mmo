@echo off
setlocal
pushd "%~dp0"
powershell.exe -NoProfile -NonInteractive -Command "if ([Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners().Port -notcontains 17410) { Start-Process -FilePath '.\StonewardServer.exe' -ArgumentList '--idle','--save' -WindowStyle Hidden }"
if /i "%~1"=="Player2" (
    start "" /b ".\Stoneward.exe" --slot=2 --width=960 --height=540
) else (
    start "" /b ".\Stoneward.exe" --slot=1
)
popd
endlocal
