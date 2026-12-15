# Exercise 2: JWT Authentication with Secure Cookies

Standalone Express and MongoDB API for registration, login, logout, current-user lookup, and role-protected user management.

## Setup

1. Copy `.env.example` to `.env` and set `MONGO_URI`.
2. Generate a strong signing secret with `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` and set it as `JWT_SECRET`.
3. Set `JWT_EXPIRES_IN` to a duration such as `1d` (the default) or `10s`.
4. Run `npm install`, then `npm start`. The API listens on port 5000 by default.
5. To create the initial admin, set `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_AGE` in `.env`, then run `npm run create-admin`. Remove `ADMIN_PASSWORD` from `.env` after the one-time run.

`.env` and `node_modules/` are excluded from Git. Never commit signing secrets or admin credentials.

## Routes

| Method | Route | Access |
| --- | --- | --- |
| GET | `/health` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/logout` | Authenticated |
| GET | `/api/auth/me` | Authenticated |
| GET | `/api/users` | ADMIN |
| GET | `/api/users/:id` | Own profile or ADMIN |
| PATCH | `/api/users/:id` | Own profile or ADMIN |
| DELETE | `/api/users/:id` | ADMIN |

Login returns the user and places the JWT in an `httpOnly`, `sameSite=strict` cookie. The token contains only the user id. The server reloads the user on each protected request, so role changes and deleted accounts take effect immediately.
