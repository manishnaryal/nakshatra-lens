# Credits, resources and references

### Astronomy and location data

| Resource | How the project uses it |
| --- | --- |
| [Astronomy Engine](https://github.com/cosinekitty/astronomy) by Donald Cross, MIT | Browser calculations for birth positions, lunar sign changes and daily positions outside 2026–27. |
| [Swiss Ephemeris](https://www.astro.com/swisseph/swephprg.htm) by Astrodienst | Precomputed 2026–27 positions, non-lunar transit events and monthly reference data. The bundled data uses the Moshier backend and Lahiri for sidereal positions. |
| [NASA Jet Propulsion Laboratory planetary elements](https://ssd.jpl.nasa.gov/planets/approx_pos.html) | Mean longitudes used in the estimated motion component of Shadbala. |
| [GeoNames geographical database](https://download.geonames.org/export/dump/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | City coordinates and time zones. The project selected and reformatted 1,606 locations for offline search. See [selection and attribution](../work/birth-places-source.json). |

## Longitude benchmark

The [accuracy script](../work/accuracy.py) compares the birth-position routine against Swiss Ephemeris 2.10.03 using Moshier and Lahiri. It samples noon UTC on the 15th of January, April, July and October in every year from 1900 through 2100. Each error is the shorter angular distance between two geocentric longitudes. One degree contains 3,600 arcseconds.

| Sample | Within 20″ | Largest difference |
| --- | ---: | ---: |
| Sun, Moon and Mercury through Pluto | 7,873 of 8,040 (97.92%) | 68.31″ |
| Moon | 642 of 804 | 68.31″ |
| Venus | 803 of 804 | 20.59″ |
| Neptune | 800 of 804 | 20.84″ |

Mean nodes are reported separately because their monthly reference data comes from Swiss Ephemeris. The test uses Astronomy Engine even for dates where the transit wheel uses precomputed daily data. It does not validate house cusps, retrograde stations, dasha boundaries, interpretive rules or time-zone records. A small difference can change a sign, nakshatra or divisional placement near a boundary.

To reproduce the comparison, first install the JavaScript dependencies as described in [Contributing](../CONTRIBUTING.md). In a Python virtual environment, run the following from the repository root.

```sh
python -m pip install -r work/requirements.txt
python -X utf8 work/accuracy.py
```

The normal browser build uses the checked-in data. To regenerate the two transit data files, run [build_ephemeris.py](../work/build_ephemeris.py) and [build_extended_transits.py](../work/build_extended_transits.py) in that environment. These commands overwrite the corresponding JSON files. Review changes before rebuilding.

## Jyotish and traditional practices

- P. V. R. Narasimha Rao, [Vedic Astrology: An Integrated Approach](https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf). Tables 6–7 cover sign rulers and friendships. See §7.2 and Table 16 for house and planet themes, §10.2 for drishti, §§16.2–16.3 for Vimshottari and [§§34.3–34.4](https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf#page=465) for practices and hymns.
- M. S. Mehta, *Ashtakvarga: Concept and Application*. The [catalogue record](https://books.google.com/books/about/Ashtakvarga_Concept_And_Application.html?id=sCq3MwAACAAJ) lists Alpha Publication, 1999, ISBN 9788179480953. The locator for the raw bindu contribution tables is page 10 of the consulted scan. Its pagination has not been matched to the print edition.
- Jatakaveda, [Shadbala — the six strengths](https://jatakaveda.com/library/study/shadbala/). Components, units and reference levels. Expand **Shadbala** in the app for the approximations used.
- [Lal Kitab, English reference hosted by AstroSage](https://www.astrosage.com/lalkitab/lalkitab.pdf). Selected natal placement practices are adapted for whole-sign houses. Matches link to the relevant PDF page.
- Sanskrit Documents, [Navagraha Stotra with meanings](https://sanskritdocuments.org/doc_z_misc_navagraha/navanew.html). Optional hymn verses associated with the nine grahas.

The project combines these references with its own wording, daily examples and remedy ranking. These readings describe traditional possibilities and do not guarantee outcomes.

## Third-party notices

- **Astronomy Engine** includes Donald Cross’s MIT notice in the bundled browser code. Preserve that notice when distributing copies. See the [upstream license](https://github.com/cosinekitty/astronomy/blob/master/LICENSE).
- **GeoNames** provides the underlying place data under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The local subset changes the selection and format. Preserve attribution, the license link and a description of changes.
- **Swiss Ephemeris** by Astrodienst supplied the calculations behind the precomputed tables. The optional Python generators use the AGPL licensing option. See [Astrodienst’s licensing information](https://www.astro.com/swisseph/swephinfo_e.htm). This project’s choice of AGPL v3 does not determine the copyright status of computed facts or change third-party terms.
`outputs/planetary-positions.html` is self-contained. Its interface, styles, motion plot and storage are the project’s own AGPL code. The only third-party code it bundles is Astronomy Engine, with its MIT notice. It loads nothing at runtime. Links to references open external sites only when you follow them.

### What travels with a release

| Component | Distribution and attribution |
| --- | --- |
| Project source and standalone HTML | AGPL-3.0-only. Keep the [license](../LICENSE), source link and notices. Distribute the matching source revision with the HTML or provide access to that revision alongside the download. |
| Astronomy Engine | The browser file from the locked npm package is embedded intact, including the copyright and MIT permission notice. The export check compares the full upstream file. |
| GeoNames | The source ZIP includes the selection description. The HTML credits GeoNames, links to CC BY 4.0 and identifies the selection and reformatting. |
| Swiss Ephemeris and [pysweph](https://pypi.org/project/pysweph/) | The [optional Python manifest](../work/requirements.txt) pins the generator and benchmark dependency. The ZIP and HTML contain computed data. They ship neither the Python package nor Swiss Ephemeris binaries. Regeneration uses the AGPL option described in the [upstream manual](https://www.astro.com/swisseph/swephprg.htm). |
| Interpretive references | The code implements numeric rules and short practice suggestions. The project links to reference works. It does not distribute book scans, PDF files, hymn translations or page images. The project license does not cover those works. Check permission separately before adding excerpts or illustrations. |
| Development dependencies | Playwright and playwright-core (Apache-2.0) and optional fsevents (MIT) are recorded in the npm lockfile. Their installations stay outside the release. |

For a specific revision, open its commit on GitHub and choose **Browse files** to get the corresponding sources. A moving branch link alone may describe a later build.

## Development tools

[Playwright](https://playwright.dev/) supports browser testing. The [package lock](../work/package-lock.json) records JavaScript dependency versions.

## Project files

- `outputs/planetary-positions.html`: ready-to-open browser application.
- `work/planetary-positions.template.html`: editable interface source.
- `work/build_visual.py`: builds the app and `work/planetary-positions.inline.html`, an untracked fragment for local previews. `--out DIR` builds into another folder instead.
- `work/check_export.py`: rebuilds into a temporary folder and fails unless the committed app matches it byte for byte, then checks that the page stays offline and that documentation links resolve.
- `work/*.js` and `work/*.cjs`: calculations and chart rendering, including the motion plot in `work/motion-chart.js`, and browser storage with the one-time import of older saved profiles in `work/state-store.js`.
- `work/ephemeris.json` and supporting data: transit data and offline birth-place lookup.
- `work/extended-transits.json` contains Swiss Ephemeris (Moshier, Lahiri and tropical) event times and additional monthly offsets. Events encode minutes from 1900-01-01 UTC and a sign plus event type. Lunar crossings use Astronomy Engine. Daily positions outside 2026–27 use Astronomy Engine with interpolated offsets, so small discrepancies can occur near stations and sign boundaries.
