const extended=__EXTENDED__;
data.birthHelpers.monthly.push(...extended.monthly);
const epoch=Date.UTC(1900,0,1);
const minDay=data.minDay=(epoch+dayMs/2-startMs)/dayMs;
const maxDay=data.maxDay=(Date.UTC(2100,11,31,12)-startMs)/dayMs;
const nowLocal=new Date();
const today=new Date(nowLocal-nowLocal.getTimezoneOffset()*60000).toISOString().slice(0,10);
const todayDay=Math.max(minDay,Math.min(maxDay,(Date.parse(today+'T12:00Z')-startMs)/dayMs));
get('birth-date').max=today;
const pointCache=new Map(),eventCache=new Map();
function longitudeAt(system,i,t){
  return mod(birthLongitude(i,t)-(system==='sidereal'?helpers(t).ayan:0));
}
data.point=(system,d,i)=>{
  if(data[system][d])return data[system][d][i];
  const key=system+'/'+d+'/'+i;
  if(!pointCache.has(key)){
    const t=startMs+d*dayMs,f=t=>longitudeAt(system,i,t);
    if(pointCache.size>3500)pointCache.clear();
    pointCache.set(key,[f(t),24*delta(f(t-dayMs/48),f(t+dayMs/48))]);
  }
  return pointCache.get(key);
};
function transitEvents(){
  const {system,planet:i,day}=state;
  if(!hasPlanet())return [];
  const key=system+'/'+i+(i===1?'/'+day:'');
  if(eventCache.has(key))return eventCache.get(key);
  const events=[];
  if(i===1){
    const sign=t=>Math.floor(longitudeAt(system,i,t)/30);
    let a=startMs+day*dayMs;
    for(let k=0;k<11&&events.length<3;k++,a+=dayMs){
      let l=a,r=a+dayMs,s=sign(l);
      if(sign(r)===s)continue;
      while(r-l>1000){const m=(r+l)/2;if(sign(m)===s)l=m;else r=m;}
      if(r<Date.UTC(2101,0,1))events.push([new Date(r).toISOString(),i,'ingress',s,(s+1)%12]);
    }
  }else{
    const bytes=Uint8Array.from(atob(extended[system][i]),c=>c.charCodeAt(0)),view=new DataView(bytes.buffer);
    for(let n=0;n<bytes.length;n+=5){
      const code=bytes[n+4],s=code%12,t=epoch+60000*view.getUint32(n,true);
      events.push([new Date(t).toISOString(),i,code<24?'ingress':code<36?'retrograde':'direct',s,(s+(code<12?1:11))%12]);
    }
  }
  if(eventCache.size>70)eventCache.clear();
  eventCache.set(key,events);
  return events;
}
let tickYear,yearStart;
function syncCalendar(){
  const year=new Date(startMs+state.day*dayMs).getUTCFullYear();
  if(year!==tickYear){
    tickYear=year;
    const jan=Date.UTC(year,0,1,12),count=(Date.UTC(year+1,0,1,12)-jan)/dayMs;
    yearStart=(jan-startMs)/dayMs;
    get('slider').min=yearStart;
    get('slider').max=yearStart+count-1;
    dateTicks=mountPlanetaryDateTicks(get('date-ticks'),{startMs:jan,count,selectedDay:state.day-yearStart,onSelectDay:d=>moveToDay(yearStart+d)});
  }
  get('slider').value=state.day;
  get('year').value=year;
  dateTicks.update(state.day-yearStart);
}
function moveToDay(day){state.day=day;syncControls();update();save();}
for(let year=1900;year<=2100;year++)get('year').add(new Option(year,year));
listen(get('year'),'change',e=>{
  const d=new Date(startMs+state.day*dayMs),month=d.getUTCMonth();
  d.setUTCFullYear(Number(e.target.value));
  if(d.getUTCMonth()!==month)d.setUTCDate(0);
  moveToDay((d-startMs)/dayMs);
});
listen(get('today'),'click',()=>moveToDay(todayDay));
