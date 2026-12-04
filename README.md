# SnapStyle Studio

**Your Photo. Your Style. Your Story.**
Free photo-story designer. Add photos, pick a template, add a caption, download. Everything runs in your browser: no account, no paid APIs, no watermark. Installable on phones (PWA).

## How it works (4 steps)
1. **Add photos** (several for collages). The whole gallery now previews with your photos.
2. **Pick a template** from **170 designs** (17 layouts × 10 looks): polaroid, film strip, photo booth, collages, scrapbook with tape, arch, circle, aesthetic, dark, pastel, vintage, romantic.
3. **Edit**: tap a frame to swap or zoom its photo, drag to reposition, change caption / font / colour, pick a filter or size (Story 9:16, Post 4:5, Square).
4. **Save**: PNG or JPG at 1080, 1440 or 2160 px wide (rendered at real size), or Share.

Also: favorite templates (★), 112 starter quotes, offline cache, install button.

## Not included
Undo/redo, multiple caption layers, stickers, saved projects, ML photo analysis, transparent export. (Earlier versions had some of these; they were removed to keep the app simple.)

## Run locally
```bash
npm install
npm run dev
npm run build
```

## Deploy free on GitHub Pages
1. Push to a GitHub repo (`main` branch).
2. Settings → Pages → Source: **GitHub Actions**.
3. `.github/workflows/deploy.yml` builds and publishes on every push. `vite.config.js` uses `base: './'`, so any repo path works.

## Install on a phone
Android Chrome/Edge: **Install app** button. iPhone Safari: Share → Add to Home Screen.

## Add more templates
- New look: add an object to `src/data/styles.js`.
- New layout: add to `src/data/layouts.js` (a function returning photo frames).
Every look × layout combination becomes a template automatically.
