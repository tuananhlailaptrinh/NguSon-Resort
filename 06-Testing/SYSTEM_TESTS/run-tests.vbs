Set oShell = CreateObject("WScript.Shell")

' Step 1: Start Vite dev server
oShell.Run "cmd.exe /c cd /d ""c:\Users\Administrator\Videos\FontendFor_SWP391\05-Development\frontend"" && npm run dev > ""c:\Users\Administrator\Videos\FontendFor_SWP391\06-Testing\TEST_REPORTS\vite.log"" 2>&1", 2, False

' Wait 10 seconds for Vite to start
WScript.Sleep 10000

' Step 2: Install Playwright in SYSTEM_TESTS and run tests  
oShell.Run "cmd.exe /c cd /d ""c:\Users\Administrator\Videos\FontendFor_SWP391\06-Testing\SYSTEM_TESTS"" && npm install >> ""c:\Users\Administrator\Videos\FontendFor_SWP391\06-Testing\TEST_REPORTS\install.log"" 2>&1 && echo NPM_INSTALL_DONE >> ""c:\Users\Administrator\Videos\FontendFor_SWP391\06-Testing\TEST_REPORTS\install.log""", 1, True

' Step 3: Install Chromium
oShell.Run "cmd.exe /c cd /d ""c:\Users\Administrator\Videos\FontendFor_SWP391\06-Testing\SYSTEM_TESTS"" && npx playwright install chromium >> ""c:\Users\Administrator\Videos\FontendFor_SWP391\06-Testing\TEST_REPORTS\install.log"" 2>&1 && echo CHROMIUM_INSTALL_DONE >> ""c:\Users\Administrator\Videos\FontendFor_SWP391\06-Testing\TEST_REPORTS\install.log""", 1, True

' Step 4: Run tests
oShell.Run "cmd.exe /c cd /d ""c:\Users\Administrator\Videos\FontendFor_SWP391\06-Testing\SYSTEM_TESTS"" && npx playwright test --config=playwright.config.ts > ""c:\Users\Administrator\Videos\FontendFor_SWP391\06-Testing\TEST_REPORTS\playwright-raw.txt"" 2>&1 && echo TESTS_DONE >> ""c:\Users\Administrator\Videos\FontendFor_SWP391\06-Testing\TEST_REPORTS\playwright-raw.txt""", 1, True

' Step 5: Stop Vite
oShell.Run "cmd.exe /c for /f ""tokens=5"" %a in ('netstat -ano ^| findstr :5173 ^| findstr LISTENING') do taskkill /F /PID %a", 1, True

MsgBox "Playwright tests completed! Check: c:\Users\Administrator\Videos\FontendFor_SWP391\06-Testing\TEST_REPORTS\playwright-raw.txt", 64, "SMMS E2E Tests"
