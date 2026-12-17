@echo off
setlocal
pushd "%~dp0" || exit /b 1
if not defined CARGO_HOME set "CARGO_HOME=%USERPROFILE%\.cargo"
set "PATH=%PATH%;%CARGO_HOME%\bin"

cargo build --locked --release --target-dir target
set "result=%errorlevel%"
if "%result%"=="0" (
    echo Built "%CD%\target\release\sweet-potato.exe"
) else (
    echo Build failed. Check the error above. If SweetPotato is running, close it and retry.
)
popd
if /i not "%~1"=="--no-pause" pause
exit /b %result%
