@echo off



setlocal EnableExtensions EnableDelayedExpansion







title Ngu Son Resort - VNPAY Clean Test Runner



color 0B







echo ==========================================================



echo          NGU SON RESORT - VNPAY CLEAN TEST RUNNER



echo ==========================================================



echo.







echo [1/6] Dang tat backend cu tren port 8080 neu co...



for /f "tokens=5" %%p in ('netstat -ano ^| findstr /R /C:":8080 .*LISTENING"') do (



    echo     - Found process PID %%p dang giu port 8080. Dang tat...



    taskkill /PID %%p /F >nul 2>nul



)







timeout /t 2 /nobreak >nul







echo [2/6] Kiem tra port 8080...



netstat -ano | findstr /R /C:":8080 .*LISTENING" >nul



if %errorlevel% equ 0 (



    color 0C



    echo [ERROR] Port 8080 van dang bi chiem. Hay dong backend cu roi chay lai file nay.



    echo.



    netstat -ano | findstr :8080



    pause



    exit /b 1



)



echo [OK] Port 8080 da trong.







echo.



echo [3/6] Dung VNPay config hard-code trong application.properties...

set "FRONTEND_PAYMENT_RESULT_URL=http://localhost:5173/payment-result"

echo [OK] FRONTEND_PAYMENT_RESULT_URL=http://localhost:5173/payment-result



cho [4/6] Kiem tra Maven backend...



if not exist "05-Development\backend\apache-maven-3.9.6\bin\mvn.cmd" (



    color 0C



    echo [ERROR] Khong tim thay 05-Development\backend\apache-maven-3.9.6\bin\mvn.cmd



    pause



    exit /b 1



)



echo [OK] Maven path dung.







echo.



echo [5/6] Clean compile backend de dam bao code moi nhat...



pushd 05-Development\backend



set "M2_HOME=%CD%\apache-maven-3.9.6"



set "MAVEN_HOME=%M2_HOME%"



call ".\apache-maven-3.9.6\bin\mvn.cmd" clean compile



if %errorlevel% neq 0 (



    color 0C



    echo [ERROR] Backend compile fail. Xem log o tren.



    popd



    pause



    exit /b 1



)



popd







echo.



echo [6/6] Dang mo backend va frontend trong 2 cua so rieng...



start "Backend - VNPAY CLEAN (Port 8080)" cmd /k "cd /d %CD%\05-Development\backend && set FRONTEND_PAYMENT_RESULT_URL=http://localhost:5173/payment-result && .\apache-maven-3.9.6\bin\mvn.cmd spring-boot:run"



start "Frontend - Vite (Port 5173)" cmd /k "cd /d %CD%\05-Development\frontend && npm run dev"







echo.



echo ==========================================================



echo [DONE] Da mo backend va frontend.



echo.



echo Sau khi backend hien: Tomcat started on port 8080



echo Hay test lai flow booking + VNPAY.



echo.



echo Ket qua dung sau OTP: http://localhost:5173/payment-result?...



echo Khong con hien JSON raw.



echo ==========================================================



echo.



pause



