# User Management API

Full-stack user-management application for the MERN-FSD exercise. The Express backend serves a responsive browser UI as well as a JSON REST API.

## Setup

1. Install Node.js LTS and MongoDB, or create a MongoDB Atlas database.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `MONGO_URI` (and optionally `PORT`).
4. Run `npm start`.

The server connects to MongoDB before listening. Open `http://localhost:3000` (or your configured port) for the UI. `GET /health` returns the server health response.

## Frontend

The browser UI supports listing, searching, creating, editing, and deleting users. The create/edit form exposes the common user fields and a JSON editor for arbitrary additional properties. Passwords are never displayed; when supplied, they are bcrypt-hashed by the API. The frontend is plain HTML, CSS, and JavaScript and is served from `public/`.

## Endpoints

| Method | Route | Description |
| --- | --- | --- |
| POST | `/api/users` | Create a user |
| GET | `/api/users` | List users |
| GET | `/api/users/:id` | Get a user |
| PATCH | `/api/users/:id` | Update supplied user fields |
| DELETE | `/api/users/:id` | Delete a user |

The API accepts arbitrary JSON properties on user records, with no field-level validation. Role defaults to `USER` when omitted. If a `password` property is supplied, its value is converted to text and bcrypt-hashed; password values are never included in API responses. The request body must still be a JSON object, and the API ID routes require a valid MongoDB ObjectId.

Errors are returned as JSON with `success: false` and a message. Invalid JSON and malformed identifiers are reported as client errors. This exercise accepts arbitrary JSON properties and does not apply field-level user validation.
