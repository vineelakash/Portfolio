# Minimalist Developer Portfolio & 3D AI Office Template

A reusable, minimalist Developer Portfolio template built with **Vite + React + TypeScript + Tailwind CSS v4**, featuring a **Golden Ratio Color System (`HSV 46°, 74%, 83%` → `#D4AF37`)**, a **Three.js + GSAP ScrollTrigger 3D spatial environment**, a **2D animated dot-matrix portrait**, and an **interactive 3D isometric Virtual AI Office** (`Receptionist`, `Manager`, `Developer`, `Designer`).

## Quick Customization (Template Mode)

1. **Identity, AI Office & Interests**: Edit `src/data/portfolioData.ts`.
2. **2D Dot Portrait**: Replace `src/assets/vineel-portrait.jpg` with your own square portrait (never rendered directly as an `<img>` — automatically sampled into 2D circular dots and WebGL2 Bayer dither).
3. **Golden Ratio Palette**: Tune CSS variables in `src/index.css` (`--main`, `--accent`, `--bg`, `--surface`) and matching hex values in `src/components/three/SpatialEnvironment3D.tsx`.

## Scripts

```bash
npm install
npm run dev
npm run build
npm run lint
```
