# MoodTunes

**MoodTunes** is a Spotify-style full-stack (MERN) music streaming web app built around a **Mood-Based Smart Playlist Generator**.  
Pick your current mood (**Happy, Sad, Workout, Study, Relax, or Party**), stream real Indian and global music stars with album art and full-length official music videos, reorder tracks with drag-and-drop, bulk-remove songs in one click, and track your listening analytics.

---

## Features at a Glance

- **Mood-Based Smart Playlist Generator:** Pick any mood to auto-generate a tailored playlist, regenerate/shuffle mixes, customize, and save directly to your library.
- **Popular Music Stars & Real Audio:** Stream tracks from **Arijit Singh, A.R. Rahman, Diljit Dosanjh, AP Dhillon, Anirudh Ravichander, Pritam, Shreya Ghoshal, Badshah, Ritviz, Prateek Kuhad, DIVINE, Darshan Raval, The Weeknd, Dua Lipa, Coldplay, Billie Eilish, and Ed Sheeran** (`70` seeded songs total).
- **Full-Length Music Videos & Canvas Mode:** Watch full official YouTube HD music videos (`Full Video`) or synced looping mood visuals (`Canvas`) without leaving the app.
- **Fast Playlist Editor:** Native HTML5 **drag-and-drop** reordering (plus keyboard `↑` / `↓` controls), multi-select checkboxes with **bulk removal**, inline rename, and `draft` / `saved` + `Public` / `Private` toggles.
- **Spotify Experience:** Persistent bottom audio player (`Shuffle`, `Repeat`, `Seek`, `Volume`), **Liked Songs**, **Follow Artists**, **Play Queue** & **Now Playing** right sidebar, global quick search (`⌘K` / `Ctrl+K`), and live **Analytics Dashboard**.
- **Zero-Config Database Fallback:** Automatically connects to local MongoDB if running, or falls back seamlessly to an in-memory database (`mongodb-memory-server`) so anyone can run it immediately.

---

## Prerequisites

You only need **Node.js (v18 or higher)** installed on your computer:
- Check your version: `node -v`
- Download Node.js if needed: https://nodejs.org/
- *(Optional)* Local MongoDB — **not required!** If MongoDB is not installed or running, MoodTunes automatically starts an in-memory MongoDB and seeds all moods, 70 songs, and the demo account for you.

---

## How to Run (3 Simple Steps)

Open your Terminal and run these commands one by one:

### 1. Clone the repository
```bash
git clone https://github.com/Divyarajsinh-Rathod/MoodTunes.git
cd MoodTunes
```

### 2. Install all dependencies (one command)
```bash
npm run setup
```
*(This installs packages for the root folder, `server/`, and `client/` automatically.)*

### 3. Start the app
```bash
npm run dev
```
This launches both the backend API (`http://localhost:5000`) and the React frontend (`http://localhost:5173`) together.

---

## Open in Your Browser (Safari / Chrome)

| What | URL |
| --- | --- |
| **MoodTunes Web App (React)** | http://localhost:5173 |
| **Standalone Landing Page** | http://localhost:5000/landing |
| **Backend REST API Health** | http://localhost:5000/api/health |

> **Tip for Production Build / Port 5000 Direct Access:**  
> If you run `npm run build`, the Express server also serves the complete React app directly at **http://localhost:5000**.

---

## Demo Account (Ready to Use)

Click **"Fill Demo"** on the Login page, or enter:
- **Email:** `demo@moodtunes.com`
- **Password:** `Demo@123`

All moods, 70 songs, sample playlists, liked songs, and listening history are auto-seeded on startup.

---

## Useful Commands

| Command | What it does |
| --- | --- |
| `npm run setup` | Installs dependencies for root, `server`, and `client` |
| `npm run dev` | Starts backend (`:5000`) and frontend (`:5173`) concurrently |
| `npm run build` | Builds the production React bundle into `client/dist` |
| `npm run seed` | Manually runs the database seed script |

---

## Project Structure

```text
MoodTunes/
├── client/                 # React 18 + Vite 5 + Tailwind CSS 3.4 frontend
│   ├── public/assets/      # Local artist photos, album covers, audio & MP4 videos
│   └── src/
│       ├── api/            # Axios instance with JWT & toast interceptors
│       ├── components/     # Navbar, Sidebar, PlayerBar, RightPanel, VideoModal, etc.
│       ├── context/        # AuthContext, PlayerContext, ToastContext
│       ├── hooks/          # useDebounce, useFetch
│       └── pages/          # Home, Mood Discovery, Mood Result, Library, Editor, Dashboard, Liked
├── server/                 # Node.js + Express + Mongoose REST API
│   ├── config/db.js        # MongoDB connection with automatic in-memory fallback
│   ├── controllers/        # Auth, Moods, Songs, Playlists, History, Dashboard logic
│   ├── middleware/         # JWT auth guard, express-validator, error handler
│   ├── models/             # User, Song, Playlist, History, Mood schemas
│   ├── routes/             # REST endpoints
│   ├── seed/               # Auto-seed script and 70-song catalog
│   └── server.js           # Express app & dual-loopback startup
├── landing/                # Plain HTML5 + Tailwind CDN + Vanilla JS landing page
└── package.json            # Root scripts (setup, dev, seed, build)
```

---

## REST API Reference

All API responses return `{ success, message, data }`.

### Auth
- `POST /api/auth/register` — Create a new user account (returns JWT)
- `POST /api/auth/login` — Log in and receive JWT (7-day expiry)
- `GET /api/auth/me` — Get current user profile *(Bearer token)*
- `POST /api/auth/follow-artist` — Follow/unfollow an artist *(Bearer token)*

### Moods & Songs
- `GET /api/moods` — Get all 6 moods with song counts
- `GET /api/moods/:moodName/songs` — Generate smart playlist for a mood (`?limit=`, `?shuffle=true`)
- `GET /api/songs` — Search, filter, sort, and paginate songs (`?q=`, `?genre=`, `?mood=`, `?language=`, `?artist=`, `?indianStars=true`, `?sort=`, `?order=`, `?page=`, `?limit=`)
- `GET /api/songs/artists` — Get aggregated artist profiles and top tracks
- `GET /api/songs/liked` — Get user's liked songs *(Bearer token)*
- `POST /api/songs/:id/like` — Like or unlike a song *(Bearer token)*

### Playlists & Analytics
- `POST /api/playlists` — Create/save a playlist *(Bearer token)*
- `GET /api/playlists` — List your playlists (`?q=`, `?status=`, `?mood=`, `?sort=`) *(Bearer token)*
- `GET /api/playlists/:id` — Get playlist details
- `PUT /api/playlists/:id` — Rename, reorder songs, toggle status (`draft`/`saved`) or visibility *(Owner only)*
- `PATCH /api/playlists/:id/songs` — Add songs to playlist *(Owner only)*
- `DELETE /api/playlists/:id/songs` — Bulk-remove songs (`{ songIds: [] }`) *(Owner only)*
- `DELETE /api/playlists/:id` — Delete playlist *(Owner only)*
- `POST /api/history` — Log song play and increment play count *(Bearer token)*
- `GET /api/dashboard` — Get listening stats, top moods, top genres, and recent plays *(Bearer token)*

---

## Tech Stack

- **Frontend:** React 18, Vite 5, React Router DOM 6, Axios, Tailwind CSS 3.4, HTML5 Drag-and-Drop
- **Backend:** Node.js, Express 4, Mongoose 8, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `mongodb-memory-server`
- **Landing Page:** Semantic HTML5, Tailwind CSS CDN, Vanilla JavaScript (`fetch` + `async/await`)
