#!/usr/bin/env pwsh
# run-playwright-tests.ps1
# Orchestrates: Start frontend -> Install Playwright -> Run tests -> Generate report

$ErrorActionPreference = "Continue"
$ROOT = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$FRONTEND_DIR = Join-Path $ROOT "05-Development\frontend"
$TEST_DIR = Join-Path $ROOT "06-Testing\SYSTEM_TESTS"
$REPORT_DIR = Join-Path $ROOT "06-Testing\TEST_REPORTS"

Write-Host ""
Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host "  SMMS - Playwright E2E Test Runner" -ForegroundColor Cyan
Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host ""

# ── Step 1: Install @playwright/test if not present ──────────────────────────
Write-Host "[1/4] Installing @playwright/test..." -ForegroundColor Yellow
Set-Location $TEST_DIR
if (-not (Test-Path "node_modules\@playwright")) {
    npm install 2>&1 | Out-String | Write-Host
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[!] npm install failed. Trying with --force..." -ForegroundColor Red
        npm install --force 2>&1 | Out-String | Write-Host
    }
} else {
    Write-Host "[OK] @playwright/test already installed." -ForegroundColor Green
}

# ── Step 2: Install Playwright browsers ──────────────────────────────────────
Write-Host ""
Write-Host "[2/4] Installing Playwright Chromium browser..." -ForegroundColor Yellow
npx playwright install chromium 2>&1 | Out-String | Write-Host
Write-Host "[OK] Browser installed." -ForegroundColor Green

# ── Step 3: Start Vite dev server ────────────────────────────────────────────
Write-Host ""
Write-Host "[3/4] Starting Vite frontend dev server..." -ForegroundColor Yellow

# Kill any process on port 5173
$port5173 = netstat -ano | findstr ":5173" | findstr "LISTENING"
if ($port5173) {
    $pid5173 = ($port5173 -split '\s+')[-1]
    taskkill /F /PID $pid5173 2>$null | Out-Null
    Write-Host "[OK] Killed existing process on port 5173." -ForegroundColor Green
}

# Start Vite in background
Set-Location $FRONTEND_DIR
$viteProcess = Start-Process -FilePath "cmd.exe" `
    -ArgumentList "/c npm run dev" `
    -PassThru -WindowStyle Minimized

Write-Host "[OK] Vite dev server starting (PID: $($viteProcess.Id))..." -ForegroundColor Green
Write-Host "[..] Waiting 8 seconds for server to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 8

# ── Step 4: Run Playwright tests ──────────────────────────────────────────────
Write-Host ""
Write-Host "[4/4] Running Playwright E2E tests..." -ForegroundColor Yellow
Write-Host ""

Set-Location $TEST_DIR

$result = npx playwright test `
    --config=playwright.config.ts `
    --reporter=list `
    2>&1

# Display results
$result | ForEach-Object { Write-Host $_ }
if (-not (Test-Path $REPORT_DIR)) { New-Item -ItemType Directory -Path $REPORT_DIR -Force | Out-Null }
$result | Out-File -FilePath "$REPORT_DIR\playwright-raw.txt" -Encoding utf8

Write-Host ""
Write-Host "[5/5] Generating Markdown Report..." -ForegroundColor Yellow
node "$TEST_DIR\generate-report.js"

Write-Host ""
Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host "  Test run completed!" -ForegroundColor Cyan
Write-Host "  HTML Report: $REPORT_DIR\playwright-html\index.html" -ForegroundColor Green
Write-Host "  JSON Report: $REPORT_DIR\playwright-results.json" -ForegroundColor Green
Write-Host "  MD Report:   $REPORT_DIR\PLAYWRIGHT_TEST_REPORT.md" -ForegroundColor Green
Write-Host "=========================================================" -ForegroundColor Cyan

# ── Cleanup: Stop Vite server ─────────────────────────────────────────────────
Write-Host ""
Write-Host "[CLEANUP] Stopping Vite dev server..." -ForegroundColor Yellow
if ($viteProcess -and !$viteProcess.HasExited) {
    Stop-Process -Id $viteProcess.Id -Force -ErrorAction SilentlyContinue
}
# Also kill by port
$port5173 = netstat -ano 2>$null | findstr ":5173" | findstr "LISTENING"
if ($port5173) {
    $pid5173 = ($port5173 -split '\s+')[-1]
    taskkill /F /PID $pid5173 2>$null | Out-Null
}
Write-Host "[OK] Cleanup done." -ForegroundColor Green
