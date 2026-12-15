# Exercise 2: JWT Authentication with Secure Cookies

Standalone Express and MongoDB application with a responsive browser interface for registration, login, logout, profile management, and role-protected user administration.

## Setup

1. Copy `.env.example` to `.env` and set `MONGO_URI`.
2. Generate a strong signing secret with `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` and set it as `JWT_SECRET`.
3. Set `JWT_EXPIRES_IN` to a duration such as `1d` (the default) or `10s`.
4. Run `npm install`, then `npm start`. Open `http://localhost:5000` for the web app; the API listens on the same port.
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

The browser app uses same-origin requests, so the session cookie is sent automatically and is never read by client-side JavaScript. New registrations always create regular users. Run the one-time admin script to enable the administration table.
