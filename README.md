# Astrology

Open `outputs/planetary-positions.html` in a browser to use the planetary chart, house influences, saved birth profiles, and Night reading switch.

## Project files

- `outputs/planetary-positions.html`: ready-to-open browser application.
- `work/planetary-positions.template.html`: editable interface source.
- `work/planetary-positions.inline.html`: generated inline version.
- `work/*.js` and `work/*.cjs`: calculations and chart rendering.
- `work/ephemeris.json` and supporting data: transit data and offline birth-place lookup.

## Rebuild

From this folder, with Python, Node.js, and the Codex Visualize plugin installed:

```powershell
npm ci --prefix work
python -X utf8 work/build_visual.py
python -X utf8 work/export_visual.py
```

An optional, untracked `work/preview.local.txt` can specify an absolute path for a local preview. The browser export discovers the installed Visualize renderer.

Saved birth profiles and the reading preference stay in the browser used to save them. Git tracks the app and its build inputs through an allowlist in `.gitignore`. Keep personal profiles, exports, screenshots and test data outside this list.

The chart runtime loads from the pinned Visualize CDN, so first use needs an internet connection. Astrological interpretations describe traditional themes and possibilities, not guaranteed outcomes.
