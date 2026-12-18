# Credits, resources and references

### Astronomy and location data

| Resource | How the project uses it |
| --- | --- |
| [Astronomy Engine](https://github.com/cosinekitty/astronomy) by Donald Cross, MIT | Browser calculations for birth positions, lunar sign changes and daily positions outside 2026–27. |
| [Swiss Ephemeris](https://www.astro.com/swisseph/swephprg.htm) by Astrodienst | Precomputed 2026–27 positions, non-lunar transit events and monthly reference data. The bundled data uses the Moshier backend and Lahiri for sidereal positions. |
| [NASA Jet Propulsion Laboratory planetary elements](https://ssd.jpl.nasa.gov/planets/approx_pos.html) | Mean longitudes used in the estimated motion component of Shadbala. |
| [GeoNames geographical database](https://download.geonames.org/export/dump/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | City coordinates and time zones. The project selected and reformatted 1,606 locations for offline search. See [selection and attribution](../work/birth-places-source.json). |

### Jyotish and traditional practices

- P. V. R. Narasimha Rao, [Vedic Astrology: An Integrated Approach](https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf). Tables 6–7 cover sign rulers and friendships. See §7.2 and Table 16 for house and planet themes, §10.2 for drishti, §§16.2–16.3 for Vimshottari and [§§34.3–34.4](https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf#page=465) for practices and hymns.
- M. S. Mehta, [Ashtakvarga — Concept and Application, PDF p. 10](https://storage.yandexcloud.net/j108/library/lahxrclh/M.S._Mehta_-_Ashtakvarga_-_concept_%26_application.pdf#page=10). Contribution tables for raw bindu counts.
- Jatakaveda, [Shadbala — the six strengths](https://jatakaveda.com/library/study/shadbala/). Components, units and reference levels. Expand **Shadbala** in the app for the approximations used.
- [Lal Kitab, English reference hosted by AstroSage](https://www.astrosage.com/lalkitab/lalkitab.pdf). Selected natal placement practices are adapted for whole-sign houses. Matches link to the relevant PDF page.
- Sanskrit Documents, [Navagraha Stotra with meanings](https://sanskritdocuments.org/doc_z_misc_navagraha/navanew.html). Optional hymn verses associated with the nine grahas.

The project combines these references with its own wording, daily examples and remedy ranking. These readings describe traditional possibilities and do not guarantee outcomes.

## Third-party notices

- **Astronomy Engine** includes Donald Cross’s MIT notice in the bundled browser code. Preserve that notice when distributing copies. See the [upstream license](https://github.com/cosinekitty/astronomy/blob/master/LICENSE).
- **GeoNames** provides the underlying place data under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The local subset changes the selection and format. Preserve attribution, the license link and a description of changes.
- **Swiss Ephemeris** supplied the calculations behind the precomputed tables. See [Astrodienst’s licensing information](https://www.astro.com/swisseph/swephinfo_e.htm) before redistributing derived data or adding the library to a service.
- **Codex Visualize** provides the standalone wrapper and hosted chart code. Review the applicable distribution terms before repackaging these components. The bibliography credits interpretive sources and does not grant rights to republish linked texts.

## Development tools

The project uses the Codex Visualize renderer for the browser export and motion chart runtime. [Playwright](https://playwright.dev/) supports browser testing. The [package lock](../work/package-lock.json) records JavaScript dependency versions.

## Project files

- `outputs/planetary-positions.html`: ready-to-open browser application.
- `work/planetary-positions.template.html`: editable interface source.
- `work/planetary-positions.inline.html`: generated inline version.
- `work/*.js` and `work/*.cjs`: calculations and chart rendering.
- `work/ephemeris.json` and supporting data: transit data and offline birth-place lookup.
- `work/extended-transits.json` contains Swiss Ephemeris (Moshier, Lahiri and tropical) event times and additional monthly offsets. Events encode minutes from 1900-01-01 UTC and a sign plus event type. Lunar crossings use Astronomy Engine. Daily positions outside 2026–27 use Astronomy Engine with interpolated offsets, so small discrepancies can occur near stations and sign boundaries.
