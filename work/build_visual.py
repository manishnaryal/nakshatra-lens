from pathlib import Path
import subprocess
import re
import sys

base = Path(__file__).parent
target = base / 'planetary-positions.inline.html'
preview_config = base / 'preview.local.txt'
fragment = (base / 'planetary-positions.template.html').read_text(encoding='utf-8')
fragment = fragment.replace('/*__ASTRONOMY_ENGINE__*/', (base / 'node_modules/astronomy-engine/astronomy.browser.min.js').read_text(encoding='utf-8'))
subprocess.run([sys.executable,str(base/'pack-ephemeris.py')],check=True,capture_output=True)
fragment = fragment.replace('__EPHEMERIS_DATA__', (base / 'ephemeris-packed.json').read_text(encoding='utf-8'))
model=(base / 'motion-model.cjs').read_text(encoding='utf-8').replace('module.exports={planetaryMotionConfig};','')
initial=subprocess.check_output(['node','-e',"const fs=require('fs');const m=require('./motion-model.cjs');console.log(JSON.stringify(m.planetaryMotionConfig(JSON.parse(fs.readFileSync('ephemeris.json','utf8')),'sidereal',319,2)))"],cwd=base,text=True)
fragment = fragment.replace('/*__MOTION_MODEL__*/',model).replace('__MOTION_INITIAL__',initial.strip())
for placeholder, name in [('HOUSE_MODEL','house-model.cjs'),('BIRTH_TIME','birth-time.cjs'),('PLANET_STYLE','planet-style.cjs'),('HOUSE_WHEEL','house-wheel.js'),('VEDIC_MODEL','vedic-model.cjs'),('DECODE_EPHEMERIS','decode-ephemeris.js'),('HOUSE_INTERPRETATION','house-interpretation.cjs'),('TRADITIONAL_PRACTICES','traditional-practices.cjs'),('HOUSE_OVERVIEW','house-overview.js'),('DATE_TICKS','date-ticks.js'),('CALENDAR','calendar.js'),('JYOTISH','jyotish.js')]:
    source=(base/name).read_text(encoding='utf-8')
    source=re.sub(r'^module\.exports=.*?;\s*$', '', source, flags=re.MULTILINE)
    fragment=fragment.replace('/*__'+placeholder+'__*/',source)
fragment=fragment.replace('__EXTENDED__',(base/'extended-transits.json').read_text(encoding='utf8'))
fragment=fragment.replace('__BIRTH_PLACES__',(base/'birth-places.json').read_text(encoding='utf-8'))
assert len(fragment.encode('utf-8')) < 1_000_000
assert '__EPHEMERIS_DATA__' not in fragment
target.parent.mkdir(parents=True, exist_ok=True)
target.write_text(fragment, encoding='utf-8')
if preview_config.is_file():
    preview = Path(preview_config.read_text(encoding='utf-8').strip())
    if preview.parent.exists():
        preview.write_text(fragment, encoding='utf-8')
print(f'{target}: {target.stat().st_size} bytes')
