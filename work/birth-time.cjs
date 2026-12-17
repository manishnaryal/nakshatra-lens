function resolveBirthTime({date,time,timeZone}) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw new Error('Enter a valid local birth date and time.');
  if(typeof timeZone!=='string'||!timeZone.trim())throw new Error('Choose a birth time zone or enter the UTC offset manually.');
  const [year,month,day]=date.split('-').map(Number),[hour,minute]=time.split(':').map(Number);
  const localMs=Date.UTC(year,month-1,day,hour,minute,0);
  if(new Date(localMs).toISOString().slice(0,10)!==date)throw new Error('Enter a valid local birth date.');
  let formatter;
  try{formatter=new Intl.DateTimeFormat('en-CA-u-ca-iso8601-nu-latn',{timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});}catch(e){throw new Error('This birth time zone is unavailable; enter the UTC offset manually.');}
  const wallMs=utcMs=>{
    const p=Object.fromEntries(formatter.formatToParts(new Date(utcMs)).filter(p=>p.type!=='literal').map(p=>[p.type,Number(p.value)]));
    return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second);
  };
  // Probe both sides of the local date to discover offsets across a nearby
  // DST or political clock change; solve all candidates, never pick a fold.
  const offsets=new Set();
  for(let h=-72;h<=72;h+=6){const t=localMs+h*3600000;offsets.add(wallMs(t)-t);}
  const candidates=[];
  for(const offsetMs of offsets){
    const utcMs=localMs-offsetMs;
    if(wallMs(utcMs)===localMs)candidates.push({utcMs,offsetHours:offsetMs/3600000});
  }
  candidates.sort((a,b)=>a.utcMs-b.utcMs);
  if(!candidates.length)throw new Error('This local time did not occur because the clocks changed. Check the birth time or enter the UTC offset manually.');
  if(candidates.length>1)throw new Error('This local time occurred twice when the clocks changed. Enter the UTC offset manually to choose the correct occurrence.');
  return {...candidates[0],timeZone};
}
module.exports={resolveBirthTime};
