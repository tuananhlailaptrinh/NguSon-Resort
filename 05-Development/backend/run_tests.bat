@echo off
set "PROJECT_ROOT=%~dp0"
:: Use bundled Maven
set "MAVEN_HOME=%PROJECT_ROOT%apache-maven-3.9.6"
set "MVN_CMD=%MAVEN_HOME%\bin\mvn.cmd"

:: Verify bundled Maven
if not exist "%MVN_CMD%" (
    echo [ERROR] Bundled Maven not found at: %MVN_CMD%
    echo         Falling back to system mvn...
    set "MVN_CMD=mvn"
)

echo ==========================================================
echo  Module 1 - Integration Test Runner
echo ==========================================================
echo  MAVEN_CMD = %MVN_CMD%
echo ==========================================================
echo.

echo Running Module 1 Controller Tests...
call "%MVN_CMD%" test -Dtest=AuthControllerTest,MedicalProfileControllerTest --no-transfer-progress

echo.
echo ============================
echo  Test Runner Finished
echo  Exit code: %ERRORLEVEL%
echo ============================
