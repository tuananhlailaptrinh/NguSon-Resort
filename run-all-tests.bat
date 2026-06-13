@echo off
title Ngu Son Resort - Run All Tests
color 0B
chcp 65001 >nul

echo ==========================================================
echo          NGU SON RESORT - ALL TESTS RUNNER
echo ==========================================================
echo.
echo [*] Ngay chay test: %DATE% %TIME%
echo.

:: === 1. Kiem tra va cai dat JAVA_HOME cho JDK 21 ===
set "JAVA_HOME=C:\Users\Administrator\.vscode\extensions\redhat.java-1.54.0-win32-x64\jre\21.0.10-win32-x86_64"
set "PATH=%JAVA_HOME%\bin;%PATH%"

echo [*] JAVA_HOME = %JAVA_HOME%
echo [*] Java version:
java -version 2>&1
echo.

:: === 2. Di chuyen vao Backend ===
set "BACKEND_DIR=05-Development\backend"
if not exist "%BACKEND_DIR%\pom.xml" (
    color 0C
    echo [ERROR] Khong tim thay %BACKEND_DIR%\pom.xml
    echo Vui long chay file nay tu thu muc goc du an.
    pause
    exit /b 1
)

echo ==========================================================
echo [1/2] BACKEND UNIT TESTS (Spring Boot + JUnit 5 + Mockito)
echo ==========================================================
echo.

pushd %BACKEND_DIR%

:: Chay Maven test va luu output
echo [*] Dang chay: mvn test ...
echo [*] Ket qua se duoc luu tai: target\surefire-reports\
echo.

call .\apache-maven-3.9.6\bin\mvn.cmd test 2>&1

set MVN_EXIT=%ERRORLEVEL%

echo.
echo ----------------------------------------------------------
if %MVN_EXIT% equ 0 (
    color 0A
    echo [PASS] Backend tests: BUILD SUCCESS
) else (
    color 0C
    echo [FAIL] Backend tests: BUILD FAILURE (exit code %MVN_EXIT%)
)
echo ----------------------------------------------------------
echo.

:: Hien thi danh sach file bao cao surefire
echo [*] Cac file bao cao test (Surefire Reports):
if exist target\surefire-reports (
    dir /b target\surefire-reports\*.txt 2>nul
    dir /b target\surefire-reports\*.xml 2>nul
) else (
    echo    (Khong tim thay thu muc surefire-reports)
)

popd

echo.
echo ==========================================================
echo [2/2] FRONTEND BUILD CHECK (Vite + React)
echo ==========================================================
echo.

set "FRONTEND_DIR=05-Development\frontend"
if not exist "%FRONTEND_DIR%\package.json" (
    echo [SKIP] Khong tim thay %FRONTEND_DIR%\package.json
    goto :summary
)

pushd %FRONTEND_DIR%

echo [*] Dang chay: npm run build (kiem tra compilation) ...
call npm run build 2>&1

set NPM_EXIT=%ERRORLEVEL%

echo.
echo ----------------------------------------------------------
if %NPM_EXIT% equ 0 (
    echo [PASS] Frontend build: SUCCESS
) else (
    color 0C
    echo [FAIL] Frontend build: FAILURE (exit code %NPM_EXIT%)
)
echo ----------------------------------------------------------

popd

:summary
echo.
echo ==========================================================
echo                    KET QUA TONG HOP
echo ==========================================================
echo.
echo   Backend tests:   %MVN_EXIT% (0 = PASS, khac 0 = FAIL)
echo   Frontend build:  %NPM_EXIT% (0 = PASS, khac 0 = FAIL)
echo.
echo   Ngay gio:        %DATE% %TIME%
echo.
echo   Xem bao cao chi tiet tai:
echo     05-Development\backend\target\surefire-reports\
echo ==========================================================
echo.
pause
