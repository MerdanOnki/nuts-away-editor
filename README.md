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

Everything runs in the browser — no server, no build step. Browser drafts stay in local storage. Use **Online Sync** to publish them to the game without copying files.

## Online level sync

1. Open **Online Sync** in the editor.
2. Enter a GitHub fine-grained personal access token restricted to `MerdanOnki/nuts-away-editor`, with **Contents: Read and write**. The token is held only in page memory; closing/reloading the page clears it. Never put a token in Unity or commit it to this repository.
3. Choose **Publish to Game**. All levels are validated and exported to `NutsAwayLevels.json` on `main`. Enable **Auto publish** to publish valid edits after 2.5 seconds of inactivity while this page is open.
4. Use **Load Published** on another computer/browser to load the online pack. This replaces the browser draft and supports Undo. Conflicting publications are rejected instead of silently overwriting a newer publication.

Unity downloads this public endpoint:

`https://raw.githubusercontent.com/MerdanOnki/nuts-away-editor/main/NutsAwayLevels.json`

The Unity loader checks at scene startup (4-second timeout) and every 30 seconds. New data takes effect on the next scene/level load; an in-progress board is never replaced. The last valid download is cached in `Application.persistentDataPath`; offline or invalid responses fall back to that cache, then to the bundled TextAsset. GitHub's raw-file cache can delay a newly published version briefly. The loader's existing **Max Levels** setting still limits how many authored levels are playable (set it to 0 for all).

The initial published JSON matches the Unity scene's current `NutsAwayLevels-3.json`. Publishing from a browser replaces it with that browser's draft, so use **Load Published** or Import before publishing if your browser contains an older draft.

Run publisher checks with `node test-sync.cjs`.
