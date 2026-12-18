# Nakshatra Lens

[![Checks](https://github.com/manishnaryal/nakshatra-lens/actions/workflows/checks.yml/badge.svg)](https://github.com/manishnaryal/nakshatra-lens/actions/workflows/checks.yml)
[![License: AGPL v3](https://img.shields.io/badge/license-AGPL--3.0--only-blue)](LICENSE)

**When does Mercury turn retrograde, and where will it be in your birth chart?** Follow a planet across the zodiac, jump to its next change of direction, and compare the sky on any day from 1900 to 2100 with the sky at birth.

[Open the app](#open-the-app) · [Screenshot walkthrough](docs/guide.md) · [Calculations and credits](docs/references.md) · [Contribute](CONTRIBUTING.md)

<p align="center">
  <img src="docs/transits.png" width="680" alt="Nakshatra Lens on 2 November 2026 with retrograde Mercury highlighted in Libra">
</p>

## Open the app

1. [Download the project ZIP](https://github.com/manishnaryal/nakshatra-lens/archive/refs/heads/main.zip) and extract it. If you already have the project, open its folder.
2. Double-click `outputs/planetary-positions.html` to launch it in your browser. No local server, Codex installation or build is required. The motion plot depends on a specific URL at `persistent.oaistatic.com`. If the URL changes or the CDN is unavailable, the plot will stop loading. The zodiac wheel and date controls still work.
3. In **Transits**, choose **Mercury** and set the date to **2 November 2026**. Find the red ℞ on the wheel. Select **Next direct start** below the chart to see when the planet resumes forward motion.

![Calendar with month and week markers and daily navigation](docs/calendar.png)

Use the slider to explore a year, choose a week or step through individual days. The daily chart shows **12:00 UTC**. **Next changes** gives event times in UTC.

## What can I learn from a chart?

Astrology interprets the positions of the Sun, Moon and planets as symbols of human experience. In Vedic astrology, a *nakshatra* is one of 27 divisions of the zodiac. The Moon’s position within its birth nakshatra sets the starting point of the Vimshottari timeline.

| Question | Where to look |
| --- | --- |
| How does a planet move over time? | Compare **Western / tropical** and **Vedic / sidereal · Lahiri**. Green indicates direct motion. Red and ℞ indicate retrograde motion. |
| Where was that planet when I was born? | [Create or load a profile](docs/guide.md#create-or-load-a-birth-profile), return to **Transits** and turn on **Birth overlay**. A diamond marks its natal position. |
| Which planets are associated with my career or creativity? | Choose the Vedic system and whole-sign houses. Open **House influences** and compare H10 (career) with H5 (creativity and education). |
| How do today’s transits relate to a longer period? | Expand **Dasha and transit links** to see the current major and minor period lords, their positions and their aspects. |

Try turning a reading into a question. If a communication theme comes up, ask “What have I left unclear?” and revisit one conversation. The [guide to everyday reflection](docs/guide.md#how-can-you-use-astrology-in-everyday-life) has more examples.

<details>
<summary>See an example of a Vedic house reading</summary>

![Active periods, current occupants, incoming aspects and interpretations for the first house](docs/house-readings.png)

In this fictional chart, no planet occupies H1. Four planets cast aspects on it. Expand **Planet effects** to inspect each one or **Life interpretation** to read them together.

</details>

## Privacy and accuracy

**How close are the positions to Swiss Ephemeris?** In a [reproducible comparison](docs/references.md#longitude-benchmark) of 8,040 Lahiri sidereal longitudes on 804 dates, **97.92% were within 20 arcseconds**. The largest difference was 68.31″ for the Moon. This measures sampled planetary positions. It does not establish a maximum error for every date, house cusp, event time or prediction.

- **Birth details are optional.** The standalone app stores profiles and preferences in your browser. Anyone using that browser profile may be able to see them. Clearing browser data can remove them. [Profile help](docs/guide.md#privacy-and-troubleshooting)
- **Birth time matters.** Without a time, the app estimates positions at noon UTC. Houses and divisional charts need an accurate time and location.
- **Check older profiles.** Earlier versions could assume UTC when a manual offset was missing. Confirm the historical offset, including daylight saving. Enter `0` only for an actual UTC offset of zero.
- **Calculations and interpretations have different limits.** Astronomical positions can be checked against observations. Research has not established astrology as a reliable predictor of life events. [Evidence and examples](docs/guide.md#where-does-science-come-in)
- **Not professional advice.** Readings, dosha checks and remedies are for learning and reflection. They are not medical, financial, legal or relationship advice. Consult a qualified professional for decisions in those areas.
- **Methods vary by tradition.** Shadbala is an estimate. Yoga, dosha and Lal Kitab coverage is selective. [Methods, sources and credits](docs/references.md)

## Development

Clone the repository to work on the source. To use the app, the downloaded HTML file is enough.

```sh
git clone https://github.com/manishnaryal/nakshatra-lens.git
cd nakshatra-lens
npm ci --prefix work
npm test --prefix work
python -X utf8 work/build_visual.py
```

Run `python -X utf8 work/check_export.py --refresh` after building to update the existing standalone HTML. This path requires no Codex plugin. See [contributing](CONTRIBUTING.md) for prerequisites and portable browser checks, and [release checks](RELEASE.md) for the privacy audit. Please use fictional examples in [bug reports and feature requests](https://github.com/manishnaryal/nakshatra-lens/issues/new/choose). Follow [SECURITY.md](SECURITY.md) for sensitive reports.

## License and attribution

The original Nakshatra Lens source code is licensed under the [GNU Affero General Public License, version 3 only](LICENSE) (SPDX `AGPL-3.0-only`) and provided without warranty.

**The standalone file `outputs/planetary-positions.html` as a whole is excluded from this AGPL grant.** It contains OpenAI’s Codex Visualize wrapper and loads a third-party chart module. This project does not grant redistribution rights for those components. The original application code embedded in the file remains AGPL-licensed. See [third-party notices](docs/references.md#third-party-notices).
