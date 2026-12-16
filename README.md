# Placement Tracker (MERN)

A web app for college students to track job and internship applications: company, role, status, deadline and reminders, all in one dashboard.

## Problem it solves
During placement season a student applies to many companies at once. Deadlines, test dates and interview rounds end up scattered across emails, WhatsApp groups and notes, and it is easy to miss one. This app keeps each student's applications in one place and shows what needs attention today.

## Features
- Sign up / log in (JWT authentication, passwords hashed with bcrypt). Every student sees only their own data.
- Add, edit, delete applications (company, role, status, apply-by date, reminder date, package, posting link, notes)
- Status pipeline: Wishlist → Applied → Assessment → Interview → Offer / Rejected, changeable straight from the list
- "Needs your attention" panel: upcoming deadlines (next 3 days), overdue deadlines for companies not yet applied to, and custom reminder dates
- Continue with Google (optional) plus email/password
- Light, dark and system-default theme
- List view and drag-and-drop Board view, sorting, CSV export
- Search by company, filter by status, sort by deadline / company / newest
- List view and drag-and-drop Kanban board view (move cards between status columns)
- Export applications to CSV
- Dark mode (remembered between visits)
- Dashboard counts per status (MongoDB aggregation)
- Validation on client and server, central error handling
- Unit tests for validators and reminder logic

## Tech stack
MongoDB (Mongoose) · Express.js · React.js (Vite) · Node.js · JWT · bcryptjs

## Architecture
```
client (React, :5173) --/api proxy--> server (Express, :5000) --> MongoDB
server/
  models/        User, Application (Mongoose schemas)
  routes/        auth.js, applications.js
  middleware/    auth (JWT check), errors (404 + central handler)
  validators/    pure validation functions
  utils/         constants, reminders (reminder rules)
  tests/         node:test unit tests
client/src/
  api.js         fetch wrapper that adds the JWT
  components/    AuthForm, Dashboard, ApplicationForm, ApplicationList, Reminders, StatusSummary
```

### API
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/register | no | create account |
| POST | /api/auth/login | no | log in, returns token |
| GET | /api/applications?status=&q= | yes | list with filters |
| GET | /api/applications/summary | yes | counts per status |
| GET | /api/applications/reminders | yes | items needing attention |
| POST | /api/applications | yes | create |
| PUT | /api/applications/:id | yes | update |
| PATCH | /api/applications/:id/status | yes | change status only |
| DELETE | /api/applications/:id | yes | delete |

## Setup
Prerequisites: Node.js 18+, MongoDB running locally (or a MongoDB Atlas connection string).

```bash
# Backend
cd server
npm install
cp .env.example .env      # Windows: copy .env.example .env  -> then set JWT_SECRET
npm run dev               # http://localhost:5000

# Frontend (new terminal)
cd client
npm install
npm run dev               # http://localhost:5173
```

## Optional: Continue with Google
1. Google Cloud Console → create a project → APIs & Services → OAuth consent screen (External) → add yourself as a test user.
2. Credentials → Create credentials → OAuth client ID → Web application → Authorized JavaScript origins: `http://localhost:5173`.
3. Put the client id in `server/.env` as `GOOGLE_CLIENT_ID=...` and in `client/.env` as `VITE_GOOGLE_CLIENT_ID=...`, then restart both servers.

The Google ID token is verified on the server (`google-auth-library`) and the app then issues its own JWT. Without these values the Google button is hidden and email login still works.

## Run tests
```bash
cd server && npm test
```

## Manual test checklist
- [ ] Register, log out, log in again
- [ ] Wrong password shows an error
- [ ] Add an application with a deadline in 2 days → appears in "Needs your attention"
- [ ] Change status from the list → summary counts update
- [ ] Edit and clear a date → saved correctly
- [ ] Delete → removed after confirm
- [ ] Search and status filter work
- [ ] A second account cannot see the first account's applications

## Known limitations
- Reminders are shown inside the app only (no email or push notifications)
- No pagination
- Only validators and reminder logic have automated tests; API and UI are tested manually

## Screenshots
_Add screenshots in a `screenshots/` folder and link them here._

## AI development experience – Code0
_Write this section yourself, honestly. For each task: what you asked Code0, how it helped, what you verified yourself, and the final outcome._

1. **Task:** …
   - What I asked Code0:
   - How it helped:
   - What I verified myself:
   - Outcome:
2. **Task:** …
3. **Task:** …
