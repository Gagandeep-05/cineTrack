# CineTrack

CineTrack is a full-stack movie and TV watchlist app. Browse titles, create an account, and manage a personal watchlist.

## Architecture

- React and Vite for the web app.
- Node.js and Express for authentication and movie routes.
- MongoDB and Mongoose for persistence.

## Run locally

From the repository root:

```sh
npm ci
npm --prefix backend install
```

Create `backend/.env` using your own MongoDB URI and JWT secret. The Vite proxy expects the backend on port 5001.

```dotenv
PORT=5001
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/cinetrack
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:5173
```

Run `npm run dev:all` from the root. Open [the app](http://localhost:5173) or check [API health](http://localhost:5001/api/health).

If the frontend is hosted separately, set `VITE_API_URL` to the API base URL ending in `/api` before building, and set `CLIENT_URL` on the backend to the frontend origin.
