@echo off
cd /d "%~dp0"
echo Starting FestPilot AI on http://localhost:5173 ...
start "" http://localhost:5173
npm.cmd run dev -- --port 5173
pause
