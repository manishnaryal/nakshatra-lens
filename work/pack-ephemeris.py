"""Pack the sidereal snapshots without altering any source ephemeris values.

The source stores longitude to five decimal places and speed to six. For each
day, sidereal values equal the tropical integers minus a shared offset and a
small signed integer residual. Each residual is encoded as one ASCII character.
"""
from pathlib import Path
import json
import sys

ROOT = Path(__file__).parent
SOURCE = ROOT / 'ephemeris.json'
# An optional argument writes the packed file elsewhere, e.g. for a verification build.
TARGET = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'ephemeris-packed.json'
LONGITUDE_SCALE = 100_000
SPEED_SCALE = 1_000_000
CIRCLE = 360 * LONGITUDE_SCALE
CHAR_ZERO = 68  # D; the valid A-G range represents residuals -3 through +3.


def integer(value, scale):
    result = round(value * scale)
    assert abs(value - result / scale) < 1e-10
    return result


source = json.loads(SOURCE.read_text(encoding='utf-8'))
packed_rows = []
for tropical, sidereal in zip(source['tropical'], source['sidereal'], strict=True):
    longitude_offset = (integer(tropical[0][0], LONGITUDE_SCALE) - integer(sidereal[0][0], LONGITUDE_SCALE)) % CIRCLE
    speed_offset = integer(tropical[0][1], SPEED_SCALE) - integer(sidereal[0][1], SPEED_SCALE)
    residuals = []
    for tp, sp in zip(tropical, sidereal, strict=True):
        longitude_residual = (integer(tp[0], LONGITUDE_SCALE) - integer(sp[0], LONGITUDE_SCALE)) % CIRCLE - longitude_offset
        speed_residual = integer(tp[1], SPEED_SCALE) - integer(sp[1], SPEED_SCALE) - speed_offset
        assert -3 <= longitude_residual <= 3
        assert -3 <= speed_residual <= 3
        residuals.extend((chr(CHAR_ZERO + longitude_residual), chr(CHAR_ZERO + speed_residual)))
    packed_rows.append([longitude_offset, speed_offset, ''.join(residuals)])

packed = {key: value for key, value in source.items() if key != 'sidereal'}
packed['siderealEncoding'] = 'daily-offset-residual-v1'
packed['siderealPacked'] = packed_rows
TARGET.write_text(json.dumps(packed, separators=(',', ':'), ensure_ascii=False), encoding='utf-8')
print(json.dumps({'path': str(TARGET), 'sourceBytes': SOURCE.stat().st_size,
                  'packedBytes': TARGET.stat().st_size,
                  'savedBytes': SOURCE.stat().st_size-TARGET.stat().st_size,
                  'days': len(packed_rows), 'bodies': len(source['bodies'])}))
