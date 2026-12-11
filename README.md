# QA Trace

AI-Powered QA Test Coverage & Traceability Manager. A personal tool that runs fully on your own laptop.

**Current status: Phase 1 (Foundation).** Frontend, backend and database are connected. Features arrive phase by phase.

## Requirements
Node.js 20.19+ (or 22.12+), npm, Git, Docker Desktop.

## First-time setup (Windows PowerShell, from the project folder)
```powershell
npm run install:all                      # install backend + frontend packages
Copy-Item .env.example backend\.env      # create your local settings file
npm run db:up                            # start PostgreSQL in Docker
cd backend
npx prisma migrate dev --name init       # create database tables
cd ..
```

## Run every day (two PowerShell windows)
```powershell
npm run dev:backend     # window 1 -> http://localhost:4000
npm run dev:frontend    # window 2 -> http://localhost:5173
```
Open http://localhost:5173 and check that both connection cards are green.

## Useful commands
- `npm run db:down` stops the database (data is kept).
- `docker compose down -v` stops it AND deletes all data.
- `cd backend; npx prisma studio` opens a browser view of your tables.

## Folders
- `frontend/` React app (Vite, Tailwind)
- `backend/` Express API + `prisma/` database schema
- `storage/reports/` generated PDFs (never committed to Git)
- `tests/e2e/` Playwright tests (later)
- `.github/workflows/` CI pipeline (later)

Use synthetic data only. Do not enter confidential company data into QA Trace's AI features without company approval.
