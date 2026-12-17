/* Classical calculation conventions, not a prediction engine.
 * Graha drishti: P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach,
 * section 10.2. Vimshottari sequence/balance/subperiods: sections 16.2–16.3.
 * https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf
 * This implementation uses a fixed 365.25-day year (other conventions exist).
 * https://shyamasundaradasa.com/jyotish/resources/articles/how_long_year/how_long_year_1.html
 */
const VEDIC_DASHA_LORDS=[
  {lord:'Ketu',bodyIndex:11,years:7},
  {lord:'Venus',bodyIndex:3,years:20},
  {lord:'Sun',bodyIndex:0,years:6},
  {lord:'Moon',bodyIndex:1,years:10},
  {lord:'Mars',bodyIndex:4,years:7},
  {lord:'Rahu',bodyIndex:10,years:18},
  {lord:'Jupiter',bodyIndex:5,years:16},
  {lord:'Saturn',bodyIndex:6,years:19},
  {lord:'Mercury',bodyIndex:2,years:17}
];
const VEDIC_NAKSHATRAS=[
  'Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha',
  'Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha',
  'Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishtha','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'
];
const VEDIC_PLANET_THEMES={
  0:'identity, confidence, and leadership',
  1:'feelings, care, and everyday rhythms',
  2:'learning, communication, and exchange',
  3:'relationships, creativity, and enjoyment',
  4:'initiative, courage, and directed effort',
  5:'study, teaching, and growth',
  6:'responsibility, discipline, and patience',
  10:'ambition, experimentation, and unfamiliar experiences',
  11:'reflection, detachment, and spiritual inquiry'
};

function calculateGrahaDrishti({siderealLongitudes,ascendant}){
  if(!Array.isArray(siderealLongitudes)||siderealLongitudes.length<7||!Number.isFinite(ascendant))throw Error('Drishti needs sidereal planet longitudes and a birth ascendant.');
  const names=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn'];
  const rules=[[7],[7],[7],[7],[4,7,8],[5,7,9],[3,7,10]];
  const mod=(n,m)=>((n%m)+m)%m;
  const ascSign=Math.floor(mod(ascendant,360)/30);
  return names.map((planet,bodyIndex)=>{
    const point=siderealLongitudes[bodyIndex],longitude=Array.isArray(point)?point[0]:point;
    if(!Number.isFinite(longitude))throw Error('Drishti needs a valid longitude for '+planet+'.');
    const sourceSign=Math.floor(mod(longitude,360)/30);
    const sourceHouse=mod(sourceSign-ascSign,12)+1;
    const offsets=rules[bodyIndex].slice();
    return {bodyIndex,planet,sourceSign,sourceHouse,offsets,targetSigns:offsets.map(o=>mod(sourceSign+o-1,12)),targetHouses:offsets.map(o=>mod(sourceHouse+o-2,12)+1)};
  });
}

function calculateVimshottari({birthUtcMs,moonLongitude,yearsToShow=120}){
  const yearDays=365.25,yearMs=yearDays*86400000;
  if(!Number.isFinite(birthUtcMs)||!Number.isFinite(new Date(birthUtcMs).getTime())||!Number.isFinite(moonLongitude))throw Error('Vimshottari needs a valid birth date/time and sidereal Moon longitude.');
  if(!Number.isFinite(yearsToShow)||yearsToShow<=0||yearsToShow>120)throw Error('Choose a dasha range greater than 0 and no more than 120 years.');
  const rangeEndMs=birthUtcMs+yearsToShow*yearMs;
  if(!Number.isFinite(new Date(rangeEndMs).getTime()))throw Error('The dasha date range is outside supported calendar dates.');
  const normalizedMoon=((moonLongitude%360)+360)%360;
  let divisions=normalizedMoon*3/40;
  // Remove only machine-precision noise at an exact nakshatra boundary.
  if(Math.abs(divisions-Math.round(divisions))<1e-12)divisions=Math.round(divisions);
  const nakIndex=Math.floor(divisions)%27;
  const fractionElapsed=divisions-Math.floor(divisions);
  const firstLordIndex=nakIndex%9,firstLord=VEDIC_DASHA_LORDS[firstLordIndex];
  const initialStartMs=birthUtcMs-fractionElapsed*firstLord.years*yearMs;
  const majorPeriods=[];
  let startMs=initialStartMs;
  for(let n=0;startMs<rangeEndMs&&n<20;n++){
    const lordIndex=(firstLordIndex+n)%9,lord=VEDIC_DASHA_LORDS[lordIndex];
    const endMs=startMs+lord.years*yearMs;
    const subPeriods=[];
    let subStartMs=startMs,weight=0;
    for(let j=0;j<9;j++){
      const subLord=VEDIC_DASHA_LORDS[(lordIndex+j)%9];
      weight+=subLord.years;
      const subEndMs=j===8?endMs:startMs+(endMs-startMs)*weight/120;
      // Keep true start/end boundaries, including an initial subperiod that
      // started before birth. Only return rows overlapping the display range.
      if(subEndMs>birthUtcMs&&subStartMs<rangeEndMs)subPeriods.push({
        id:'md-'+n+'-ad-'+j,lord:subLord.lord,bodyIndex:subLord.bodyIndex,
        years:lord.years*subLord.years/120,startMs:subStartMs,endMs:subEndMs,
        visibleStartMs:Math.max(birthUtcMs,subStartMs),visibleEndMs:Math.min(rangeEndMs,subEndMs)
      });
      subStartMs=subEndMs;
    }
    if(endMs>birthUtcMs)majorPeriods.push({
      id:'md-'+n,lord:lord.lord,bodyIndex:lord.bodyIndex,years:lord.years,startMs,endMs,
      visibleStartMs:Math.max(birthUtcMs,startMs),visibleEndMs:Math.min(rangeEndMs,endMs),subPeriods
    });
    startMs=endMs;
  }
  return {
    birthUtcMs,rangeEndMs,yearDays,yearMs,yearsToShow,moonLongitude:normalizedMoon,
    nakshatra:{index:nakIndex,number:nakIndex+1,name:VEDIC_NAKSHATRAS[nakIndex],lord:firstLord.lord,bodyIndex:firstLord.bodyIndex,fractionElapsed,balanceYears:(1-fractionElapsed)*firstLord.years,pada:Math.min(4,Math.floor(fractionElapsed*4)+1)},
    majorPeriods
  };
}

function findVimshottariPeriod(schedule,atUtcMs){
  if(!schedule||!Array.isArray(schedule.majorPeriods)||!Number.isFinite(atUtcMs)||atUtcMs<schedule.birthUtcMs||atUtcMs>=schedule.rangeEndMs)return null;
  const major=schedule.majorPeriods.find(p=>atUtcMs>=p.startMs&&atUtcMs<p.endMs);
  if(!major)return null;
  const subPeriod=major.subPeriods.find(p=>atUtcMs>=p.startMs&&atUtcMs<p.endMs)||null;
  return {major,subPeriod};
}

module.exports={calculateGrahaDrishti,calculateVimshottari,findVimshottariPeriod,VEDIC_DASHA_LORDS,VEDIC_NAKSHATRAS,VEDIC_PLANET_THEMES};
