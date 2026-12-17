function planetaryMotionConfig(data, system, day, planet) {
  const selected=Number.isInteger(planet)&&planet>=0&&planet<data.bodies.length;
  const transitDate=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.parse(data.start)+day*86400000));
  const base={
    id:'planetary-retrograde-motion',
    title:selected?data.bodies[planet]+' · transit motion':'Planet motion',
    description:(selected?'Rising = direct · falling = retrograde':'Select a planet to show motion')+' · Transit date: '+transitDate,
    summary:selected?'Transit positions at 12:00 UTC, relative to the selected transit date. Positive change means forward along the zodiac. Retrograde is apparent backward motion as seen from Earth.':'No planet is selected. This plot uses the transit date, including on the Birth chart tab.',
    height:270,
    columns:['Days from selected date','Change in longitude'],rows:[],
    spec:{type:'line',x:'Days from selected date',y:'Change in longitude',xLabel:'Days from transit date',yLabel:'Change in longitude (°)',startAtZero:false,showLegend:false,valueFormat:{style:'decimal',maximumFractionDigits:3}}
  };
  if(!selected)return base;
  const first=Math.max(data.minDay??0,day-30),last=Math.min(data.maxDay??(data.count-1),day+30);
  const lon=i=>(data.point?data.point(system,i,planet):data[system][i][planet])[0];
  const wrap=n=>((n%360)+360)%360;
  let cumulative=0;
  const values=[];
  for(let i=first;i<=last;i++){
    if(i>first)cumulative+=wrap(lon(i)-lon(i-1)+180)-180;
    values.push(cumulative);
  }
  const zero=values[day-first];
  const rows=values.map((v,i)=>[first+i-day,Number((v-zero).toFixed(5))]);
  return {...base,rows,spec:{...base.spec,referenceLines:[{axis:'x',value:0,label:'Transit date'}]}};
}
module.exports={planetaryMotionConfig};
