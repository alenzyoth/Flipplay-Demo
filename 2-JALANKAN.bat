@echo off
cd /d "%~dp0"
start "Backend - jangan ditutup" cmd /k "cd backend && php artisan serve --port=8000"
start "Frontend - jangan ditutup" cmd /k "php -S 127.0.0.1:5500 -t frontend"
timeout /t 3 >nul
start http://127.0.0.1:5500
