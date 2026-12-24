@echo off
rem Runs every automatic test (see tests\run-tests.ps1).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tests\run-tests.ps1"
pause
