# Exercise 3: Bank Loan Requests

Standalone Express, MongoDB, and browser application for customer loan requests and staff review. Users submit and track their own requests; administrators can review all requests, decide pending requests, and manage customer accounts.

## Setup

1. Copy `.env.example` to `.env`. Use a database name separate from other exercises.
2. Generate a signing secret with `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` and set `JWT_SECRET`.
3. Run `npm install`.
4. Run `npm start`, then open `http://localhost:5000` (or the configured port). If Exercise 2 is already using port 5000, set `PORT=5001` in `.env` and open `http://localhost:5001`.
5. To seed the first administrator, temporarily set `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_AGE` in `.env`, then run `npm run create-admin`. Remove `ADMIN_PASSWORD` from `.env` after the script succeeds.

`.env` and `node_modules/` are excluded from Git. Never commit signing secrets or admin credentials.

## Access

- **USER**: register, create requests, view their own requests, edit or cancel requests while they are pending.
- **ADMIN**: view all requests and users, approve or reject pending requests, view a user's requests, and delete non-admin users with their related requests.

The UI uses same-origin API requests and the Exercise 2-style `httpOnly` JWT cookie. The `user` and `reviewedBy` request references are populated only with safe user fields; password hashes are never returned.

## API

| Method | Route | Access |
| --- | --- | --- |
| GET | `/health` | Public |
| POST / GET | `/api/auth/register`, `/api/auth/login` | Public |
| POST / GET | `/api/auth/logout`, `/api/auth/me` | Authenticated |
| POST | `/api/requests` | USER |
| GET | `/api/requests/my` | USER |
| GET | `/api/requests` | ADMIN |
| GET | `/api/requests/:id` | Owner or ADMIN |
| PATCH | `/api/requests/:id` | Owner, pending only |
| PATCH | `/api/requests/:id/cancel` | Owner, pending only |
| PATCH | `/api/requests/:id/status` | ADMIN, pending only |
| GET | `/api/users`, `/api/users/:id`, `/api/users/:id/requests` | ADMIN |
| DELETE | `/api/users/:id` | ADMIN, not an ADMIN account |

Requests reference users in the `requests` collection. Deleting a regular user cascades to that user's requests and returns the number deleted.
