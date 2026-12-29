@echo off
setlocal
pushd "%~dp0" || exit /b 1

rem PyInstaller onefile needs a writable TEMP directory.  Some Windows
rem environments cannot extract into the default user Temp folder, so use
rem a project-local directory on the same drive as dispatch.exe instead.
set "TMPEXE=%CD%\.tmp-desktop-run"
if not exist "%TMPEXE%" mkdir "%TMPEXE%" >nul 2>nul
if errorlevel 1 (
    echo Failed to create temporary directory: %TMPEXE%
    popd
    pause
    exit /b 1
)

set "TEMP=%TMPEXE%"
set "TMP=%TMPEXE%"
start "" "%CD%\dispatch.exe" %*
if errorlevel 1 (
    echo Failed to start dispatch.exe
    popd
    pause
    exit /b 1
)

popd
endlocal
