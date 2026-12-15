@echo off
REM Sube los cambios de appsor a GitHub (GitHub Pages se actualiza solo en ~1 min).
REM Uso: doble clic, o  publicar "que cambie"
setlocal
cd /d "%~dp0"
set "MSG=%~1"
if "%MSG%"=="" set "MSG=Actualizacion %date% %time:~0,5%"
git add -A
git diff --cached --quiet && (echo No hay cambios.) || git commit -m "%MSG%"
git push -u origin main
if errorlevel 1 (echo. & echo ERROR al subir: revisa la conexion o el login de GitHub.) else (echo. & echo Listo. En 1 minuto: https://ronneld-mtg.github.io/Feliz-Aniversario-RyA/)
pause
endlocal
