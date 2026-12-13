@echo off
cd /d "%~dp0"
git add -A
git commit -m "FALC Studio v2.0: SQLite, JWT, roles, citas, panel, CRUD completo y pruebas"
git push
echo.
echo Si no aparecen errores, los cambios ya estan en GitHub.
pause
