# SnapStyle Studio

**Your Photo. Your Style. Your Story.**
A free, private photo and story designer. Everything runs in the browser: no accounts, no paid APIs, no watermark. Installable on phones as an app (PWA).

## Features
- Upload (picker or drag-and-drop): JPG, PNG, WEBP. Zoom, rotate, fill/fit (blurred background extension)
- Canvas presets: 9:16, 4:5, 1:1, 16:9, and custom size
- **100 working templates** across 20 categories (generated from style recipes in `src/data/templates.js`, easy to extend)
- **112 original starter quotes** in 16 categories: search, random, favorites, copy, apply to photo
- Multiple text layers: drag, edit, delete; font, weight, size, colour, opacity, letter spacing, rotation, outline, shadow; date and location stamps
- Adjustments: brightness, contrast, saturation, warmth, fade, vignette, grain, 7 filter presets, border, hold-to-compare before/after, undo/redo/reset
- Photo analysis and recommendations (brightness, contrast, subject side, dominant colour) with "Generate more suggestions"
- Export PNG/JPG/WEBP at HD, Full HD, 2K, 4K or custom width. Rendered at the real size, not an enlarged screenshot
- Favorites (localStorage) and saved designs (IndexedDB), with a "remove all saved data" button
- PWA: install button on Android/Chrome/Edge, "Add to Home Screen" hint on iPhone, offline cache

## Honest status
- Photo analysis uses simple pixel heuristics. **No ML model** (Transformers.js / MediaPipe) is included.
- Tailwind, Fabric.js and Lucide are **not** used; plain CSS and the Canvas API keep the app small.
- Not implemented: stickers, shape and film-frame elements, collage layouts, texture overlays, transparent export, favorite fonts and custom presets, 500+ quotes (112 now), hand-drawn template thumbnails (cards preview font and colour only).
- Brightness/contrast/saturation/presets need canvas filter support (Chrome, Edge, Firefox, recent Safari desktop). Older iOS Safari skips them and shows a notice.

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # outputs dist/
npm run preview
```

## Deploy free on GitHub Pages
1. Create a GitHub repository and push this project to the `main` branch.
2. Repository **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The included `.github/workflows/deploy.yml` builds and publishes on every push. Your app appears at `https://<user>.github.io/<repo>/`.

`vite.config.js` uses `base: './'`, so it works under any repository path. Vercel or Netlify also work: build command `npm run build`, output `dist`.

## Install on a phone
- Android (Chrome/Edge): open the site, tap **Install app** (or the browser menu → Install app). Needs HTTPS, which GitHub Pages provides.
- iPhone (Safari): Share → **Add to Home Screen**.

## Structure
```
src/components/Panels.jsx   side panels (design, quotes, text, adjust, export, saved, about)
src/editor/render.js        canvas renderer (preview + export)
src/editor/state.js         default state, text layers, template application
src/ai/analyze.js           photo analysis and recommendations
src/data/                   templates.js, quotes.js
src/hooks/                  useInstall (PWA), useLocal (localStorage)
src/utils/idb.js            IndexedDB for saved designs
public/                     manifest, service worker, icons
```

## Add content
- Templates: add a row to `CATS` (new category) or `VAR` (new layout) in `src/data/templates.js`.
- Quotes: add strings to the arrays in `src/data/quotes.js`.
