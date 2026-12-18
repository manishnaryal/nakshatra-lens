"""Build the self-contained app: work/planetary-positions.inline.html and outputs/planetary-positions.html."""
from pathlib import Path
import subprocess
import re
import sys

base = Path(__file__).parent
target = base / 'planetary-positions.inline.html'
published = base.parent / 'outputs/planetary-positions.html'
preview_config = base / 'preview.local.txt'
fragment = (base / 'planetary-positions.template.html').read_text(encoding='utf-8')
fragment = fragment.replace('/*__ASTRONOMY_ENGINE__*/', (base / 'node_modules/astronomy-engine/astronomy.browser.min.js').read_text(encoding='utf-8'))
subprocess.run([sys.executable,str(base/'pack-ephemeris.py')],check=True,capture_output=True)
fragment = fragment.replace('__EPHEMERIS_DATA__', (base / 'ephemeris-packed.json').read_text(encoding='utf-8'))
model=(base / 'motion-model.cjs').read_text(encoding='utf-8').replace('module.exports={planetaryMotionConfig};','')
initial=subprocess.check_output(['node','-e',"const fs=require('fs');const m=require('./motion-model.cjs');console.log(JSON.stringify(m.planetaryMotionConfig(JSON.parse(fs.readFileSync('ephemeris.json','utf8')),'sidereal',319,2)))"],cwd=base,text=True)
fragment = fragment.replace('/*__MOTION_MODEL__*/',model).replace('__MOTION_INITIAL__',initial.strip())
for placeholder, name in [('HOUSE_MODEL','house-model.cjs'),('BIRTH_TIME','birth-time.cjs'),('PLANET_STYLE','planet-style.cjs'),('HOUSE_WHEEL','house-wheel.js'),('VEDIC_MODEL','vedic-model.cjs'),('DECODE_EPHEMERIS','decode-ephemeris.js'),('HOUSE_INTERPRETATION','house-interpretation.cjs'),('TRADITIONAL_PRACTICES','traditional-practices.cjs'),('HOUSE_OVERVIEW','house-overview.js'),('DATE_TICKS','date-ticks.js'),('MOTION_CHART','motion-chart.js'),('TOOLTIPS','tooltip.js'),('CALENDAR','calendar.js'),('JYOTISH','jyotish.js')]:
    source=(base/name).read_text(encoding='utf-8')
    source=re.sub(r'^module\.exports=.*?;\s*$', '', source, flags=re.MULTILINE)
    fragment=fragment.replace('/*__'+placeholder+'__*/',source)
fragment=fragment.replace('__EXTENDED__',(base/'extended-transits.json').read_text(encoding='utf8'))
fragment=fragment.replace('__BIRTH_PLACES__',(base/'birth-places.json').read_text(encoding='utf-8'))
leftover=re.findall(r'/\*__[A-Z_]+__\*/|__[A-Z_]{4,}__',fragment)
assert not leftover, leftover
# The published page is the app itself: no wrapper, no network access.
# The policy below lets only the page's own inline code and styles run.
policy="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'"
document=f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="{policy}">
<meta name="referrer" content="no-referrer">
<title>Planetary Positions, Houses and Dashas</title>
</head>
<body>
{fragment.rstrip()}
</body>
</html>
"""
assert len(document.encode('utf-8')) < 1_000_000
def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(text.encode('utf-8'))
write(target, fragment)
write(published, document)
if preview_config.is_file():
    preview = Path(preview_config.read_text(encoding='utf-8').strip())
    if preview.parent.exists():
        write(preview, fragment)
print(f'{published}: {published.stat().st_size} bytes')
