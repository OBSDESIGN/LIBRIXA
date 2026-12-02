@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Dipendenze mancanti. Esegui prima INSTALLA.bat
  pause
  exit /b 1
)
echo Avvio LIBRIXA... (CTRL+C per chiudere)
call npm run dev -- --open
pause
