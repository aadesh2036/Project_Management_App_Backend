<div align="center">

# Project Camp

### A REST API for teams to organize projects, tasks, and notes.

Manage project membership, assign work, track progress, and keep project notes
in one place.

**Node.js · Express 5 · MongoDB · Mongoose**

[API Documentation](./API.md) · [Product Requirements](./PRD.md)

</div>

---

## What it does

- **Authentication** with JWT access and refresh tokens, email verification, and password recovery.
- **Project management** for creating projects and managing project members and roles.
- **Task tracking** with assignees, `todo` / `in_progress` / `done` statuses, and file attachments.
- **Subtasks** for breaking work into smaller items.
- **Project notes** for shared project context.
- **Role-based access** for admins, project admins, and members.

## Tech stack

| Area | Technology |
| --- | --- |
| Runtime | Node.js (ES modules) |
| HTTP API | Express 5 |
| Database | MongoDB with Mongoose |
| Authentication | JSON Web Tokens and bcrypt |
| Request validation | express-validator |
| Uploads | Multer |
| Email | Nodemailer and Mailgen |

## Getting started

### Requirements

- Node.js and npm
- A MongoDB connection string
- SMTP credentials for email verification and password-reset emails

### Install

```bash
git clone <repository-url>
cd MP1_PROJECT_MANAGEMENT_APP
npm install
```

Create a `.env` file in the project root:

```dotenv
PORT=8000
MONGO_URI=mongodb://127.0.0.1:27017/project_camp
CORS_ORIGIN=http://localhost:5173
SERVER_URL=http://localhost:8000

ACCESS_TOKEN_SECRET=replace-with-a-long-random-secret
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_SECRET=replace-with-another-long-random-secret
REFRESH_TOKEN_EXPIRY=7d

MAILTRAP_SMTP_HOST=sandbox.smtp.mailtrap.io
MAILTRAP_SMTP_PORT=2525
MAILTRAP_SMTP_USER=your-mailtrap-user
MAILTRAP_SMTP_PASS=your-mailtrap-password
FORGOT_PASSWORD_REDIRECT_UR=http://localhost:5173/reset-password
```

Use unique, strong secrets and real values for your environment. Do not commit
`.env` or share its contents. `CORS_ORIGIN` can contain a comma-separated list
of allowed origins.

Start the development server:

```bash
npm run dev
```

Or start it without the file watcher:

```bash
npm start
```

The API listens on `PORT` (default `3000`). Confirm it is responding:

```bash
curl http://localhost:8000/api/v1/healthcheck
```

## API at a glance

The API base path is `/api/v1`. Most endpoints require an access token sent as
an `Authorization: Bearer <access-token>` header or an `accessToken` cookie.
Login returns tokens and also sets HTTP-only cookies.

| Resource | Base path |
| --- | --- |
| Health check | `/api/v1/healthcheck` |
| Authentication | `/api/v1/auth` |
| Projects and members | `/api/v1/projects` |
| Tasks and subtasks | `/api/v1/tasks` |
| Project notes | `/api/v1/notes` |

See [API.md](./API.md) for all routes, payloads, permissions, and examples.

## Roles and task statuses

Roles assigned on a project are `admin`, `project_admin`, and `member`.
Task statuses are `todo`, `in_progress`, and `done`.

> **Permission note:** The current route middleware grants task creation to
> project `admin` and `member`, but task update/deletion and subtask update/
> deletion are restricted to project `admin`. See the permissions table in
> [API.md](./API.md) for the implemented behavior.

## Uploads

Task attachments are sent as `multipart/form-data` using the `attachments`
field. The upload middleware accepts multiple files and limits each file to
1 MB. Files are stored under `public/images`; set `SERVER_URL` to the public
base URL used to construct attachment links.

## Repository layout

```text
src/
  app.js                 Express app and middleware
  index.js               Environment loading and server startup
  controllers/           Request handlers
  db/                    MongoDB connection
  middlewares/           Authentication, uploads, validation
  models/                Mongoose models
  routes/                API route definitions
  utils/                 Responses, errors, mail, constants
  validators/            Request validation rules
public/images/           Uploaded task attachments
API.md                   Endpoint reference
PRD.md                   Product requirements
```

## Current implementation notes

- The API does not currently define a general error-handling middleware.
  Malformed JSON is returned as a JSON `400`; other thrown errors may use
  Express's default error response.
- Email delivery needs valid SMTP settings. Verification and password-reset
  links should be checked against the route paths documented in [API.md](./API.md).
- This project currently provides no test or lint scripts in `package.json`.

## License

This project is released under the ISC license.
