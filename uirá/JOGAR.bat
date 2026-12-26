@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "GODOT=tools\godot\Godot_v4.8-stable_win64.exe"
if not exist "%GODOT%" goto falta
if not exist ".godot\imported" (
  echo Preparando o jogo pela primeira vez. Leva cerca de um minuto...
  "%GODOT%" --headless --path "%~dp0." --import
)
start "" "%GODOT%" --path "%~dp0."
exit /b
:falta
echo.
echo  Falta o motor do jogo, o Godot 4.8. Ele e gratuito e nao precisa instalar.
echo.
echo  1. Baixe "Godot Engine 4.8 - Standard - Windows 64-bit" em https://godotengine.org/download/archive/
echo  2. Extraia o arquivo Godot_v4.8-stable_win64.exe dentro da pasta tools\godot
echo  3. Abra o JOGAR.bat de novo
echo.
pause
