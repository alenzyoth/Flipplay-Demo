@echo off
cd /d "%~dp0backend"
where php >nul 2>nul || (echo PHP tidak ditemukan. Di Laragon: Menu, Tools, Path, Add Laragon to Path. & pause & exit /b 1)
call composer install || goto gagal
echo Jika ditanya membuat database, pilih Yes.
php artisan config:clear || goto gagal
php artisan migrate || goto gagal
php artisan db:seed --class=AdminSeeder || goto gagal
if not exist public\storage php artisan storage:link
echo.
echo SELESAI. Lanjut klik dua kali 2-JALANKAN.bat
pause
exit /b 0
:gagal
echo.
echo GAGAL. Pastikan Laragon sudah Start All, lalu kirim pesan error di atas.
pause
