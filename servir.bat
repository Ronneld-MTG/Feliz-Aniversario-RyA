@echo off
rem Sirve la carpeta en la red local para probar desde el celular (misma WiFi).
cd /d "%~dp0"
echo.
echo  Abre en el PC:      http://localhost:8080/crear.html
echo  En el celular usa la IP de este PC, por ejemplo http://192.168.x.x:8080/
echo  (en crear.html cambia "Direccion" por http://IP-DEL-PC:8080/index.html y genera el QR)
echo.
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do echo  IP de este PC:%%a
echo.
python -m http.server 8080
pause
