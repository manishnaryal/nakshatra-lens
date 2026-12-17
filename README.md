# Astrology

Open `outputs/planetary-positions.html` in a browser to use the planetary chart, house influences, saved birth profiles, and Night reading switch.

## Vedic readings

Choose Vedic / sidereal and Whole sign, then load a profile or enter a birth date, time, time zone and location in Birth chart. Expand the sections above the house table for calculation details. Transits adds active Vimshottari periods from birth to age 120. The calendar covers 1900–2100 and accepts birth dates through today.

The natal Shadbala breakdown is an estimate. The app lists its conventions and exclusions. Ashtakavarga shows raw bindus before reductions. D9 and D10 use the exact entered birth time. Yoga and dosha checks cover selected placements without cancellation rules. Lal Kitab covers 27 optional placements, separate from the app's ranking of Vedic practices. Interpretations and ranking are editorial choices.

## Project files

- `outputs/planetary-positions.html`: ready-to-open browser application.
- `work/planetary-positions.template.html`: editable interface source.
- `work/planetary-positions.inline.html`: generated inline version.
- `work/*.js` and `work/*.cjs`: calculations and chart rendering.
- `work/ephemeris.json` and supporting data: transit data and offline birth-place lookup.
- `work/extended-transits.json` contains Swiss Ephemeris (Moshier, Lahiri and tropical) event times and additional monthly offsets. Events encode minutes from 1900-01-01 UTC and a sign plus event type. Lunar crossings use Astronomy Engine. Daily positions outside 2026–27 use Astronomy Engine with interpolated offsets, so small discrepancies can occur near stations and sign boundaries.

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
