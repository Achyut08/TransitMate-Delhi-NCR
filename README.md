# TransitMate — Delhi NCR Public Transport Route & Fare Planner

A hackathon-ready React + Express prototype for comparing journey options across Delhi NCR.

## What works
- Choose origin and destination from a curated sample list of Delhi NCR interchange / landmark locations.
- Compare Metro, bus, regional rail/RRTS where connected, taxi, and auto/e-rickshaw estimates.
- Sort by fastest or cheapest and filter by mode.
- Select an option to update the route map and journey steps.
- Recent searches are saved in browser LocalStorage.
- Demo-only UPI checkout with sample UPI ID, illustrative QR screen, simulated success/failure, receipt, and payment history.
- Demo payment history is stored in browser LocalStorage; no real payment is processed.
- Responsive desktop and mobile UI.
- Express API endpoints: `GET /api/health`, `GET /api/places`, `POST /api/plan`.

## Important data transparency
This version is a **functional prototype using illustrative sample data and heuristic estimates**. It is not connected to live Delhi Metro, DTC, Indian Railways, Namo Bharat/RRTS, taxi, or auto feeds. Fare and duration values are not official quotes. The map shows an indicative straight/interpolated corridor between map anchors, not a turn-by-turn transit path. Do not use it as a source for real-world departure decisions.

The location directory contains selected public places and interchange anchors with approximate coordinates. It is not a complete stop inventory. The application deliberately labels journey values as `ESTIMATE · NOT LIVE`.

## Run locally

Requirements: Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Open:
- Frontend: http://localhost:5173
- API health: http://localhost:5000/api/health

To build the frontend:

```bash
npm run build
npm run preview
```

## Deploy frontend + API to Vercel

1. Push this folder to a GitHub repository.
2. Sign in to Vercel and choose **Add New → Project**.
3. Import the GitHub repository.
4. Framework preset: **Vite**.
5. Build command: `npm run build`.
6. Output directory: `dist`.
7. Deploy. `vercel.json` routes `/api/*` to the serverless function in `api/index.js`.

If Vercel's project settings ask for an install command, use `npm install`.

## GitHub upload

Create a new repository named `transitmate-delhi-ncr` on GitHub. Do not add a README or .gitignore if you are pushing this existing folder. Then run:

```bash
git init
git add .
git commit -m "Build TransitMate Delhi NCR route planner"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/transitmate-delhi-ncr.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username.

## Suggested next steps for a real production-grade transit product
1. Integrate an authoritative GTFS / GTFS-Realtime feed or a licensed journey-planning API for each operator.
2. Use a transit-aware routing engine (for example, OpenTripPlanner with validated GTFS + OSM network data) rather than straight-line estimates.
3. Store stop IDs, routes, schedules, fare rules, accessibility attributes and feed timestamps in PostgreSQL/PostGIS.
4. Add freshness indicators, API failure states, operator links, and a report-incorrect-data flow.
5. Add a separate real-time layer only when the provider returns live predictions; show its timestamp and source.

## Map attribution
Map tiles © OpenStreetMap contributors. The map uses the public OpenStreetMap tile service; follow its tile usage policy and provide attribution. For a production/high-traffic deployment, use a tile provider with an appropriate service plan.

## License
MIT — see `LICENSE`.
