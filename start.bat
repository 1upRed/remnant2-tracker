@echo off
title Remnant 2 Run Compass
cd /d "%~dp0"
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
start "" http://localhost:3000
echo Run Compass is running at http://localhost:3000  -  close this window to stop it.
node server.js
pause
