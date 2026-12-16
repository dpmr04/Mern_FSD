# Exercise 5 - D.P Loan Request Workflow

Standalone full-stack workflow app. It has its own server, client, user model, authentication endpoints, and request lifecycle; it does not depend on Exercises 3 or 4.

## Local setup

1. In `server`, run `npm install` and copy `.env.example` to `.env`.
2. Set `MONGO_URI` to your own MongoDB Atlas connection string and replace `JWT_SECRET` with a random secret. Set the ADMIN values for initial setup.
3. Run `npm run create-admin` once from `server`, then remove `ADMIN_PASSWORD` from `.env`.
4. Start the server with `npm start`.
5. In `client`, run `npm install` and `npm run dev`. The Vite proxy forwards `/api` to `http://localhost:5000`.

The server stores sessions in an httpOnly, same-site strict cookie. Requests start as DRAFT and follow the role- and status-guarded lifecycle. Discarding is a soft delete.

## Deploy

- Deploy `server` to Render with root directory `05-MERN-REQUEST-WORKFLOW-EXERCISE/server`, build command `npm install`, and start command `npm start`. Set `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=1d`, and `NODE_ENV=production`.
- Replace `YOUR-BACKEND.onrender.com` in `client/vercel.json` with the deployed Render URL.
- Deploy `client` to Vercel with root directory `05-MERN-REQUEST-WORKFLOW-EXERCISE/client`, build command `npm run build`, and output directory `dist`.

Never commit `.env`, MongoDB credentials, or production secrets.
