@echo off
echo ===================================================
echo   Ngu Son Resort & Spa - Management System
echo   Starting Backend and Frontend Services...
echo ===================================================

:: Resolve project root (where this bat file lives)
set "PROJECT_ROOT=%~dp0"

:: Use bundled Maven inside the backend folder
set "MAVEN_HOME=%PROJECT_ROOT%05-Development\backend\apache-maven-3.9.6"
set "MVN_CMD=%MAVEN_HOME%\bin\mvn.cmd"

:: Verify bundled Maven exists
if not exist "%MVN_CMD%" (
    echo [ERROR] Bundled Maven not found at: %MVN_CMD%
    echo         Falling back to system mvn...
    set "MVN_CMD=mvn"
)

:: Start Backend
echo [1/2] Launching Spring Boot Backend...
start "SMMS Backend" cmd /k "cd /d "%PROJECT_ROOT%05-Development\backend" && "%MVN_CMD%" spring-boot:run"

:: Start Frontend
echo [2/2] Launching React Frontend (Vite)...
start "SMMS Frontend" cmd /k "cd /d "%PROJECT_ROOT%05-Development\frontend" && npm run dev"

echo ===================================================
echo   Services launched in separate windows.
echo   Press any key to exit this launcher.
echo ===================================================
pause
