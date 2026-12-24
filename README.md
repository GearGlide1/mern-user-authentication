# MERN User Authentication

A small signup and login application built with React, Express, MongoDB, JWT and bcrypt.

A user creates an account, logs in with email and password, sees their own details on a
protected dashboard, and can log out. Passwords are stored as bcrypt hashes, never as plain
text. Every dashboard request carries a JWT that expires, and the API rejects a missing,
invalid or expired token.

## Stack

- **Frontend:** React 19 + Vite, React Router
- **Backend:** Node.js + Express
- **Database:** MongoDB with Mongoose
- **Auth:** bcrypt for password hashing, JSON Web Tokens for sessions

## What each requirement maps to

| Requirement | Where it lives |
| --- | --- |
| User registration | `POST /api/auth/register`, `client/src/pages/Register.jsx` |
| Hash passwords with bcrypt | `server/routes/auth.js` (`bcrypt.hash`, 10 salt rounds) |
| Login with email and password | `POST /api/auth/login`, `client/src/pages/Login.jsx` |
| Generate JWT after login | `createToken()` in `server/routes/auth.js` |
| Protect dashboard routes with JWT middleware | `server/middleware/auth.js`, `GET /api/auth/me` |
| Logout | Log out button in `client/src/pages/Dashboard.jsx` |
| Display user information | `client/src/pages/Dashboard.jsx` (name, email, member since) |
| Token expiration (bonus) | `JWT_EXPIRES_IN` in `.env`, expiry handled in `server/middleware/auth.js` |
| Authorization (bonus) | Dashboard and `/api/auth/me` only answer a valid, unexpired token |

## Folder structure

```
mern-user-authentication/
├── .gitignore
├── README.md
├── client/                 React app (Vite)
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js      dev server + /api proxy to the Express server
│   └── src/
│       ├── App.jsx         routes
│       ├── api.js          fetch wrapper, token storage
│       ├── index.css
│       ├── components/ProtectedRoute.jsx
│       └── pages/Login.jsx, Register.jsx, Dashboard.jsx
└── server/                 Express API
    ├── index.js            app setup and MongoDB connection
    ├── package.json
    ├── .env                local environment values (not committed)
    ├── .env.example        the same keys with placeholder values
    ├── middleware/auth.js  JWT check for protected routes
    ├── models/User.js
    └── routes/auth.js      register, login, me
```

## Setup

You need Node.js 20.19 or newer. The `.env` in this zip already points at a MongoDB Atlas
cluster (database `mern_auth`), so the project connects as soon as the server starts. If you
want to use your own database instead, see the environment variable notes below.

### 1. Backend

```bash
cd server
npm install
```

The included `.env` already has a working connection string for the Atlas cluster and a
generated `JWT_SECRET`. To point it at another database, edit `MONGO_URI`, for example:

```
# Atlas
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/mern_auth?retryWrites=true&w=majority&authSource=admin
# local MongoDB
MONGO_URI=mongodb://127.0.0.1:27017/mern_auth
```

The database and its `users` collection are created automatically the first time someone
registers. If the `.env` file is ever missing, copy it from `.env.example` first.

Start the API:

```bash
npm run dev      # or: npm start
```

It should print `MongoDB connected` and `Server running on http://localhost:5000`.

### 2. Frontend

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173. Vite forwards every `/api` request to the Express server on
port 5000, so both need to be running.

## Environment variables (server)

| Variable | Purpose |
| --- | --- |
| `MONGO_URI` | MongoDB connection string (Atlas or a local server), including the database name |
| `JWT_SECRET` | Secret used to sign and verify tokens. Use a long random string and keep it private |
| `JWT_EXPIRES_IN` | How long a token stays valid, e.g. `15m`, `1h`, `7d` |
| `PORT` | Port for the Express server (default 5000) |

## API endpoints

| Method | Endpoint | Auth | Body | Returns |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/register` | No | `{ name, email, password }` | 201 with the new user (no password) |
| POST | `/api/auth/login` | No | `{ email, password }` | 200 with a JWT and the user |
| GET | `/api/auth/me` | Bearer token | none | 200 with the logged-in user |

Error responses use a short `message` field, for example:

- `400` missing fields
- `401` wrong email or password, missing token, invalid token, or expired token
  (the expired case also returns `code: "TOKEN_EXPIRED"`)
- `409` email already registered

## How the auth flow works

1. **Register:** the password is hashed with bcrypt (10 salt rounds) and only the hash is
   saved. The email is stored lowercase and is unique.
2. **Login:** the email is looked up, `bcrypt.compare` checks the password, and a JWT is
   signed with the user id and an expiry (`JWT_EXPIRES_IN`).
3. **Protected routes:** the React dashboard sends `Authorization: Bearer <token>`. The
   `protect` middleware verifies the token, loads the user and attaches it to the request.
   Without a valid token the API answers `401` and nothing private is returned.
4. **Logout:** JWT sessions are stateless, so logging out deletes the token from the browser
   and returns to the login page. The old token is not needed by the app afterwards, and it
   stops working on its own once it expires.
5. **Token expiry:** after `JWT_EXPIRES_IN` the token is rejected with `TOKEN_EXPIRED`. The
   dashboard clears the stored token and redirects to the login page.

## Try it

1. Start the server and the client.
2. Open http://localhost:5173, which sends you to the login page.
3. Choose "Create an account" and sign up.
4. Log in with the same email and password.
5. The dashboard shows your name, email and the date the account was created.
6. Click "Log out", then try opening `/dashboard` directly: you are sent back to the login page.

To see expiry without waiting an hour, set `JWT_EXPIRES_IN=30s` in `server/.env`, restart the
server, log in, and reload the dashboard after half a minute.

## Notes

- The `.env` file in this zip holds the live database credentials and a generated
  `JWT_SECRET` so the project runs as-is. It is not a file to share or upload anywhere
  public: anyone who has it can open that database. If you submit or publish the project,
  replace `MONGO_URI` and `JWT_SECRET` with your own values (or a fresh cluster) first.
- `.gitignore` keeps `node_modules`, the build output and `server/.env` out of git, so a
  push to GitHub will not include the credentials. Commit `.env.example` instead.
- The database is empty on purpose: register an account on the signup page to create the
  first user.
