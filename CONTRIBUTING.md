# Contributing to Nakshatra Lens

[Start with the walkthrough](docs/guide.md). If a reading looks wrong, identify the first place the result differs from what you expected. A time-zone error can change the ascendant and every house that follows.

## Report a problem

Use [the issue forms](https://github.com/manishnaryal/nakshatra-lens/issues/new/choose). Include a fictional example, browser, zodiac, house system and the expected and observed results. For calculation changes, cite the method and state its assumptions. For sensitive problems, follow [the security policy](SECURITY.md).

## Set up a working copy

Use Node.js 22 or 24 with npm and Python 3.10 or newer. CI uses Node.js 24 and Python 3.12. Run these commands from the repository root. Use `python3` if that is your Python command.

```sh
npm ci --prefix work
npm test --prefix work
python -X utf8 work/build_visual.py
python -X utf8 work/check_export.py
```

The build packs the ephemeris and embeds the modules in a generated fragment. An optional untracked `work/preview.local.txt` can point to a local preview file that the build updates. See the [source map and data credits](docs/references.md#project-files).

## Change the app

1. Edit the interface in `work/planetary-positions.template.html` or the relevant JavaScript module. Add a regression test for changed calculations.
2. Run the build again. Refresh the tracked browser copy using the existing wrapper, then verify the result.

```sh
python -X utf8 work/build_visual.py
python -X utf8 work/check_export.py --refresh
python -X utf8 work/check_export.py
npm test --prefix work
```

The refresh command expects the existing HTML wrapper. To replace the wrapper itself, maintainers with the Codex Visualize plugin can run `python -X utf8 work/export_visual.py` after the build. Review any changes to storage compatibility, theme handling and wrapper boundaries.

## Run the browser check

Install Chromium once with the locked Playwright version, then run the smoke test.

```sh
cd work
npx playwright install chromium
npm run test:browser
```

Alternatively, set `CHROME_PATH` to the installed Chrome executable. The smoke test opens a fresh browser without external requests. It checks the wheel, leap-day navigation, house rows, divisional tables and a mobile theme interaction. For chart changes, also open the HTML online and verify the motion plot.

## Submit a pull request

- Keep each change focused. Explain any change to defaults, school-specific rules or data sources.
- Use fictional examples. Review screenshots for profile names, saved data and local paths.
- The repository uses an allowlist. Add the exact path of a necessary new file to `.gitignore` and review `git diff --cached --stat`. Avoid broad exceptions.
- Include the refreshed export when app sources change. Report the checks you ran and any limitations.
- Follow the [code of conduct](CODE_OF_CONDUCT.md).
