/* Natural sign-ruler relationships, independent of motion and natal house number.
 * Source: P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach,
 * Table 6 (PDF p45) and Table 7 (PDF p48):
 * https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf
 * This uses only the seven classical sign rulers. It does not combine temporary
 * relationships, exaltation/debilitation, or alternative node rulership schemes.
 */
const PLANET_STYLE_NAMES=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto','Rahu','Ketu'];
const PLANET_STYLE_SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const PLANET_STYLE_RULERS=[4,3,2,1,0,2,3,4,5,6,6,5];
const PLANET_STYLE_FRIENDS=[
  [1,4,5], // Sun
  [0,2],   // Moon
  [0,3],   // Mercury
  [2,6],   // Venus
  [0,1,5], // Mars
  [0,1,4], // Jupiter
  [2,3]    // Saturn
];
const PLANET_STYLE_ENEMIES=[
  [3,6],   // Sun
  [],      // Moon
  [1],     // Mercury
  [0,1],   // Venus
  [2],     // Mars
  [2,3],   // Jupiter
  [0,1,4]  // Saturn
];

function planetaryPlacementStyle(bodyIndex,point,system) {
  if(!Number.isInteger(bodyIndex)||bodyIndex<0||bodyIndex>=PLANET_STYLE_NAMES.length)throw new RangeError('Choose a valid planet or lunar node.');
  if(!Array.isArray(point)||point.length<2||!Number.isFinite(point[0])||!Number.isFinite(point[1]))throw new TypeError('Planet styling requires a finite longitude and daily speed.');
  const longitude=((point[0]%360)+360)%360;
  const signIndex=Math.floor(longitude/30);
  const rulerIndex=PLANET_STYLE_RULERS[signIndex];
  const motion=point[1]<0?'retrograde':'direct';
  let relation='unclassified';
  if(system==='sidereal'&&bodyIndex<=6){
    if(bodyIndex===rulerIndex)relation='own';
    else if(PLANET_STYLE_FRIENDS[bodyIndex].includes(rulerIndex))relation='friend';
    else if(PLANET_STYLE_ENEMIES[bodyIndex].includes(rulerIndex))relation='enemy';
    else relation='neutral';
  }
  const planet=PLANET_STYLE_NAMES[bodyIndex],sign=PLANET_STYLE_SIGNS[signIndex],ruler=PLANET_STYLE_NAMES[rulerIndex];
  let relationshipText;
  if(relation==='friend')relationshipText="Friendly sign · "+sign+' is ruled by '+ruler+', a natural friend of '+planet+'.';
  else if(relation==='enemy')relationshipText="Enemy sign · "+sign+' is ruled by '+ruler+', a natural enemy of '+planet+'.';
  else if(relation==='neutral')relationshipText='Neutral sign · '+planet+' regards '+ruler+', ruler of '+sign+', as neutral.';
  else if(relation==='own')relationshipText='Own sign · '+planet+' rules '+sign+'.';
  else relationshipText=system==='sidereal'?'Sign-friendship classification is not assigned to '+planet+' in this model.':'Sign-friendship highlights use the Vedic sidereal system.';
  return {motion,relation,signIndex,rulerIndex,relationshipText,motionText:motion==='retrograde'?'℞ Retrograde':'Direct'};
}
module.exports={planetaryPlacementStyle};
