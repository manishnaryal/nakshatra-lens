# Nakshatra Lens

Explore a birth chart, follow a planet through retrograde motion and see how a day’s transits fit into longer Vedic periods.

[Open the app](#open-the-app) · [Load a birth profile](#create-or-load-a-birth-profile) · [Explore Vedic readings](#vedic-readings) · [Credits and references](#credits-resources-and-references)

## What is astrology?

**Two people can look at the same sky and ask different questions.** An astronomer might ask, “When will Mercury appear to change direction?” An astrologer might ask, “What would be worth revisiting in my life right now?”

Astrology is a tradition of interpreting the positions of the Sun, Moon and planets as symbols of human experiences. A **birth chart** maps the sky for a particular time and place. Astrologers divide that chart into twelve **houses**, each associated with a part of life, such as home, relationships or work. **Transits** show how the planets move through that chart over time.

**Why Nakshatra Lens?** In Vedic astrology, a *nakshatra* is one of 27 divisions of the zodiac. The Moon’s position within its nakshatra at birth determines where your Vimshottari dasha timeline begins. Nakshatra Lens lets you follow that connection from the birth chart to the periods active on a date you choose.

In Vedic astrology, also called *Jyotish*, you can look at a house from several angles. Which planets occupy it? Which cast an aspect, or *drishti*, from elsewhere in the chart? Which planet is associated with the current period of life, or *dasha*? This app lets you examine those questions together.

## Where does science come in?

The chart starts with **astronomy**. We can calculate where Mercury will appear against the stars and check that calculation against observations. As Earth and Mercury orbit the Sun at different speeds, Mercury can appear to move backward in our sky. That apparent reversal is called *retrograde motion*.

Astrology adds a symbolic interpretation. The idea that Mercury retrograde predicts communication trouble is a traditional belief. To test it, we would need to define what counts as a communication problem in advance, compare equally long periods of direct and retrograde motion, and count the misses as well as the hits.

**Astrology has not been established as a reliable scientific method for predicting personality or life events.** For example, [a large study of birth dates and personality](https://doi.org/10.1016/j.paid.2005.11.017) found no relevant association, and [a Swedish study of marriage and divorce](https://link.springer.com/article/10.1186/s41118-020-00103-5) found no consistent support for zodiac compatibility predictions. [The Planetary Society explains the distinction between astronomy and astrology](https://www.planetary.org/articles/what-is-the-difference-between-astronomy-and-astrology).

## How can you use astrology in everyday life?

Start with a question you care about. Read the traditional theme, then choose a small action whose value you can judge for yourself.

| Area of life | Question to ask | Something to try |
| --- | --- | --- |
| Communication · H3 | What have I left unclear? | Reread an important message and make the request explicit. |
| Home · H4 | Which recurring task causes friction at home? | Agree on who will handle it this week. |
| Creativity and learning · H5 | What did I enjoy before I started judging the result? | Give an unfinished project 20 minutes of uninterrupted attention. |
| Relationships · H7 | What am I assuming the other person wants? | Ask them directly and listen before proposing a solution. |
| Career · H10 | Which responsibility needs a clearer definition of success? | Agree on one observable outcome with a colleague. |

**Try a one-week journal.** Before reading the chart, write down what is on your mind. Afterward, record one idea you want to try. At the end of the week, note what helped, what didn’t fit and what surprised you. Let your experience guide the next decision.

## Open the app

If you already have the project folder, skip straight to the HTML file below. For a fresh copy, open [manishnaryal/nakshatra-lens](https://github.com/manishnaryal/nakshatra-lens), choose **Code → Download ZIP** and extract the archive. If you use Git, you can clone the repository instead.

```powershell
git clone https://github.com/manishnaryal/nakshatra-lens.git
Set-Location nakshatra-lens
```

Double-click [outputs/planetary-positions.html](outputs/planetary-positions.html) in File Explorer to open it in a browser. On Windows, you can also run this command in PowerShell from the project folder.

```powershell
Start-Process .\outputs\planetary-positions.html
```

The ready-made app runs without Codex, Python, Node.js or a local server. The motion plot loads a chart library from the internet. Turn on **Night reading** for a dark background.

### 1. Find Mercury on the wheel

Choose **Transits**, **Vedic / sidereal · Lahiri** and **Mercury**. Set **Transit date** to **2 November 2026** to reproduce this example. Find Mercury on the right near Libra. The red ℞ tells you Mercury appears to be moving backward. The lavender background describes its relationship to the ruler of Libra.

![Transit chart for 2 November 2026 with retrograde Mercury highlighted in Libra](docs/transits.png)

### 2. Move through time

Below the wheel, choose a year and click a month or a week marker. Use **Previous day** and **Next day** for smaller steps. To find the end of this retrograde period, scroll to the motion plot and choose **Next direct start**. Return to 2 November for the next steps.

![Year selector, month and week markers, and daily navigation below the chart](docs/calendar.png)

### 3. Add a birth chart

Click **Edit birth details**. Enter a birth date and local time, then select a city from the suggestions. Check the time zone before clicking **Done**. Choose **Save profile** first if you want to reuse the details. This walkthrough uses a fictional example in London at noon on 1 January 2000.

![Birth details form with the London example, automatically filled coordinates and city time zone](docs/birth-details.png)

### 4. Read one house from left to right

Return to **Transits** with **Whole sign · Vedic drishti** selected. Find **House influences** beside or below the wheel and expand **Dasha and transit links**. In this example, H1 has no planets in it, yet the Sun, Mercury, Venus and Jupiter all appear under **Incoming drishti**. That’s why an empty house can still have a reading.

Open **Planet effects** for each planet’s theme and **Life interpretation** for the combined reading. The final column shows an optional traditional practice followed by a practical suggestion.

![House influences showing the active Saturn and Sun periods and four incoming aspects on the first house](docs/house-readings.png)

## Explore transits

You can start without entering any personal details.

1. Open **Transits** and choose **Vedic / sidereal · Lahiri** or **Western / tropical**.
2. Choose **Mercury** under **Selected planet**. The wheel shows all planets and highlights Mercury. Choose **None** to hide the planet markers.
3. Set **Transit date** or use the slider below the wheel. Choose a **Year**, click a month or week mark, or step one day at a time. **Today** returns to the current date. The range is 1 January 1900 through 31 December 2100.
4. Click **Next retrograde start** and then **Next direct start** to explore a retrograde period. The motion line falls during retrograde motion and rises during direct motion. Day zero is the selected transit date.

The wheel shows a daily snapshot at **12:00 UTC**. **Next changes** lists event times in UTC. **View after** jumps to the first noon snapshot following an event, which may be the next calendar day.

| Wheel marker | Meaning |
| --- | --- |
| Green dot | Direct motion |
| Red dot and ℞ | Retrograde motion |
| Lavender background | Friendly or own sign in the sidereal zodiac |
| Yellow background | Enemy sign in the sidereal zodiac |
| Diamond | Selected planet's position at birth when **Birth overlay** is on |

## Create or load a birth profile

1. Click **Edit birth details**, or open **Birth chart** and expand **Birth details**.
2. Enter **Date of birth** and **Local birth time** as recorded at the birthplace. Birth dates run from 1 January 1900 through today. If the time is unknown, leave it blank for a noon UTC estimate. Houses and profile saving require a time.
3. Type at least two letters of the birthplace and select a city from the suggestions. Check the coordinates and **Birth time zone**. City coordinates refer to the city centre and can be edited.
4. If the city is missing, enter the place name, latitude, longitude and UTC offset in effect at birth, including daylight saving. Use negative values for south and west. For example, UTC+05:30 is `5.5` hours.
5. Click **Save profile** and wait for **Saved**. Click **Done** to close the editor.

To **load a profile**, open **Saved birth profile** at the top of either tab and select the entry labelled by birth date, local time and place. Return to **Transits**, choose a planet and enable **Birth overlay** to compare it with its natal position.

To **remove a profile**, load it, open **Edit birth details** and click **Remove saved profile**. The current details remain in the editor. Saving changed details can create another entry. The app stores up to 40 profiles, subject to its storage limit.

### Privacy and troubleshooting

The standalone app saves profiles and reading preferences in local browser storage. Anyone using the same browser profile may be able to see them. Clearing browser data can erase saved profiles.

- **No saved profiles** — open the same HTML file in the same browser and browser profile used when saving. Check that you are outside private browsing and that local storage is available.
- **Missing houses or readings** — check the exact birth time, coordinates and time zone, then select the Vedic and whole-sign options below.
- **Motion plot missing** — check the internet connection and reload the page. Select a planet if **None** is active.

Git uses an allowlist in `.gitignore`. The four walkthrough images use a fictional example. Keep personal profiles, exports, private screenshots and test data outside the allowlist. A Git clone does not restore saved profiles.

## Vedic readings

Choose **Vedic / sidereal · Lahiri** and **Whole sign · Vedic drishti** with a complete birth profile. Use **Birth chart** for natal placements and **Transits** for planets moving through those fixed natal houses.

- **House influences** — click a house number to highlight it on the wheel. Read across the row for occupants, incoming planetary aspects (drishti), their individual effects, combined themes, daily possibilities and optional practices. Rahu and Ketu appear as occupants. Their aspects are omitted because traditions differ.
- **Dasha and transit links** — see where the active major and subperiod lords connect to the selected day's chart. Expand **Vimshottari dashas** farther down to explore periods from birth to age 120.
- **Planetary factors** — expand the sections above the table for dignity, combustion, nakshatras, functional roles, Shadbala and Ashtakavarga. D9 and D10 show natal divisions used for commitment and professional themes.
- **Remedy selection** — review why the app prioritised a practice. The house table separates traditional practices from everyday suggestions. Open **Sources and optional hymns** for the relevant references.

The natal Shadbala breakdown is an estimate. The app lists its conventions and exclusions. Ashtakavarga shows raw bindus before reductions. D9 and D10 use the exact entered birth time. Yoga and dosha checks cover selected placements without cancellation rules. Lal Kitab covers 27 optional placements, separate from the app's ranking of Vedic practices. Interpretations and ranking are editorial choices.

## Credits, resources and references

### Astronomy and location data

| Resource | How the project uses it |
| --- | --- |
| [Astronomy Engine](https://github.com/cosinekitty/astronomy) by Donald Cross, MIT | Browser calculations for birth positions, lunar sign changes and daily positions outside 2026–27. |
| [Swiss Ephemeris](https://www.astro.com/swisseph/swephprg.htm) by Astrodienst | Precomputed 2026–27 positions, non-lunar transit events and monthly reference data. The bundled data uses the Moshier backend and Lahiri for sidereal positions. |
| [NASA Jet Propulsion Laboratory planetary elements](https://ssd.jpl.nasa.gov/planets/approx_pos.html) | Mean longitudes used in the estimated motion component of Shadbala. |
| [GeoNames geographical database](https://download.geonames.org/export/dump/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | City coordinates and time zones. The project selected and reformatted 1,606 locations for offline search. See [selection and attribution](work/birth-places-source.json). |

### Jyotish and traditional practices

- P. V. R. Narasimha Rao, [Vedic Astrology: An Integrated Approach](https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf). Tables 6–7 cover sign rulers and friendships. See §7.2 and Table 16 for house and planet themes, §10.2 for drishti, §§16.2–16.3 for Vimshottari and [§§34.3–34.4](https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf#page=465) for practices and hymns.
- M. S. Mehta, [Ashtakvarga — Concept and Application, PDF p. 10](https://storage.yandexcloud.net/j108/library/lahxrclh/M.S._Mehta_-_Ashtakvarga_-_concept_%26_application.pdf#page=10). Contribution tables for raw bindu counts.
- Jatakaveda, [Shadbala — the six strengths](https://jatakaveda.com/library/study/shadbala/). Components, units and reference levels. Expand **Shadbala** in the app for the approximations used.
- [Lal Kitab, English reference hosted by AstroSage](https://www.astrosage.com/lalkitab/lalkitab.pdf). Selected natal placement practices are adapted for whole-sign houses. Matches link to the relevant PDF page.
- Sanskrit Documents, [Navagraha Stotra with meanings](https://sanskritdocuments.org/doc_z_misc_navagraha/navanew.html). Optional hymn verses associated with the nine grahas.

The project combines these references with its own wording, daily examples and remedy ranking. These readings describe traditional possibilities and do not guarantee outcomes.

### Development tools

The project uses the Codex Visualize renderer for the browser export and motion chart runtime. [Playwright](https://playwright.dev/) supports browser testing. The [package lock](work/package-lock.json) records JavaScript dependency versions.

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
