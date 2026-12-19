# Job Tracker

A full-stack web app for tracking job applications: add, edit, and update status from Saved to Offer.

**Live demo:** https://job-tracker-beta-bice-23.vercel.app

## Features
- Sign up and log in with secure, cookie-based sessions
- Add, edit, and delete job applications (company, role, status, link, date, notes)
- Each user sees only their own data
- Accessible UI: labeled forms, keyboard focus states, screen-reader-friendly errors

## Tech Stack
- **Frontend:** React, Vite
- **Backend:** Node.js, Express
- **Database:** PostgreSQL (Neon)
- **Hosting:** Vercel (frontend), Render (API), Neon (database)

## Architecture
```mermaid
flowchart LR
  A[Browser<br/>React] -->|/api/*| B[Vercel<br/>rewrite]
  B --> C[Render<br/>Express API]
  C --> D[(Neon<br/>PostgreSQL)]
```
Vercel forwards `/api` requests to the backend, so the app runs on a single origin and auth cookies can use `SameSite=Strict`.

## Security
- Passwords hashed with **bcrypt**; never stored or returned in plain text
- **JWT in an httpOnly, SameSite=Strict cookie**, unreadable by JavaScript (XSS) and not sent cross-site (CSRF)
- **Every query scoped to the logged-in user**; other users' records return 404
- **Server-side validation** on all input; links restricted to `http(s)://`
- **Rate limiting** on login and signup, with proxy hops configured so limits apply per real client IP
- Parameterized SQL queries (no SQL injection)
- Verified with **gitleaks** (no secrets in history) and **npm audit** (0 vulnerabilities)

## Quality
- **Lighthouse: 100** in Performance, Accessibility, Best Practices, and SEO
- Separate development and production databases (Neon branches)

## Run Locally
1. Create the tables in a PostgreSQL database using `server/schema.sql`.
2. Create `server/.env`:
   ```
   DATABASE_URL=postgresql://...
   JWT_SECRET=<long random string>
   ```
3. Start both servers:
   ```
   cd server && npm install && npm run dev
   cd client && npm install && npm run dev
   ```
4. Open http://localhost:5173

## Roadmap
- Kanban board with drag-and-drop status changes
- Dashboard with application stats
- Automated tests and CI
