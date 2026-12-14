@echo off
title P and A Digital
cd /d "%~dp0"
if not exist node_modules call npm install
call npm start
pause
