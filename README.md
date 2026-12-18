# PulseNest

> **Your health, clearly understood.**

PulseNest is a privacy-conscious personal health information and wellness tracking platform designed to help individuals organize wellness trends, inspect symptoms on a 3D holographic body map, review chronological timelines and weekly health stories, decode medical terminology into plain language, explore trusted public health and biomedical research, and prepare concise briefs before doctor appointments.

> **Educational Disclaimer:** PulseNest provides educational information and wellness tracking. It does not provide medical diagnoses, lab interpretations, treatment recommendations, or replace professional care.

---

## Key Features

- **Cinematic Interactive Hero**
  - Near-black and dark plum atmosphere with a detailed custom SVG **Digital Circuit Tree**, animated network particles, horizontal/diagonal digital lines, and continuous upward energy pulses.
  - Interactive single-line cursor-reactive **`PULSENEST`** heading (with automatic disable on touch devices and `prefers-reduced-motion`).
  - Custom heartbeat-and-nest emblem with **personal health tracker** subtitle.
- **Health Dashboard & Weekly Health Story**
  - Tracks sample Heart Rate (`bpm`), Sleep Duration (`hrs`), Daily Activity (`min`), and Self-Reported Energy (`/10`) clearly labeled as synthetic demo data.
  - Interactive 7-day / 30-day Recharts visualizations and **Weekly Health Story** card + dedicated full-story page (`This Week`, `Last Week`, `Custom Date Range`, week-over-week comparison, `.txt` export).
- **Interactive 3D Body Map (with 2D Fallback)**
  - Lazy-loaded Three.js holographic 3D human figure with 360° drag/touch orbit, zoom, Front/Back/Reset controls, cyan hover, gold selection, 12 selectable anatomical regions, accessible keyboard controls, and automatic 2D SVG fallback.
  - Saves region-tagged symptoms straight into the shared Symptom Journal store.
- **Interactive Health Timeline**
  - Glowing golden vertical timeline grouping wellness and symptom logs by local date with cyan/gold/lavender/mint color accents, date expansion, filters, date ranges, and inline Edit/Delete modals.
- **Wellness Journal & Symptom Journal**
  - Full CRUD with input validation and immediate chart/timeline synchronization.
  - **In-memory by default** with opt-in browser local saving and one-click deletion.
- **Health Explainer, Research Hub & PhysioNet Data Explorer**
  - Plain-language explanations via reviewed offline glossary (and optional server-side AI when configured).
  - Curated **WHO** and **CDC** guidance, live **PubMed** (NCBI E-utilities) and **ClinicalTrials.gov** v2 search with graceful fallbacks, plus a synthetic **PhysioNet** waveform explorer.
- **Visit Brief & Hackathon Demo Mode**
  - Select logs, add concerns/questions, preview live, and export locally as **`.txt`** or **`.pdf`**.
  - Includes an 8-step **Explore Demo** guide and **Reset Demo** control.

---

## Local Setup Instructions

### 1. Prerequisites
- **Node.js 20+ (LTS 22 recommended)** and **npm**

### 2. Install Dependencies

```bash
npm install
```

### 3. Run Local Development Server

```bash
npm run dev
```

Open **http://localhost:5173/** in your browser. All browser-based features, 3D Body Map, Health Timeline, Weekly Health Story, Demo Mode, PubMed/ClinicalTrials.gov searches, and Curated Glossary Explainer work with zero API keys.

---

## Production Build Instructions

Vite bundles all CSS, JavaScript, self-hosted Fontsource fonts (`Orbitron`, `Plus Jakarta Sans`, `JetBrains Mono`), and lazy-loaded Three.js chunks into `dist/`.

To build using the default GitHub Pages repository base path (`/pulsenest/`):

```bash
npm run build
```

To test a custom repository base path locally (for example `/my-repo/`):

```bash
# Windows PowerShell
$env:VITE_BASE_PATH="/my-repo/"; npm run build

# macOS / Linux
VITE_BASE_PATH=/my-repo/ npm run build
```

Preview the production build locally under the exact repository base path:

```bash
npm run preview
```

---

## GitHub Pages Deployment Instructions

PulseNest includes a pre-configured GitHub Actions workflow at [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) and GitHub Pages hash routing (`#/dashboard`, `#/body-map`, `#/timeline`, etc.) so page refreshes and shared links work without 404 errors.

### First-Time Setup

1. **Initialize Git & Push to GitHub** (if not already pushed):
   ```bash
   git init
   git add .
   git commit -m "Deploy PulseNest to GitHub Pages"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo-name>.git
   git push -u origin main
   ```
2. **Enable GitHub Pages via GitHub Actions:**
   - Open your repository on GitHub → **Settings** → **Pages**.
   - Under **Build and deployment → Source**, select **GitHub Actions**.
3. **Automatic Build & Deploy:**
   - The workflow automatically detects your repository name (`/<your-repo-name>/`, or `/` for `<username>.github.io`), installs dependencies with `npm ci`, builds `dist/`, and publishes it to GitHub Pages.
   - Your live URL will appear in the **Actions** tab and under **Settings → Pages** (e.g. `https://<your-username>.github.io/<your-repo-name>/`).

### Updating the Deployed Website

Every time you commit and push changes to `main` (or `master`):

```bash
git add .
git commit -m "Describe your update"
git push
```

GitHub Actions automatically rebuilds and redeploys the updated site within ~1–2 minutes. You can also trigger a manual redeploy anytime from **Actions → Deploy PulseNest to GitHub Pages → Run workflow**.

---

## Environment Variables & Optional External Backend

All environment variables are **optional**. Never commit `.env` or place secret API keys in `VITE_*` frontend variables.

| Variable | Scope | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `VITE_BASE_PATH` | Build-time (Vite) | Optional | Overrides production base path (auto-set by GitHub Actions from repo name; defaults to `/pulsenest/`). |
| `VITE_API_BASE_URL` | Build-time (Frontend) | Optional | URL of a separately hosted Express backend (`server/index.js`). Leave empty on GitHub Pages. |
| `PORT` | Server (`server/index.js`) | Optional | Express API port locally (default `3001`). |
| `GEMINI_API_KEY` | Server-only (`.env`) | Optional | Enables Gemini-powered plain-language simplification on `/api/explain`. |
| `OPENAI_API_KEY` | Server-only (`.env`) | Optional | Fallback OpenAI key on `/api/explain` when `GEMINI_API_KEY` is unset. |

### Features That Work 100% Static vs. Optional Backend

- **100% Client-Side on GitHub Pages (No Backend Needed):**
  - Hero & Digital Circuit Tree, Dashboard, 3D Body Map (with 2D fallback), Health Timeline, Weekly Health Story (deterministic plain-language summaries), Wellness & Symptom Journals, Visit Brief (`.txt` & `.pdf` export), PhysioNet Data Explorer, WHO/CDC links, and live PubMed / ClinicalTrials.gov browser API searches.
- **Optional External Backend (`server/index.js`):**
  - Only **AI-powered simplification** in Health Explainer and **AI narrative polish** in Weekly Health Story use `/api/explain` so API keys remain strictly on a server.
  - On GitHub Pages (which serves static files only), PulseNest automatically detects that no backend is configured, keeps Health Explainer in **Reviewed Curated Glossary Mode** and Weekly Health Story in **Deterministic Summary Mode**, and never simulates an AI response or exposes keys.
  - If you want AI mode in production, deploy `server/index.js` to a Node host (such as Render, Railway, or Fly.io) with `GEMINI_API_KEY` or `OPENAI_API_KEY` set, and pass `VITE_API_BASE_URL=https://your-api-host` when building the frontend.

---

## Project Structure

```text
PULSENEST/
├── .github/workflows/deploy.yml  # Automatic GitHub Pages CI/CD workflow
├── public/
│   ├── 404.html                  # GitHub Pages subpath fallback redirect
│   └── favicon.svg               # PulseNest heartbeat + nest icon
├── server/index.js               # Optional Express server for server-side AI explainer
├── src/
│   ├── components/               # Hero, DigitalCircuitTree, BodyMap3DCanvas, WeeklyStoryDashboardCard
│   ├── data/                     # Demo data, glossary, body regions, WHO/CDC, synthetic PhysioNet
│   ├── pages/                    # Dashboard, BodyMap, Timeline, WeeklyStory, Journals, Explainer, Research, VisitBrief, Settings
│   ├── services/                 # Explainer, PDF/TXT export, PubMed/ClinicalTrials APIs, Weekly Story math
│   ├── types/health.ts
│   ├── App.tsx                   # Hash-routed application shell & shared state
│   ├── index.css
│   └── main.tsx                  # Bundles self-hosted Fontsource fonts
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.ts
```
#   P U L S E N E S T -  
 