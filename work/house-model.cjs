/* Independent spherical-geometry implementation of Placidus and Whole Sign houses.
 * Definitions: https://www.astro.com/swisseph/swisseph.htm (Astrological House Systems).
 * Astronomy Engine supplies GAST and true obliquity; no Swiss source code is embedded.
 * Longitudes east-positive, latitudes north-positive, input time UTC milliseconds.
 */
function calculateBirthHouses(input, astronomy) {
  const {utcMs, latitude, longitude, system='tropical', ayanamsa=0, houseSystem='placidus'}=input;
  if(!Number.isFinite(utcMs)||!Number.isFinite(latitude)||!Number.isFinite(longitude))throw Error('Birth houses need a valid date, time, latitude, and longitude.');
  if(Math.abs(latitude)>=90||Math.abs(longitude)>180)throw Error('Use latitude between −90° and +90° (excluding the poles), and longitude between −180° and +180°.');
  if(!['placidus','whole-sign'].includes(houseSystem))throw Error('Choose Placidus or Whole Sign houses.');
  if(!['tropical','sidereal'].includes(system))throw Error('Choose tropical or sidereal zodiac.');
  if(system==='sidereal'&&!Number.isFinite(ayanamsa))throw Error('A valid Lahiri offset is required for sidereal houses.');
  const A=astronomy||(typeof Astronomy!=='undefined'?Astronomy:null);
  if(!A)throw Error('Astronomy calculations are unavailable.');
  const rad=Math.PI/180,deg=180/Math.PI;
  const mod=n=>((n%360)+360)%360;
  const time=A.MakeTime(new Date(utcMs));
  const eps=A.e_tilt(time).tobl*rad;
  const theta=mod(A.SiderealTime(time)*15+longitude);
  const th=theta*rad,phi=latitude*rad;
  const mc=mod(Math.atan2(Math.sin(th)/Math.cos(eps),Math.cos(th))*deg);
  let asc=mod(Math.atan2(Math.cos(th),-(Math.sin(th)*Math.cos(eps)+Math.tan(phi)*Math.sin(eps)))*deg);
  // Select the horizon intersection on the eastern half of the sky.
  const east=-Math.sin(th)*Math.cos(asc*rad)+Math.cos(th)*Math.cos(eps)*Math.sin(asc*rad);
  if(east<0)asc=mod(asc+180);
  const offset=system==='sidereal'?ayanamsa:0;
  const result={houseSystem,system,ascendant:mod(asc-offset),midheaven:mod(mc-offset),descendant:mod(asc+180-offset),ic:mod(mc+180-offset),cusps:[]};
  if(houseSystem==='whole-sign'){
    const first=Math.floor(result.ascendant/30)*30;
    result.cusps=Array.from({length:12},(_,i)=>mod(first+i*30));
    return result;
  }
  // Placidus requires every zodiac point to rise and set, which fails beyond
  // the instantaneous polar circle. Do not silently substitute another system.
  if(Math.abs(latitude)>=90-eps*deg-1e-8)throw Error('Placidus houses are undefined at this latitude. Choose Whole Sign houses.');
  const ascUnwrapped=mc+mod(asc-mc);
  if(!(ascUnwrapped>mc&&ascUnwrapped<mc+180))throw Error('Placidus houses could not be resolved for this location. Choose Whole Sign houses.');
  function semiArc(lon){
    const declination=Math.asin(Math.sin(eps)*Math.sin(lon*rad));
    const cosine=-Math.tan(phi)*Math.tan(declination);
    if(cosine<=-1||cosine>=1)throw Error('Placidus houses are undefined for a circumpolar zodiac point. Choose Whole Sign houses.');
    return Math.acos(cosine)*deg;
  }
  function raFromMc(lon){
    const ra=mod(Math.atan2(Math.sin(lon*rad)*Math.cos(eps),Math.cos(lon*rad))*deg);
    const d=mod(ra-theta);
    return d>359.99999999?0:d;
  }
  function solve(lo,hi,constant,fraction){
    const f=lon=>raFromMc(lon)-constant-fraction*semiArc(lon);
    let fl=f(lo),fh=f(hi);
    if(!(fl<=1e-9&&fh>=-1e-9))throw Error('Placidus cusp calculation did not converge. Choose Whole Sign houses.');
    for(let n=0;n<60;n++){
      const mid=(lo+hi)/2, fm=f(mid);
      if(fm>0)hi=mid;else lo=mid;
    }
    return mod((lo+hi)/2);
  }
  const c11=solve(mc,ascUnwrapped,0,1/3);
  const c12=solve(mc,ascUnwrapped,0,2/3);
  const c2=solve(ascUnwrapped,mc+180,60,2/3);
  const c3=solve(ascUnwrapped,mc+180,120,1/3);
  const tropical=[asc,c2,c3,mod(mc+180),mod(c11+180),mod(c12+180),mod(asc+180),mod(c2+180),mod(c3+180),mc,c11,c12];
  result.cusps=tropical.map(v=>mod(v-offset));
  return result;
}

function houseForLongitude(longitude,cusps){
  if(!Number.isFinite(longitude)||!Array.isArray(cusps)||cusps.length!==12||cusps.some(v=>!Number.isFinite(v)))return null;
  const mod=n=>((n%360)+360)%360;
  const fromFirst=mod(longitude-cusps[0]);
  // The cusp belongs to the house that begins there. These are zodiac-longitude
  // house placements (latitude-independent), not a 3D mundane house position.
  for(let i=11;i>=0;i--){
    const boundary=mod(cusps[i]-cusps[0]);
    if(fromFirst+1e-9>=boundary)return i+1;
  }
  return 1;
}

module.exports={calculateBirthHouses,houseForLongitude};
