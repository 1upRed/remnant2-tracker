@echo off
title Run Compass (Test)
cd /d "%~dp0.."
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get the LTS version from https://nodejs.org and run this again.
  pause
  exit /b 1
)
if not exist node_modules (
  echo First start: installing what Run Compass needs...
  call npm install --omit=dev
  if errorlevel 1 (
    echo Install failed. See the message above.
    pause
    exit /b 1
  )
)
echo Starting the TEST version from the files in this folder (the first time downloads Electron, about 100 MB)...
echo Its progress is separate: %%APPDATA%%\Run Compass Test
set RUN_COMPASS_TEST=1
call npx --yes electron@45.6.1 desktop\main.js
if errorlevel 1 pause
