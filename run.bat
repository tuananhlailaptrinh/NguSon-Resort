@echo off
title Ngu Son Resort - Khoi Dong Toan Bo Du An
color 0E

echo ==========================================================
echo               NGU SON RESORT - ALL-IN-ONE DEV RUNNER
echo ==========================================================
echo.
echo [*] Dang kiem tra cac dieu kien moi truong...
echo.

:: 1. Kiem tra Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    color 0C
    echo [LOI] Node.js chua duoc cai dat hoac chua duoc cau hinh bien moi truong PATH!
    echo Vui long tai va cai dat tai: https://nodejs.org/
    pause
    exit /b
)
echo [OK] Node.js da san sang.

:: 2. Kiem tra Java
where java >nul 2>nul
if %errorlevel% neq 0 (
    color 0C
    echo [LOI] Java JDK chua duoc cai dat hoac chua duoc cau hinh bien moi truong PATH!
    echo Vui long cai dat JDK 17 tro len.
    pause
    exit /b
)
echo [OK] Java JDK da san sang.

echo.
echo [*] Bat dau khoi dong cac ung dung...
echo.

:: 3. Khoi dong Backend
echo [+] Dang bat Backend (Spring Boot)...
start "Backend - Spring Boot (Port 8080)" cmd /k "cd 05-Development\backend && set JAVA_HOME=C:\Users\Administrator\.vscode\extensions\redhat.java-1.54.0-win32-x64\jre\21.0.10-win32-x86_64&& .\apache-maven-3.9.6\bin\mvn.cmd spring-boot:run -Dmaven.test.skip=true"

:: 4. Khoi dong Frontend
echo [+] Dang bat Frontend (Vite - React)...
start "Frontend - Vite (Port 5173)" cmd /k "cd 05-Development\frontend && npm run dev"

echo.
echo ==========================================================
echo [HOAN THANH] Da bat ca hai server trong cua so rieng!
echo - API Backend: http://localhost:8080/api
echo - Web Frontend: http://localhost:5173/
echo.
echo Vui loi giu hai cua so dong lenh de kiem tra log va dev.
echo ==========================================================
echo.
pause
