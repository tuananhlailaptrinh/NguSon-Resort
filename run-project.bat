@echo off
echo ===================================================
echo   Ngu Son Resort & Spa - Management System
echo   Starting Backend and Frontend Services...
echo ===================================================

:: Start Backend
echo [1/2] Launching Spring Boot Backend...
start "SMMS Backend" cmd /k "cd 05-Development\backend && mvn spring-boot:run"

:: Start Frontend
echo [2/2] Launching React Frontend (Vite)...
start "SMMS Frontend" cmd /k "cd 05-Development\frontend && npm run dev"

echo ===================================================
echo   Services launched in separate windows.
echo   Press any key to exit this launcher.
echo ===================================================
pause
