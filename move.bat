@echo off
echo Cleaning up...
if exist backend (
    del /f /q backend\dummy.txt 2>nul
    rmdir /s /q backend 2>nul
)
if exist frontend (
    del /f /q frontend\dummy.txt 2>nul
    rmdir /s /q frontend 2>nul
)
if exist backend_ps rmdir /s /q backend_ps 2>nul
if exist backend_new rmdir /s /q backend_new 2>nul
if exist frontend_new rmdir /s /q frontend_new 2>nul

echo Moving backend...
move "medicalcenter-master\backend" "backend"

echo Moving frontend...
move "medicalcenter-master" "frontend"

echo Done.
dir
