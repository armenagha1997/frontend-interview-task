# Test Assignment: Interactive Line Chart

## Goal

Build an interactive **Line Chart** to visualize A/B test statistics.

The project **must be published on GitHub Pages**.

---

## Data

Use data from `data.json`, which contains fields `date`, `visits`, and `conversions` for each variation.

You need to calculate:

```js
conversionRate = (conversions / visits) * 100;
```

---

## Design

The design mockup is provided in the file `mockup.sketch`.

You can open it using **[Lunacy](https://icons8.ru/lunacy)** — a free Sketch-compatible design tool available for all operating systems.

---

## Requirements

- Display a **conversion rate (conversionRate)** line chart for all variations, showing all values as **percentages**.
- On **hover**, show a **vertical line** and a **popup** with daily data.
- At least **one variation must always be selected**.
- When variations are toggled, both X and Y axes must **adapt automatically** to the visible data range.
- Display all values as **percentages**.
- Responsive layout for screens between **671 px** and **1300 px**.
- Controls:
  - **Variations selector** (choose which lines to display)
  - **Day / Week selector**

---

## Bonus Features

- Zoom / Reset zoom
- Line style selector (`Line`, `Smooth`, `Area`)
- Light / Dark theme toggle
- Export chart to PNG

---

## Tech Stack

- **React + TypeScript**
- Any charting library (e.g. **D3**, **VisX**, **Recharts**, etc.)
- Use **CSS Modules** for component styling.
- The project must:
  1. Be published on **GitHub Pages**
  2. Include a **README** with setup instructions and a short feature overview

---

## Deliverables

1. GitHub repository with full source code
2. Live demo on GitHub Pages
3. Clear README including:
  - Chosen visualization library
  - Implemented and bonus features
  - Local setup instructions

---

## Implementation Summary

### Visualization Library
- Built with **Recharts** on top of React + TypeScript for responsive charts, tooltips, and zooming behavior.

### Implemented Features
- Conversion-rate line chart that auto-adjusts axes based on visible variations.
- Variation selector enforcing at least one active line.
- Day/Week granularity toggle, line style selector (line, smooth, area), and light/dark theme toggle.
- Accessible tooltips, keyboard-friendly controls, and responsive layout spanning 671–1300 px.
- Bonus functionality: drag-to-pan, scroll-to-pan, zoom/reset, and PNG export with hidden UI chrome.

### Local Setup
1. Install dependencies: `npm install`
2. Start the dev server: `npm run dev`
3. Open the Vite URL shown in the terminal (default `http://localhost:5173`)

### Deploying to GitHub Pages
1. Install helper: `npm install --save-dev gh-pages`
2. Ensure `vite.config.ts` sets `base: '/frontend-interview-task/'` (replace with your repo name).
3. Add scripts to `package.json`:
   ```json
   "scripts": {
     "dev": "vite",
     "build": "tsc && vite build",
     "preview": "vite preview",
     "predeploy": "npm run build",
     "deploy": "gh-pages -d dist"
   }
   ```
4. Run `npm run deploy` to publish the `dist` folder to the `gh-pages` branch.
5. In GitHub → Settings → Pages, choose the `gh-pages` branch and root folder; the site will be available at `https://<username>.github.io/<repo>/`.

