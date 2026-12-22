@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Instale o Node.js 20 ou superior antes de iniciar OndjangoSim.
  pause
  exit /b 1
)
echo OndjangoSim 3.0 - http://localhost:5173
echo A abrir o servidor local. Mantenha esta janela aberta.
start "" http://localhost:5173
node scripts/server.mjs
pause
