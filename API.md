# Project Camp API

REST API reference for Project Camp Backend. The API prefix is `/api/v1`.

## Contents

- [Conventions](#conventions)
- [Authentication](#authentication)
- [Health check](#health-check)
- [Auth endpoints](#auth-endpoints)
- [Project endpoints](#project-endpoints)
- [Task and subtask endpoints](#task-and-subtask-endpoints)
- [Note endpoints](#note-endpoints)
- [Permissions](#permissions)
- [Implementation notes](#implementation-notes)

## Conventions

Set the base URL for your environment, for example:

```text
http://localhost:8000/api/v1
```

For JSON requests, send `Content-Type: application/json` and a syntactically
valid JSON body. For example, every property must be separated by a comma:

```json
{
  "title": "Task1",
  "description": "dshs",
  "assignedTo": "6a96d7dad8d6f042ddbe464e"
}
```

Use `multipart/form-data` for task file uploads; do not manually set its
`Content-Type` boundary in browser clients or Postman.

Successful endpoints generally return this envelope:

```json
{
  "statusCode": 200,
  "data": {},
  "message": "Request completed successfully",
  "success": true
}
```

`data` may be an object, array, string, or `null`. Some handlers return a
different HTTP status from the `statusCode` stored in the envelope (for
example, registration responds with HTTP `201` but an envelope `statusCode`
of `200`).

### Authentication

Protected routes accept either:

```http
Authorization: Bearer <access-token>
```

or the `accessToken` cookie set by login. Login and token refresh also set
HTTP-only `accessToken` and `refreshToken` cookies.

Unless stated otherwise, request bodies below are JSON. IDs in paths and
references are MongoDB ObjectIds.

## Health check

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/healthcheck` | No | Check that the API process responds |

Example response:

```json
{
  "statusCode": 200,
  "data": { "message": "Server is Running" },
  "message": "Sucesss",
  "success": true
}
```

## Auth endpoints

Auth paths are relative to `/auth`.

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/register` | No | Register a user and send verification email |
| `POST` | `/login` | No | Sign in and receive tokens |
| `POST` | `/logoutUser` | Yes | Clear refresh token and auth cookies |
| `POST` | `/current-user` | Yes | Get the authenticated user |
| `POST` | `/change-password` | Yes | Change the current user's password |
| `GET` | `/refresh-token` | Refresh token | Issue a new access/refresh token pair |
| `GET` | `/verify-email/:verificationToken` | No | Verify an email address |
| `POST` | `/forgot-password` | No | Send a password-reset link |
| `POST` | `/reset-password/:resetToken` | No | Set a new password with reset token |
| `GET` | `/resend-email-verification` | Yes | Send another verification email |

### Register

`POST /auth/register`

```json
{
  "email": "alex@example.com",
  "username": "alex",
  "password": "use-a-strong-password",
  "fullName": "Alex Example"
}
```

Required: `email`, lowercase `username` (at least 3 characters), and
`password`. Email must be valid. A verification email is sent. Although
`fullName` is accepted by validation, the current registration handler does
not persist it.

### Login

`POST /auth/login`

```json
{
  "email": "alex@example.com",
  "password": "use-a-strong-password"
}
```

The response contains the user, `accessToken`, and `refreshToken`; both tokens
are also set as HTTP-only cookies.

### Logout and current user

- `POST /auth/logoutUser` — requires auth; invalidates the stored refresh token
  and clears the auth cookies.
- `POST /auth/current-user` — requires auth; returns the current user.

### Change password

`POST /auth/change-password`

```json
{
  "oldPassword": "current-password",
  "newPassword": "new-strong-password"
}
```

Requires authentication.

### Refresh tokens

`GET /auth/refresh-token`

The handler reads the refresh token from the `refreshToken` cookie or
`req.body.refreshToken`. Prefer the cookie; a GET request body is not
consistently supported by HTTP clients and intermediaries.

### Email verification

- `GET /auth/verify-email/:verificationToken` — use the token from the
  verification email.
- `GET /auth/resend-email-verification` — requires authentication.

### Password recovery

`POST /auth/forgot-password`

```json
{ "email": "alex@example.com" }
```

`POST /auth/reset-password/:resetToken`

```json
{ "newPassword": "new-strong-password" }
```

## Project endpoints

Project paths are relative to `/projects`. All project endpoints require
authentication unless otherwise noted. `projectId` must refer to a project
the current user belongs to for member-scoped routes.

| Method | Path | Allowed project role | Description |
| --- | --- | --- | --- |
| `GET` | `/` | N/A | List projects for the current user |
| `POST` | `/` | N/A | Create a project; creator becomes project admin |
| `GET` | `/:projectId` | Any member | Get project details |
| `PUT` | `/:projectId` | `admin` | Update project |
| `DELETE` | `/:projectId` | `admin` | Delete project |
| `GET` | `/:projectId/members` | Any member | List project members |
| `POST` | `/:projectId/members` | `admin` | Add or update a project member |
| `PUT` | `/:projectId/members/:userId` | `admin` | Change a member's role |
| `DELETE` | `/:projectId/members/:userId` | `admin` | Remove a project member |

### Create or update a project

`POST /projects` and `PUT /projects/:projectId`

```json
{
  "name": "Website Refresh",
  "description": "Plan and deliver the new website"
}
```

`name` is required. Project names are unique in the database.

### Add a project member

`POST /projects/:projectId/members`

```json
{
  "email": "sam@example.com",
  "role": "member"
}
```

`role` must be one of `admin`, `project_admin`, or `member`. The user must
already have an account. If the user is already a member, this endpoint updates
their role.

### Change a member's role

`PUT /projects/:projectId/members/:userId`

```json
{ "newRole": "project_admin" }
```

`newRole` must be `admin`, `project_admin`, or `member`.

## Task and subtask endpoints

Task paths are relative to `/tasks`. All task endpoints require authentication
and membership in the referenced project.

| Method | Path | Allowed project role | Description |
| --- | --- | --- | --- |
| `GET` | `/:projectId` | Any member | List project tasks |
| `POST` | `/:projectId` | `admin`, `member` | Create a task |
| `GET` | `/:projectId/t/:taskId` | Any member | Get task details and subtasks |
| `PUT` | `/:projectId/t/:taskId` | `admin` | Update task title/description |
| `DELETE` | `/:projectId/t/:taskId` | `admin` | Delete a task |
| `POST` | `/:projectId/t/:taskId/subtasks` | `admin`, `member` | Create a subtask |
| `PUT` | `/:projectId/t/:taskId/subtasks/st/:subtaskId` | `admin` | Update a subtask title |
| `DELETE` | `/:projectId/t/:taskId/subtasks/st/:subtaskId` | `admin` | Delete a subtask |

> The route implementation's permission checks are shown above. In particular,
> task creation and subtask creation currently allow `member`, while the
> project role named `project_admin` is not included in those route checks.

### Create a task

`POST /tasks/:projectId`

JSON request (without files):

```json
{
  "title": "Prepare release",
  "description": "Complete release checklist",
  "assignedTo": "6a96d7dad8d6f042ddbe464e",
  "status": "todo"
}
```

Required: non-empty `title` and `assignedTo` (a valid MongoDB ObjectId).
Optional: `description` and `status` (`todo`, `in_progress`, or `done`).

For attachments, use `multipart/form-data` with these fields:

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `title` | Text | Yes | Task title |
| `description` | Text | No | Task description |
| `assignedTo` | Text | Yes | Assignee's MongoDB ObjectId |
| `status` | Text | No | `todo`, `in_progress`, or `done` |
| `attachments` | File (repeatable) | No | Multiple files; 1 MB maximum per file |

Example `curl` request:

```bash
curl -X POST "$API_BASE/tasks/$PROJECT_ID" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -F "title=Prepare release" \
  -F "description=Complete release checklist" \
  -F "assignedTo=$USER_ID" \
  -F "attachments=@./release-checklist.pdf"
```

### Update a task

`PUT /tasks/:projectId/t/:taskId`

```json
{
  "title": "Prepare production release",
  "description": "Complete and review the production checklist"
}
```

The current validator requires a non-empty `title`. Although `description` is
optional in validation, the handler assigns both fields from the request body;
send both fields to avoid unintentionally replacing an omitted field.

### Create or update a subtask

Create with `POST /tasks/:projectId/t/:taskId/subtasks`:

```json
{ "title": "Review checklist" }
```

Update with
`PUT /tasks/:projectId/t/:taskId/subtasks/st/:subtaskId`:

```json
{ "title": "Review and approve checklist" }
```

Subtasks also include an `isCompleted` property, initially `false`. The current
update route accepts and changes `title` only; it does not expose a route for
changing `isCompleted`.

## Note endpoints

Note paths are relative to `/notes`. All note endpoints require authentication
and project membership.

| Method | Path | Allowed project role | Description |
| --- | --- | --- | --- |
| `GET` | `/:projectId` | Any member | List project notes |
| `POST` | `/:projectId` | `admin` | Create a project note |
| `GET` | `/:projectId/n/:noteId` | Any member | Get a project note |
| `PUT` | `/:projectId/n/:noteId` | `admin` | Update a project note |
| `DELETE` | `/:projectId/n/:noteId` | `admin` | Delete a project note |

Create or update a note with:

```json
{ "content": "Release planning starts Monday." }
```

`content` is required and cannot be empty.

## Permissions

Roles are evaluated for the user's membership in the requested project.

| Operation | `admin` | `project_admin` | `member` |
| --- | :---: | :---: | :---: |
| View project, members, tasks, notes | Yes | Yes | Yes |
| Update/delete project | Yes | No | No |
| Add/change/remove project members | Yes | No | No |
| Create task | Yes | **No (implementation)** | Yes |
| Update/delete task | Yes | No | No |
| Create subtask | Yes | **No (implementation)** | Yes |
| Update/delete subtask | Yes | No | No |
| Create/update/delete note | Yes | No | No |

## Implementation notes

- A malformed JSON request body receives HTTP `400` with
  `{"statusCode":400,"data":null,"message":"Invalid JSON request body","success":false}`.
- Request validation failures use HTTP `422` and the message
  `Received data is not valid`; because there is no general error middleware,
  Express currently renders these errors as HTML rather than the JSON success
  envelope.
- The app currently has no general Express error handler; errors outside JSON
  parsing may use Express's default HTML error response.
- Email links are generated by the current auth controller. Verify generated
  links against the deployed URL and routes: the verification link currently
  uses `/api/v1/users/verify-email/...`, while the registered route is under
  `/api/v1/auth/verify-email/...`. The verification handler also references an
  undefined `request` variable, and the password-reset link currently includes
  an extra trailing `}`; these flows may need implementation fixes before use.
- Use `SERVER_URL` to form attachment URLs. Uploaded files are served from the
  `public` directory.
