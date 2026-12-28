@echo off
title MedCheck - Local Server
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
pause
