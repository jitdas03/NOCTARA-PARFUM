@echo off
echo Starting Noctara Parfum Web Server...
call venv\Scripts\activate
start http://127.0.0.1:8000/
python main.py
pause
