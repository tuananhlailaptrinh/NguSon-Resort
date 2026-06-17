@echo off
setlocal enabledelayedexpansion
title SMMS Backend - Spring Boot

:: Resolve project root (2 levels up từ backend folder)
set "PROJECT_ROOT=%~dp0"
cd /d "%PROJECT_ROOT%"

echo [*] Loading environment variables from .env...
for /f "usebackq tokens=1,* delims==" %%A in ("%PROJECT_ROOT%.env") do (
    set "line=%%A"
    if not "!line:~0,1!"=="#" if not "%%A"=="" (
        set "%%A=%%B"
    )
)
echo [OK] Environment variables loaded.

set "JAVA_HOME=C:\Program Files\Java\jdk-24"
set "PATH=%JAVA_HOME%\bin;%PATH%"
cd /d "%PROJECT_ROOT%05-Development\backend"
echo Starting backend with JAVA_HOME=%JAVA_HOME%
apache-maven-3.9.6\bin\mvn.cmd spring-boot:run
endlocal
