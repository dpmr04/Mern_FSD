# D.P Frontend Authentication - Exercise 4

React authentication frontend for Exercise 3.

## Local development

```bash
npm install
npm run dev
```

The Vite proxy forwards `/api` requests to the local Exercise 3 backend at `http://127.0.0.1:5001`.

## Production

1. Replace `YOUR-BACKEND.onrender.com` in `vite.config.js` and `vercel.json` with the Exercise 3 Render URL.
2. Run `npm run build`.
3. Deploy this folder to Vercel with `04-MERN-AUTH-FRONTEND-EXERCISE` as the root directory.
