# ProctorAI

An online examination portal prototype with role-based accounts, exam and question management, exam-session tracking, and browser-based webcam proctoring. The project combines a React/TypeScript client with an Express API and a PostgreSQL database.

> **Project status:** This checkout is an incomplete application snapshot, not a ready-to-deploy exam service. Several client modules imported by `client/src/App.tsx` are missing, including the page components and shared client utilities. As a result, `npm run check` currently fails with unresolved-module errors. See [Known limitations](#known-limitations) before trying to use it.

## What it does

### Exam portal

- Defines student and admin roles, with registration and login handled by Passport and server-side sessions.
- Stores user passwords as salted scrypt hashes.
- Provides API operations for exams, questions, student exam sessions, and proctoring incidents.
- Models single-choice, multiple-choice, and short-answer questions.
- Exposes separate dashboard data endpoints for admins and students.
- Persists application data with Drizzle ORM and PostgreSQL; PostgreSQL also backs the session store.

### Webcam proctoring prototype

- Requests camera access in the browser and uses `face-api.js` models served from `public/models`.
- Checks for exactly one detected face during the initial identity check.
- During a session, checks periodically for no face or multiple faces and posts incident metadata to the API.
- Includes a basic face-landmark heuristic for possible looking-away incidents. This is only a rough signal, not reliable head-pose or gaze tracking.
- Does not implement phone/object detection or biometric identity matching. The webcam component analyzes video in the browser and sends incident metadata; screenshot upload is not implemented there.

Proctoring signals can be inaccurate and should be reviewed by a person. Do not use them as the sole basis for consequential decisions.

## Technology

- **Client:** React 18, TypeScript, Vite, Tailwind CSS, Radix UI
- **Server:** Node.js, Express, TypeScript
- **Database:** PostgreSQL, Drizzle ORM, Drizzle Kit
- **Authentication:** Passport Local and `express-session`
- **Face analysis:** `face-api.js` and `react-webcam`

## Requirements

- Node.js and npm
- A PostgreSQL database
- A modern browser with camera access for webcam features

## Getting started

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/Rajkdea123/ProctorAI.git
   cd ProctorAI
   npm install
   ```

2. Use `.env.example` as a reference and set the variables in the shell where you run the database and server commands. This project does not automatically load `.env`.

   **PowerShell**

   ```powershell
   Copy-Item .env.example .env
   $env:DATABASE_URL = "postgresql://USER:PASSWORD@HOST:5432/DATABASE"
   $env:SESSION_SECRET = "replace-with-a-long-random-secret"
   ```

   **macOS/Linux**

   ```bash
   cp .env.example .env
   export DATABASE_URL='postgresql://USER:PASSWORD@HOST:5432/DATABASE'
   export SESSION_SECRET='replace-with-a-long-random-secret'
   ```

3. Apply the Drizzle schema to the configured database:

   ```bash
   npm run db:push
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

The Express/Vite development server is configured to listen on port `5000`. Camera access requires browser permission and is generally available only on `localhost` or an HTTPS origin.

> **Important:** Because required client modules are absent from this checkout, the client is not currently expected to type-check or build successfully. The setup commands describe the project's intended development workflow; they do not resolve those missing files.

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Express server with the Vite development middleware. |
| `npm run check` | Run the TypeScript compiler without emitting files. |
| `npm run build` | Build the Vite client and bundle the server. |
| `npm run start` | Start the production server after a successful build (the script's `NODE_ENV` syntax is intended for POSIX shells). |
| `npm run db:push` | Apply the Drizzle schema to the PostgreSQL database. |

## Project layout

```text
client/
  src/
    App.tsx                    Client route declarations
    components/                Shared, exam, layout, and proctoring UI components
  index.html
public/
  models/                      face-api.js model manifests and weights
server/
  auth.ts                      Registration, login, and session setup
  db.ts                        PostgreSQL connection
  routes.ts                    REST API routes
  seed.ts                      Local/demo database seed data
  storage.ts                   Database access layer
shared/
  schema.ts                    Drizzle tables and Zod input schemas
```

## API overview

The Express server registers these API groups:

| Area | Example endpoints |
| --- | --- |
| Authentication | `POST /api/register`, `POST /api/login`, `POST /api/logout`, `GET /api/user` |
| Exams | `GET /api/exams`, `GET /api/exams/:id`, `POST/PUT/DELETE /api/exams` |
| Questions | `GET /api/exams/:examId/questions`, `POST /api/questions` |
| Exam sessions | `POST /api/exam-sessions`, `PUT /api/exam-sessions/:id` |
| Proctoring incidents | `POST /api/incidents`, `GET /api/incidents/recent` |
| Dashboards | `GET /api/admin/dashboard`, `GET /api/student/dashboard` |

Exam creation and question creation are restricted to admins. Dashboard and recent-incident endpoints also enforce roles. Use an authenticated session for protected endpoints.

## Database seeding

`server/seed.ts` contains sample admin/student accounts and a sample exam. The seed script uses the same hard-coded demo password for both accounts. It is not a production provisioning mechanism: inspect the script, use it only in a disposable local database, and replace/remove its demo credentials before any deployment. The seed script is not exposed as an npm script.

## Known limitations

- The current checkout does not include the `client/src/pages`, `client/src/lib`, or `client/src/hooks` modules imported by the route tree and UI. `npm run check` therefore fails before the client can be considered complete.
- The basic face-count and landmark heuristics can generate false positives and are not a substitute for a validated proctoring system.
- There is no phone/object detector or screenshot capture/upload flow in the webcam component.
- Review the authentication, authorization, privacy, accessibility, and operational requirements before deployment. Configure a unique `SESSION_SECRET`, secure HTTPS, database backups, and an appropriate retention policy for exam and incident data.

## License

This project is distributed under the [MIT License](./LICENSE).
