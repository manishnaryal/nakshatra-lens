"""Build minute-resolution transit events. Moon ingresses are solved in the browser."""
import json, base64, struct
from pathlib import Path
from datetime import datetime, timezone, timedelta
root=Path(__file__).resolve().parent
import swisseph as swe
swe.set_sid_mode(swe.SIDM_LAHIRI)
flags=swe.FLG_MOSEPH | swe.FLG_SPEED
epoch=datetime(1900,1,1,tzinfo=timezone.utc)
def jd(dt):
    return swe.utc_to_jd(dt.year,dt.month,dt.day,0,0,0)[1]
start=jd(epoch)
end=jd(datetime(2101,1,1,tzinfo=timezone.utc))
def minutes(t):
    y,m,d,h,minute,sec=swe.jdut1_to_utc(t)
    dt=datetime(y,m,d,h,minute,tzinfo=timezone.utc)+timedelta(seconds=sec)
    return round((dt-epoch).total_seconds()/60)
def point(t):
    values=swe.calc_ut(t,min(body,10),mode)[0]
    return (values[0]+(180 if body==11 else 0))%360, values[3]
def solve(a,b,fn):
    left=fn(a)
    for _ in range(23):
        mid=(a+b)*.5
        if fn(mid)*left<=0:b=mid
        else:a=mid
    return (a+b)*.5
def ingress(a,b,x,y):
    s,t=int(x//30),int(y//30)
    if s==t:return
    forward=(t-s)%12==1
    boundary=30*(t if forward else s)
    crossing=solve(a,b,lambda z:(point(z)[0]-boundary+180)%360-180)
    records.extend(struct.pack('<IB',minutes(crossing),s+(0 if forward else 12)))
out={}
for system,mode in [('tropical',flags),('sidereal',flags|swe.FLG_SIDEREAL)]:
    out[system]=[]
    for body in range(12):
        records=bytearray()
        if body!=1:
            step=5 if body in (0,2,3) else 10
            a=start
            x,v=point(a)
            while a<end:
                b=min(a+step,end)
                y,w=point(b)
                if v*w<0 and 2<=body<=9:
                    station=solve(a,b,lambda z:point(z)[1])
                    mid=point(station)[0]
                    ingress(a,station,x,mid)
                    records.extend(struct.pack('<IB',minutes(station),int(mid//30)+(24 if w<0 else 36)))
                    ingress(station,b,mid,y)
                else:ingress(a,b,x,y)
                a,x,v=b,y,w
        out[system].append(base64.b64encode(records).decode())
        print(system,body,len(records)//5,flush=True)
out['monthly']=[]
for year in range(2031,2102):
    for month in range(1,13):
        dt=datetime(year,month,1,tzinfo=timezone.utc)
        t=jd(dt)
        offset=(swe.calc_ut(t,0,flags)[0][0]-swe.calc_ut(t,0,flags|swe.FLG_SIDEREAL)[0][0])%360
        out['monthly'].append([int(dt.timestamp()*1000),round(offset,6),round(swe.calc_ut(t,10,flags)[0][0],6)])
(root/'extended-transits.json').write_text(json.dumps(out,separators=(',',':')),encoding='utf-8')
