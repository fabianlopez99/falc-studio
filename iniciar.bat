@echo off
title FALC Studio
cd /d "%~dp0"
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=5)?0:1)" || (echo. & echo  ERROR: FALC Studio 2.0 necesita Node.js 22.5 o superior. Descargue Node 22 o 24 LTS en https://nodejs.org & echo. & pause & exit /b 1)
echo Iniciando FALC Studio 2.0...
start "FALC Studio - API (puerto 4000)" /D "%~dp0backend" cmd /k npm start
timeout /t 4 /nobreak >nul
start "FALC Studio - Web (puerto 5173)" /D "%~dp0frontend" cmd /k npm run dev
timeout /t 6 /nobreak >nul
start "" http://localhost:4000/api-docs
start "" http://localhost:5173
echo Listo. Para detener, cierre las dos ventanas negras.
