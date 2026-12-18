"""Compare the app's Lahiri longitude routine with Swiss Ephemeris on synthetic dates."""
import json
import subprocess
from pathlib import Path
from statistics import median

import swisseph as swe

ROOT = Path(__file__).resolve().parent
swe.set_sid_mode(swe.SIDM_LAHIRI)
FLAGS = swe.FLG_MOSEPH | swe.FLG_SIDEREAL | swe.FLG_SPEED

# Exercise the actual functions used for birth positions, including the
# monthly interpolation used for the ayanamsa and mean lunar nodes.
sample = """
const fs = require('node:fs');
const Astronomy = require('astronomy-engine');
const data = require('./ephemeris.json'), names = data.bodies;
data.birthHelpers.monthly.push(...require('./extended-transits.json').monthly);
const mod = x => ((x % 360) + 360) % 360;
const delta = (a,b) => mod(b-a+180)-180;
const positions = [];
"""
source = (ROOT / 'planetary-positions.template.html').read_text(encoding='utf-8')
sample += source[source.index('  function helpers('):source.index('  function getBirth(')]
sample += """
for (let y = 1900; y <= 2100; y++) {
  for (const m of [1, 4, 7, 10]) {
    const time = Date.UTC(y, m-1, 15, 12);
    const offset = helpers(time).ayan;
    positions.push([y, m, names.map((_, i) => mod(birthLongitude(i, time) - offset))]);
  }
}
console.log(JSON.stringify({names, positions}));
"""
result = json.loads(subprocess.check_output(['node', '-e', sample], cwd=ROOT))
errors = {name: [] for name in result['names']}
for year, month, positions in result['positions']:
    jd = swe.utc_to_jd(year, month, 15, 12, 0, 0)[1]
    for index, (body, longitude) in enumerate(zip(result['names'], positions, strict=True)):
        values, flags, warning = swe.calc_ut(jd, min(index, swe.MEAN_NODE), FLAGS)
        if warning or flags & FLAGS != FLAGS:
            raise RuntimeError((body, year, month, warning, flags))
        reference = values[0] + (180 if index == 11 else 0)
        error = abs((longitude - reference + 180) % 360 - 180) * 3600
        errors[body].append(error)

def report(label, values):
    ordered = sorted(values)
    print(f"{label:10} {len(values):6} {median(values):8.2f} {ordered[(95*len(values)-1)//100]:8.2f} {max(values):8.2f} {sum(v <= 20 for v in values):8}")

print(f"Swiss Ephemeris {swe.version}, Moshier, Lahiri. Absolute differences in arcseconds.")
print("Body            N   Median      P95      Max    <=20s")
for name, values in errors.items():
    report(name, values)
planets = [v for name, values in errors.items() if name not in ('Rahu', 'Ketu') for v in values]
report("Sun-Pluto", planets)
within = sum(v <= 20 for v in planets)
print(f"Within 20 arcseconds, excluding nodes: {within}/{len(planets)} ({within/len(planets):.2%})")
