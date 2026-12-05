# Nuts Away! Level Editor

A browser level editor for **Nuts Away** — draw pipes, place nuts, hidden nuts and locks, set the box queue, solve-check and playtest each level, then export the JSON the Unity loader reads (`Assets/Levels/NutsAwayLevels.json`).

**Live:** `https://<your-user>.github.io/nuts-away-editor/`

## Features
- Draw pipes with points (straight or smooth), freehand, or 15 ready-made shapes
- Bend, insert and delete points; rotate, flip, mirror-copy, scale, nudge, copy/paste pipes
- Place nuts anywhere along a pipe (`N` + click, drag to slide), colours 1–6, hidden nuts, locks
- Box queue editor with auto-build from the nuts
- Validation (colour counts, queue, locks, spacing) and a solver that proves each level is winnable
- Playtest with the real rules: 2 boxes × 3, 5 temporary slots, locks count every rescue
- Reference image underlay, and **Build level from image** (detects pipes, nuts and stoppers)
- Import / export JSON, undo / redo, autosave in the browser
- Press `?` in the editor for every shortcut

## Publish on GitHub Pages
1. Create a repository (e.g. `nuts-away-editor`) and push these files to `main`.
2. Repository **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, folder `/ (root)`, **Save**.
3. After about a minute the editor is live at `https://<your-user>.github.io/nuts-away-editor/`.

Everything runs in the browser — no server, no build step. Edits are saved in that browser's local storage, so **Export** (Copy or Download .json) to keep them and to move them into Unity.
