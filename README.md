# AXP Tracker – Futsal Performance Tracker

A React (Vite) app for tracking player performances in futsal matches.

## Quick Start

```bash
# Install dependencies
npm install

# Run dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Features

- **Interactive Match Sheet** — Tap counters for each action (goals, passes, tackles, etc.) and watch the AXP total update live.
- **Color-coded categories** — Green (Shooting), Blue (Passing), Red (Defending), Yellow (Dribbling).
- **Auto Hat-Trick Bonus** — Awards 15 AXP automatically when 3+ goals are recorded.
- **Player & Role Ratings** — Rate each player 1–10 per match.
- **Match History** — Browse, filter by player, expand details, or view the full breakdown.
- **JSON Export / Import** — Download all match data as a `.json` file and re-import it anytime.
- **Responsive** — Works on desktop, tablet, and mobile.

## Project Structure

```
src/
├── main.jsx                # Entry point
├── App.jsx                 # Root component, state management, persistence
├── index.css               # Global styles
├── data/
│   └── actions.js          # Action definitions, AXP calculation logic
└── components/
    ├── Header.jsx          # App header + navigation
    ├── MatchSheet.jsx      # Interactive match sheet with player form
    ├── ActionRow.jsx       # Single action row (counter / toggle / auto)
    └── MatchHistory.jsx    # History list + detail view
```

## Data Storage

Match data is stored in `localStorage` under the key `axp_tracker_matches`. Use **Export JSON** to back up your data, and **Import JSON** to restore it on another device.

## Build for Production

```bash
npm run build
```

Output is in `dist/`.
