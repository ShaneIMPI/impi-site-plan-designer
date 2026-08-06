# IMPI Site Plan Designer — Phase 1

A tool for redrawing client-supplied event floor plans into professional, submission-ready
site plans with fire safety symbols, scaled dimensions, and a standard legend — for
municipal, fire department, and JOC approval.

Fully offline/local-first — no backend, no subscription cost. All projects are saved in
your browser's local storage on the device you're using.

---

## How to deploy this (same process as your other IMPI tools)

1. **Create a new GitHub repository** called `impi-site-plan-designer` (must be **public** —
   GitHub Pages needs a public repo on the free plan). If you name it something else, update
   the `base` value in `vite.config.js` to match before deploying.

2. **Upload all these files** into that repo. Easiest way:
   - Go to your new repo on github.com
   - Press `.` on your keyboard (or go to `github.dev/YourUsername/impi-site-plan-designer`)
   - This opens the VS Code-style web editor — drag and drop this entire folder's contents in
   - Commit directly to `main`

3. **Enable GitHub Pages:**
   - Repo → Settings → Pages
   - Under "Build and deployment", set **Source** to **GitHub Actions**
   - The included workflow (`.github/workflows/deploy.yml`) will build and deploy automatically

4. **Wait ~1-2 minutes**, then your tool will be live at:
   `https://YourUsername.github.io/impi-site-plan-designer/`

Every time you (or I, via Claude Code) push a change to `main`, it redeploys automatically —
same as your Response Hub and Induction Portal.

---

## How to use it

1. **Upload Plan** — upload the client's floor plan photo, PDF-exported image, or Google
   Earth screenshot as your background.
2. **Set Scale** — click "Set Scale", then click two points on the image (e.g. both ends of
   a wall you know the real length of), and enter that real-world distance in metres. This
   calibrates everything you draw afterwards to true scale.
3. **Draw Areas** — click "Draw Labeled Area", drag a rectangle on the canvas, and name it
   (e.g. "VIP Area"). It's automatically added to the legend with its calculated size.
4. **Place Symbols** — click a symbol (fire extinguisher, hydrant, marquee tent, etc.) then
   click on the canvas to place it. Drag to reposition, use the corner handles to resize/rotate.
   Overlapping symbols (e.g. a marquee drawn inside a VIP area) is fine — both get their own
   legend row.
5. **Fill in Event Details** — event name, date, times, venue, expected attendance (right sidebar).
6. **Upload Event Logo** — top-right of sidebar.
7. **Select Editor** — pick your name from the dropdown (Section 5 in the toolbar) so it's
   attributed correctly in the footer.
8. **Save Project** — stores it locally in your browser so you can come back to it later.
9. **Export** — pick A4 / A3 / A1, then Export PDF or Export PNG. Both are rendered at
   300 DPI print resolution.

### One-time setup
- Upload the IMPI logo once (top-right of the header bar) — it'll be used in the footer of
  every plan you export in that browser session. You'll need to re-upload it if you clear
  your browser data, since nothing is stored on a server.
- Open `src/App.jsx` and update the `EDITOR_OPTIONS` list near the top with your colleague's
  real name and email (currently a placeholder). I can also do this for you — just send the details.

### Important notes on local-first storage
- Saved projects live in **this browser, on this device**. If you and your colleague both
  use the tool, you'll each build up your own local project list — there's no automatic
  syncing between you. To share a plan, export it as PDF/PNG and send it as usual.
- Clearing your browser's site data/cache will remove saved projects. Exported PDFs/PNGs are
  unaffected since they're downloaded as normal files.

---

## What's next (Phase 2 ideas, not built yet)
- Expanded symbol library (barriers, signage, additional structure types)
- Direct PDF import as background (not just image)
- Shared/synced projects if a login system is added later
- Version history per project
