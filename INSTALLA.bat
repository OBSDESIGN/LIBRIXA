@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js non trovato. Installalo da https://nodejs.org e riesegui questo file.
  pause
  exit /b 1
)
where npm >nul 2>&1
if errorlevel 1 (
  echo npm non trovato. Reinstalla Node.js da https://nodejs.org
  pause
  exit /b 1
)
call npm install
if errorlevel 1 (
  echo ERRORE durante l'installazione delle dipendenze.
  pause
  exit /b 1
)
echo.
echo Installazione completata. Avvia LIBRIXA con AVVIA_LIBRIXA.bat
pause
