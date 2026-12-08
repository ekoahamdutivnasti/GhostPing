# GhostPing — Browser Geolocation & Media Capture Research Tool

> ⚠️ **Educational use only.** This project demonstrates how browsers expose geolocation and camera APIs, and how that data can be collected and visualized. Do not deploy against anyone who has not explicitly consented. Unauthorized use may violate computer fraud, wiretapping, and privacy laws in your jurisdiction.

GhostPing is a research tool built on Cloudflare Pages + D1 that shows:
- How browsers request and grant geolocation and camera permissions
- How that data can be captured, stored, and visualized on a live map
- How to build a secure admin dashboard with HMAC-signed session auth
- How Cloudflare Pages Functions and D1 work together as a serverless backend

It is intended for security researchers, students, and developers who want to understand browser permission APIs and what data they expose — so they can build better privacy-aware applications and recognize these patterns in the wild.

---

## Project Structure

```
GhostPing/
├── public/
│   ├── index.html          # Demo capture page (simulated lure UI)
│   └── dashboard.html      # Admin dashboard — map, feed, photos
├── functions/api/
│   ├── location.js         # POST — saves a capture entry
│   ├── locations.js        # GET / DELETE — list or clear all entries
│   ├── locations/[id].js   # DELETE — remove a single entry
│   ├── login.js            # POST — authenticate and issue session cookie
│   ├── logout.js           # POST — clear session cookie
│   └── auth.js             # GET — check auth status
├── lib/
│   ├── auth.js             # HMAC-SHA256 signed HttpOnly cookie sessions
│   └── db.js               # D1 schema helper
├── schema.sql              # D1 SQLite table definition
├── wrangler.toml           # Cloudflare Pages + D1 config (no secrets)
└── .dev.vars.example       # Template for local environment variables
```

---

## What It Demonstrates

| Browser API | What is captured |
|---|---|
| `navigator.geolocation` | Latitude, longitude, accuracy |
| `navigator.mediaDevices.getUserMedia` | Front camera frames (JPEG, base64) |
| Request headers | IP address, city, country (via Cloudflare), user-agent |

The admin dashboard displays all of this on an interactive Leaflet map with a live terminal-style feed.

---

## Local Development

### 1. Set up environment variables

Copy `.dev.vars.example` to `.dev.vars` and fill in values:

```bash
cp .dev.vars.example .dev.vars
```

```
ADMIN_PASSWORD=choose-a-strong-password
SESSION_SECRET=replace-with-a-long-random-string
```

Generate a secure `SESSION_SECRET`:
```bash
openssl rand -hex 32
```

### 2. Initialize the local D1 database

```bash
npm run db:init:local
```

### 3. Start the dev server

```bash
npm run dev
```

Then open:
- Capture page: `http://localhost:8788/`
- Dashboard: `http://localhost:8788/dashboard`

---

## Deploy to Cloudflare Pages

### Option A — Wrangler CLI

1. Create a D1 database:
   ```bash
   wrangler d1 create location-tracker-db
   ```
2. Copy the returned `database_id` into `wrangler.toml`.
3. Push the schema:
   ```bash
   npm run db:init:remote
   ```
4. Deploy:
   ```bash
   npm run deploy
   ```
5. In **Cloudflare Dashboard → Workers & Pages → GhostPing → Settings → Variables and Secrets**, add:
   - `ADMIN_PASSWORD` — your dashboard password (set as a **Secret**)
   - `SESSION_SECRET` — output of `openssl rand -hex 32` (set as a **Secret**)

### Option B — Git integration (GitHub / GitLab)

1. Push this repo to GitHub or GitLab.
2. In **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**:
   - **Build command**: *(leave empty)*
   - **Build output directory**: `public`
3. In **Settings → Bindings**, add a D1 database binding named `DB`.
4. In **Settings → Variables and Secrets**, add `ADMIN_PASSWORD` and `SESSION_SECRET`.
5. Redeploy. Cloudflare Pages serves over HTTPS automatically, which is required for the geolocation API on mobile.

---

## Security Notes

- Secrets are never hardcoded. All sensitive config goes in `.dev.vars` locally and Cloudflare Secrets in production — never in `wrangler.toml` or source files.
- The session cookie is `HttpOnly`, `SameSite=Lax`, and `Secure` on HTTPS. The token is HMAC-SHA256 signed with `SESSION_SECRET` and includes an expiry timestamp.
- The `/api/locations` and `/api/locations/:id` endpoints require a valid session. Unauthenticated requests get a `401`.

---

## License

MIT — use freely for education and research. Not for use against people without their informed consent.
