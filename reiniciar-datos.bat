@echo off
cd /d "%~dp0backend"
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=5)?0:1)" || (echo. & echo  ERROR: FALC Studio 2.0 necesita Node.js 22.5 o superior. Descargue Node 22 o 24 LTS en https://nodejs.org & echo. & pause & exit /b 1)
echo Reiniciando la base de datos con los datos de ejemplo...
echo (cierre primero la ventana de la API si esta abierta)
call npm run seed
pause
