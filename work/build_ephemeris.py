import json, math
from importlib.metadata import version
from pathlib import Path
from datetime import datetime, timezone, timedelta
import swisseph as swe

ROOT = Path(__file__).parent
swe.set_ephe_path(str(ROOT / 'ephe'))
swe.set_sid_mode(swe.SIDM_LAHIRI)
FLAGS = swe.FLG_MOSEPH | swe.FLG_SPEED
NAMES = ['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto','Rahu','Ketu']
IDS = [swe.SUN,swe.MOON,swe.MERCURY,swe.VENUS,swe.MARS,swe.JUPITER,swe.SATURN,swe.URANUS,swe.NEPTUNE,swe.PLUTO,swe.MEAN_NODE,swe.MEAN_NODE]

def jd_utc(dt):
    return swe.utc_to_jd(dt.year,dt.month,dt.day,dt.hour,dt.minute,dt.second + dt.microsecond/1e6)[1]

def calc(jd, i, sid=False):
    vals, flags, warning = swe.calc_ut(jd, IDS[i], FLAGS | (swe.FLG_SIDEREAL if sid else 0))
    assert not warning, warning
    return ((vals[0] + (180 if i==11 else 0)) % 360, vals[3])

def iso_utc(jd):
    y,m,d,h,minute,sec = swe.jdut1_to_utc(jd)
    dt = datetime(y,m,d,h,minute,tzinfo=timezone.utc) + timedelta(seconds=sec)
    # Event times are shown to the minute, not second-level prediction precision.
    return (dt + timedelta(seconds=30)).strftime('%Y-%m-%dT%H:%M:00Z')

def bisect(a,b,func):
    fa=func(a)
    for _ in range(30):
        c=(a+b)/2
        fc=func(c)
        if fa*fc <= 0: b=c
        else: a,fa=c,fc
    return (a+b)/2

start = datetime(2026,1,1,12,tzinfo=timezone.utc)
count=730
data = {'start':start.isoformat().replace('+00:00','Z'),'stepDays':1,'count':count,'bodies':NAMES,
        'tropical':[],'sidereal':[], 'events':{'tropical':[],'sidereal':[]},
        'source':{'library':'Swiss Ephemeris '+swe.version,'backend':'Moshier','coordinates':'Geocentric ecliptic longitudes of date','sidereal':'Lahiri (SIDM_LAHIRI=1)','nodes':'Mean lunar node; Ketu = Rahu + 180 degrees','positionUnits':'degrees','speedUnits':'degrees/day','documentation':'https://www.astro.com/swisseph/swephprg.htm','package':'pysweph '+version('pysweph')}}
for day in range(count):
    jd=jd_utc(start+timedelta(days=day))
    for key,sid in [('tropical',False),('sidereal',True)]:
        data[key].append([[round(x,5),round(v,6)] for x,v in (calc(jd,i,sid) for i in range(12))])

# Scan at 6-hour intervals, then solve crossings and stations directly from the ephemeris.
scan_start=jd_utc(datetime(2026,1,1,tzinfo=timezone.utc))
scan_end=jd_utc(datetime(2028,1,1,tzinfo=timezone.utc))
step=0.25
for key,sid in [('tropical',False),('sidereal',True)]:
    events=data['events'][key]
    for i in range(12):
        a=scan_start
        xa,va=calc(a,i,sid)
        while a<scan_end:
            b=min(a+step,scan_end)
            xb,vb=calc(b,i,sid)
            sa,sb=int(xa//30),int(xb//30)
            if sa!=sb:
                forward=((xb-xa+180)%360-180)>0
                boundary=(sb*30 if forward else sa*30)%360
                def f(t): return (calc(t,i,sid)[0]-boundary+180)%360-180
                event_jd=bisect(a,b,f)
                events.append([iso_utc(event_jd),i,'ingress',sa,sb])
            if va*vb<0 and i<10:
                event_jd=bisect(a,b,lambda t:calc(t,i,sid)[1])
                events.append([iso_utc(event_jd),i,'retrograde' if vb<0 else 'direct',int(calc(event_jd,i,sid)[0]//30)])
            a,xa,va=b,xb,vb
    events.sort(key=lambda e:(e[0],e[1],e[2]))

# Approximate natal helpers, monthly sampling. Longitudes must be interpolated across 0/360.
birth={'startYear':1899,'columns':['unixMs','lahiriOffsetDegrees','meanRahuTropicalDegrees'],'monthly':[]}
for year in range(1899,2031):
    for month in range(1,13):
        dt=datetime(year,month,1,tzinfo=timezone.utc)
        jd=jd_utc(dt)
        tropical=calc(jd,0)[0]
        sidereal=calc(jd,0,True)[0]
        birth['monthly'].append([int(dt.timestamp()*1000),round((tropical-sidereal)%360,6),round(calc(jd,10)[0],6)])
data['birthHelpers']=birth

out=ROOT/'ephemeris.json'
out.write_text(json.dumps(data,separators=(',',':')),encoding='utf-8')
print(json.dumps({'path':str(out),'bytes':out.stat().st_size,'version':swe.version,'days':count,'events':{k:len(v) for k,v in data['events'].items()},'sample2026_11_16':{k:data[k][319] for k in ['tropical','sidereal']}}))
