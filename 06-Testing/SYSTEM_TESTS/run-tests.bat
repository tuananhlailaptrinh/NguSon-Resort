@echo off
title SMMS - Playwright E2E Test Runner
color 0B

echo =========================================================
echo   SMMS - Playwright E2E Auto Test Runner
echo   He thong: Ngu Son Resort ^& Spa Management System
echo =========================================================
echo.

set ROOT=c:\Users\Administrator\Videos\FontendFor_SWP391
set TEST_DIR=%ROOT%\06-Testing\SYSTEM_TESTS
set FRONTEND_DIR=%ROOT%\05-Development\frontend
set REPORT_DIR=%ROOT%\06-Testing\TEST_REPORTS

if not exist "%REPORT_DIR%" mkdir "%REPORT_DIR%"

:: ── Step 1: Kill old processes ─────────────────────────────────────────────
echo [1/5] Don dep tien trinh cu tren port 5173...
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr :5173 ^| findstr LISTENING') do (
    taskkill /F /PID %%a >nul 2>nul
)
echo [OK] Da giai phong port 5173.

:: ── Step 2: Start Vite dev server ─────────────────────────────────────────
echo.
echo [2/5] Khoi dong Vite Frontend...
cd /d "%FRONTEND_DIR%"
start "VITE-DEV-SERVER" /MIN cmd /c "npm run dev >> %REPORT_DIR%\vite.log 2>&1"
echo [OK] Vite dang khoi dong (30 giay)...
timeout /t 15 /nobreak >nul

:: ── Step 3: Install @playwright/test ──────────────────────────────────────
echo.
echo [3/5] Cai dat @playwright/test...
cd /d "%TEST_DIR%"
call npm install >> "%REPORT_DIR%\playwright-install.log" 2>&1
if %errorlevel% neq 0 (
    echo [!] npm install that bai! Kiem tra %REPORT_DIR%\playwright-install.log
    goto :cleanup
)
echo [OK] npm install thanh cong.

echo.
echo [3b/5] Cai dat Chromium browser...
call npx playwright install chromium >> "%REPORT_DIR%\playwright-install.log" 2>&1
if %errorlevel% neq 0 (
    echo [!] Playwright install chromium that bai!
    echo     Kiem tra %REPORT_DIR%\playwright-install.log
    goto :cleanup
)
echo [OK] Chromium da san sang.

:: ── Step 4: Run Playwright tests ───────────────────────────────────────────
echo.
echo [4/5] Chay Playwright E2E Tests...
echo.
cd /d "%TEST_DIR%"
call npx playwright test --config=playwright.config.ts --reporter=list > "%REPORT_DIR%\playwright-raw.txt" 2>&1
set TEST_EXIT=%errorlevel%
type "%REPORT_DIR%\playwright-raw.txt"

echo.
if %TEST_EXIT% equ 0 (
    echo [OK] TAT CA TESTS DA PASS!
) else (
    echo [!] Co mot so tests that bai. Xem bao cao de biet chi tiet.
)

:: ── Step 5: Generate markdown report ──────────────────────────────────────
echo.
echo [5/5] Tao bao cao markdown...
call node "%TEST_DIR%\generate-report.js" >> "%REPORT_DIR%\playwright-raw.txt" 2>&1
echo [OK] Bao cao da duoc tao.

:cleanup
:: ── Cleanup: Stop Vite ─────────────────────────────────────────────────────
echo.
echo [CLEANUP] Dung Vite dev server...
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr :5173 ^| findstr LISTENING') do (
    taskkill /F /PID %%a >nul 2>nul
)
echo [OK] Cleanup xong.

echo.
echo =========================================================
echo   KET QUA TEST:
echo   - Raw output : %REPORT_DIR%\playwright-raw.txt  
echo   - JSON report: %REPORT_DIR%\playwright-results.json
echo   - HTML report: %REPORT_DIR%\playwright-html\index.html
echo   - MD report  : %REPORT_DIR%\PLAYWRIGHT_TEST_REPORT.md
echo =========================================================
echo.
pause
