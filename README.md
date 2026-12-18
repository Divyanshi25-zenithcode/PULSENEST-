# 🫀 PulseNest

> **Your health, clearly understood.**

PulseNest is a privacy-conscious personal health information and wellness tracking platform. It combines interactive health visualizations, a 3D holographic body map, health timelines, weekly summaries, trusted medical resources, and appointment preparation tools.

> **Educational Disclaimer**
>
> PulseNest provides educational information and wellness tracking. It does not provide medical diagnoses, lab interpretations, treatment recommendations, or replace professional care.

---

## ✨ Key Features

### 🌳 Cinematic Interactive Hero

- Custom SVG Digital Circuit Tree with golden illumination.
- Animated network particles and digital circuit lines.
- Continuous energy pulses along circuit pathways.
- Interactive `PULSENEST` heading with cursor-reactive letters.
- Automatic animation reduction for touch devices and users with reduced-motion preferences.
- Custom heartbeat and nest emblem.

### 📊 Health Dashboard

- Interactive wellness dashboard.
- Clearly labeled synthetic demonstration data.
- Seven-day and thirty-day chart views.
- Interactive charts powered by Recharts.

| Metric | Unit |
|--------|------|
| Heart Rate | bpm |
| Sleep Duration | Hours |
| Daily Activity | Minutes |
| Self-Reported Energy | 1–10 |

### 📖 Weekly Health Story

- Personalized summaries calculated from recorded wellness data.
- This Week, Last Week, and Custom Date Range filters.
- Week-over-week comparisons.
- Interactive metric charts.
- Symptom summaries.
- Downloadable `.txt` reports.

### 🧍 Interactive 3D Body Map

- Holographic human body visualization powered by Three.js.
- Interactive 360° rotation.
- Mouse and touch controls.
- Zoom, Front, Back, and Reset controls.
- Cyan hover effects and gold selection highlights.
- 12 selectable anatomical regions.
- Keyboard-accessible region selection.
- Automatic 2D SVG fallback.
- Direct integration with the Symptom Journal.

### 🗓️ Health Timeline

- Chronological wellness and symptom records.
- Glowing vertical timeline.
- Color-coded health entries.
- Expandable date sections.
- Category and date range filters.
- Edit and delete controls.
- Automatic synchronization with journals.

### 📝 Wellness and Symptom Journals

- Create, read, update, and delete entries.
- Input validation.
- Symptom severity tracking.
- Body region selection.
- Optional notes and duration.
- Instant chart and timeline updates.
- In-memory storage by default.
- Optional local browser storage.
- One-click data deletion.

### 📚 Health Explainer

- Plain-language medical terminology explanations.
- Reviewed offline glossary.
- Trusted educational references.
- Optional server-side AI integration.
- Transparent explanations when AI is unavailable.

### 🔬 Research Hub

- Live PubMed searches through NCBI E-utilities.
- ClinicalTrials.gov API v2 integration.
- WHO and CDC educational resources.
- Research article links and study information.
- Graceful handling of API failures.

### 📈 PhysioNet Data Explorer

- Interactive physiological waveform visualization.
- Synthetic demonstration data.
- Links to original research resources.
- Respect for dataset licensing and access requirements.

### 📄 Visit Brief

- Select relevant wellness and symptom records.
- Add personal concerns and questions.
- Preview appointment summaries.
- Export as `.txt` or `.pdf`.
- User-controlled information selection.

### 🎯 Hackathon Demo Mode

- Eight-step guided demonstration.
- Fictional wellness records.
- Interactive feature exploration.
- Reset Demo functionality.
- No account required.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|------------|---------|
| React | User interface |
| TypeScript | Application logic |
| Vite | Development and production builds |
| HTML5 | Web structure |
| CSS3 | Styling and animations |
| Tailwind CSS | Interface styling |
| Three.js | 3D Body Map |
| Recharts | Interactive charts |
| SVG | Circuit tree and visualizations |
| Express.js | Optional backend |
| REST APIs | Research discovery |
| Fontsource | Self-hosted typography |
| GitHub Actions | Automated deployment |
| GitHub Pages | Static website hosting |

### Typography

- **Orbitron** — Futuristic headings
- **Plus Jakarta Sans** — Interface typography
- **JetBrains Mono** — Technical labels

---

## 🌐 Trusted Healthcare Resources

| Resource | Purpose |
|----------|---------|
| [WHO](https://www.who.int/health-topics/) | Global health information |
| [PubMed](https://pubmed.ncbi.nlm.nih.gov/) | Biomedical research |
| [PhysioNet](https://physionet.org/) | Physiological research datasets |
| [ClinicalTrials.gov](https://clinicaltrials.gov/) | Clinical study information |
| [CDC](https://www.cdc.gov/health-topics.html) | Public health guidance |

Research datasets must be used according to their licenses and access requirements.

---

## 🚀 Local Setup

### Prerequisites

Install the following before running PulseNest.

- Node.js 20+ (Node.js 22 LTS recommended)
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/pulsenest.git
```

### 2. Navigate to the Project

```bash
cd pulsenest
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

Open the following address in your browser.

```text
http://localhost:5173/
```

The core application works without API keys, including the dashboard, Body Map, journals, Health Timeline, Weekly Health Story, and curated Health Explainer.

---

## 🏗️ Production Build

Create a production build with Vite.

```bash
npm run build
```

The generated files will appear in the `dist/` directory.

### Preview the Production Build

```bash
npm run preview
```

### Custom GitHub Pages Base Path

For Windows PowerShell:

```powershell
$env:VITE_BASE_PATH="/my-repo/"
npm run build
```

For macOS or Linux:

```bash
VITE_BASE_PATH=/my-repo/ npm run build
```

---

## 🌍 GitHub Pages Deployment

PulseNest includes an automated deployment workflow.

```text
.github/workflows/deploy.yml
```

Hash-based navigation supports routes such as

```text
#/dashboard
#/body-map
#/timeline
#/weekly-story
```

This approach supports navigation and page refreshes on GitHub Pages.

### Step 1 — Push to GitHub

If the repository has not been initialized:

```bash
git init
git add .
git commit -m "Initial PulseNest deployment"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/pulsenest.git
git push -u origin main
```

### Step 2 — Enable GitHub Pages

1. Open your GitHub repository.
2. Select **Settings**.
3. Open **Pages**.
4. Under **Build and deployment**, select **GitHub Actions**.

### Step 3 — Automatic Deployment

The deployment workflow will

1. Install project dependencies using `npm ci`.
2. Detect the repository base path.
3. Build the application.
4. Upload the production build.
5. Deploy the website to GitHub Pages.

Your website URL will follow this format.

```text
https://YOUR-USERNAME.github.io/pulsenest/
```

### Updating the Website

Commit and push your changes.

```bash
git add .
git commit -m "Update PulseNest features"
git push
```

GitHub Actions will automatically rebuild and redeploy the website when the configured deployment branch receives changes.

You can monitor deployment progress in the **Actions** tab.

---

## 🔐 Environment Variables

Environment variables are optional for the core application.

| Variable | Scope | Purpose |
|----------|-------|---------|
| `VITE_BASE_PATH` | Frontend build | Configure the deployment base path |
| `VITE_API_BASE_URL` | Frontend build | Connect to an optional backend |
| `PORT` | Server | Configure the Express server port |
| `GEMINI_API_KEY` | Server only | Enable Gemini-powered explanations |
| `OPENAI_API_KEY` | Server only | Enable OpenAI-powered explanations |

### Example Configuration

```env
VITE_BASE_PATH=/pulsenest/
VITE_API_BASE_URL=
PORT=3001
GEMINI_API_KEY=
OPENAI_API_KEY=
```

### Security

- Never commit `.env` files containing secrets.
- Never expose API keys through `VITE_` variables.
- Keep AI credentials on the backend.
- Use `.env.example` to document configuration.

### Static Hosting

The following features are designed to work on GitHub Pages.

- Digital Circuit Tree
- Health Dashboard
- Interactive Body Map
- Health Timeline
- Weekly Health Story
- Wellness Journal
- Symptom Journal
- Visit Brief
- Curated Health Explainer
- Research resource links
- Public research API searches, subject to API availability

### Optional AI Backend

The Express backend is located at

```text
server/index.js
```

It can provide AI-assisted explanations through

```text
/api/explain
```

When no backend is configured, PulseNest uses its curated glossary and deterministic summary features.

For production AI functionality, deploy the backend separately and configure `VITE_API_BASE_URL` before building the frontend.

---

## 📁 Project Structure

```text
PulseNest/
│
├── .github/
│   └── workflows/
│       └── deploy.yml
│
├── public/
│   ├── 404.html
│   └── favicon.svg
│
├── server/
│   └── index.js
│
├── src/
│   ├── components/
│   │   ├── Hero
│   │   ├── DigitalCircuitTree
│   │   ├── BodyMap3DCanvas
│   │   └── WeeklyStoryDashboardCard
│   │
│   ├── data/
│   │   ├── DemoData
│   │   ├── Glossary
│   │   └── BodyRegions
│   │
│   ├── pages/
│   │   ├── Dashboard
│   │   ├── BodyMap
│   │   ├── Timeline
│   │   ├── WeeklyStory
│   │   ├── Journals
│   │   ├── Explainer
│   │   ├── Research
│   │   ├── VisitBrief
│   │   └── Settings
│   │
│   ├── services/
│   │   ├── Research APIs
│   │   ├── Export Utilities
│   │   └── Weekly Story Calculations
│   │
│   ├── types/
│   │   └── health.ts
│   │
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.ts
└── README.md
```

---

## 🔒 Privacy and Responsible Healthcare Design

PulseNest follows privacy-conscious design principles.

- Synthetic data for demonstrations.
- Minimal collection of personal information.
- In-memory storage by default.
- Optional local storage with user consent.
- User-controlled exports.
- Data deletion controls.
- Transparent AI functionality.
- No automatic sharing of personal health records.

### Medical Disclaimer

PulseNest is an educational wellness application.

It does not diagnose medical conditions, interpret clinical tests, prescribe treatments, or replace qualified healthcare professionals.

---

## 🎯 Hackathon Demo Flow

Follow these steps to explore PulseNest.

1. Open the animated homepage.
2. Select **Explore Demo**.
3. Review the Health Dashboard.
4. Open the Interactive 3D Body Map.
5. Select a body region.
6. Record a fictional symptom.
7. View the new entry in the Health Timeline.
8. Explore the Weekly Health Story.
9. Search for biomedical research.
10. Generate and download a Visit Brief.

---

## 💡 Inspiration

Healthcare information can be difficult to understand. People often struggle to organize symptom histories, interpret wellness trends, and prepare for medical appointments.

PulseNest was created to make these tasks more accessible through interactive visualizations, structured journals, trusted educational resources, and clear summaries.

Our goal is to help users approach healthcare conversations with organized information and greater confidence.

---

## 🧠 How We Built It

PulseNest uses a modular architecture that connects health journals, interactive visualizations, research resources, and appointment summaries.

Our development approach focuses on three goals.

- **Understand** — Explain health information in accessible language.
- **Track** — Visualize recorded wellness and symptoms over time.
- **Prepare** — Generate structured summaries for healthcare appointments.

---

## 📘 What We Learned

Building PulseNest helped us explore

- Accessible healthcare interface design.
- Interactive data visualization.
- Three.js and 3D rendering.
- Biomedical research API integration.
- Privacy-conscious application architecture.
- Responsible AI integration.
- Responsive web development.

---

## 🧩 Challenges

### Health Data Visualization

Presenting different measurements required clear units, readable charts, and careful handling of missing records.

### Privacy

Health information can be sensitive. We designed the application around user-controlled storage, fictional demo data, and explicit exports.

### Interactive 3D Design

The Body Map required attention to model loading, region selection, performance, and mobile usability.

### Research Integration

Different research platforms provide different data formats and access requirements. We designed separate services to handle these resources.

### Responsible AI

AI-assisted explanations require reliable source material and transparent limitations. PulseNest focuses on educational information and appointment preparation.

---

## 🔮 Future Scope

- Multilingual health explanations.
- Clinician-reviewed educational content.
- User-approved wearable integrations.
- Voice navigation.
- Improved accessibility.
- Secure healthcare professional sharing.
- Expanded research discovery.
- Advanced wellness visualizations.
- Usability evaluation with representative users.

---



---

## ⭐ Support

If you find PulseNest useful, consider giving the repository a star.

---

<div align="center">

### 🫀 PulseNest

**Your health, clearly understood.**

Built for accessible health information, interactive wellness tracking, and responsible digital healthcare.

</div>
 
 
