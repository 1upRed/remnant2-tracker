@echo off
title Run Compass check
rem Checks the data, then starts the app hidden and opens every page (without a save and with tests\fixture-save.json).
rem The same check GitHub runs on every push. Your own progress and saves aren't touched.
cd /d "%~dp0.."
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get the LTS version from https://nodejs.org and run this again.
  pause
  exit /b 1
)
echo 1/2 Checking the data...
call node scripts\validate.js
if errorlevel 1 goto failed
echo 2/2 Opening every page (takes about a minute)...
if exist smoke-test.log del smoke-test.log
call npx --yes electron@45.6.1 desktop\main.js --smoke-test
set code=%errorlevel%
if exist smoke-test.log type smoke-test.log
if not "%code%"=="0" goto failed
findstr /C:"OK: opened" smoke-test.log >nul 2>nul
if errorlevel 1 (
  echo The check didn't run. Close the test version of Run Compass first, then try again.
  goto failed
)
echo.
echo All good.
pause
exit /b 0
:failed
echo.
echo Something isn't right. See above.
pause
exit /b 1
