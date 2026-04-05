@echo off
echo Pokretanje SongGraber-a...
start cmd /k "cd backend && npm run start"
start cmd /k "cd frontend && npm run dev"
echo Aplikacija se pokreće. Otvorite http://localhost:5173 u svom pretraživaču.
pause
