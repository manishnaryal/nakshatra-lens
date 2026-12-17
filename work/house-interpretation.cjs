/* Authored, non-predictive synthesis of traditional house/planet significations.
 * Reference vocabulary: P.V.R. Narasimha Rao, Vedic Astrology: An Integrated
 * Approach, section 7.2 (PDF pp79–80) and Table16 (PDF pp94–95).
 * https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf
 * The daily examples and practical actions below are modern editorial guidance,
 * not translations, scriptural remedies, or a full classical chart judgment.
 */
const HOUSE_INTERPRETATION_NAMES=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto','Rahu','Ketu'];
const HOUSE_INTERPRETATION_DOMAINS=[
  {area:'self and personal direction',setting:'introductions, personal priorities, and everyday confidence',action:'Choose one priority for the day and communicate your limits without apologizing for them.',example:'how you introduce yourself or respond when someone challenges your preference'},
  {area:'resources, family, and speech',setting:'ordinary spending, family conversations, and the promises you make',action:'Check the facts before discussing a purchase; separate a financial concern from a personal criticism.',example:'a routine purchase, a family conversation, or a promise about shared resources'},
  {area:'communication and everyday initiative',setting:'messages, short journeys, sibling contact, and learning by doing',action:'Review an important message before sending it, and give a small unfinished task a clear next step.',example:'an email, a short errand, or a discussion with a sibling or close contact'},
  {area:'home, property, and inner steadiness',setting:'home routines, repairs, family needs, and your private workspace',action:'Agree on one manageable household task and check everyone’s expectations before changing a shared space.',example:'a household decision, a repair, or how you divide quiet space and family responsibilities'},
  {area:'creativity, learning, and enjoyment',setting:'creative work, study, recreation, and time with children where relevant',action:'Make time for a small creative or learning exercise; enjoy the process without demanding an immediate result.',example:'a study session, a creative project, or the attention you give to play and enjoyment'},
  {area:'work routines and service',setting:'task lists, coworker expectations, everyday habits, and practical responsibilities',action:'Prioritize a manageable workload, leave time for breaks, and clarify who owns each task.',example:'a deadline, a repetitive task, or a disagreement about how work should be done'},
  {area:'partnerships and agreements',setting:'shared decisions, one-to-one conversations, and mutual expectations',action:'Ask the other person to describe their needs, then make one agreement concrete and realistic.',example:'a conversation with a partner, collaborator, client, or another person whose needs differ from yours'},
  {area:'shared resources, trust, and change',setting:'joint responsibilities, private information, and complicated paperwork',action:'Check permissions and responsibilities before acting on shared resources; put an unclear agreement into plain language.',example:'shared paperwork, a private conversation, or a change in how responsibilities are divided'},
  {area:'higher learning, beliefs, and exploration',setting:'study plans, mentors, travel arrangements, and questions of meaning',action:'Verify a source, leave room for a different viewpoint, and turn a broad ambition into one concrete learning step.',example:'advice from a mentor, a course decision, a travel plan, or a discussion about beliefs'},
  {area:'career, responsibility, and public contribution',setting:'work priorities, feedback, visibility, and the standard of your output',action:'Clarify the expected result with the relevant person and show progress through one finished piece of work.',example:'a work review, a visible task, or a discussion about responsibility and recognition'},
  {area:'friends, groups, and longer-term aims',setting:'group projects, friendships, networking, and commitments to shared goals',action:'Choose a useful contribution you can sustain, and check whether a group expectation matches your priorities.',example:'a group invitation, a team project, or a request for help from your network'},
  {area:'rest, privacy, and letting go',setting:'quiet time, background commitments, boundaries, and everyday recovery',action:'Protect a period of quiet, reduce one unnecessary commitment, and make room for adequate rest.',example:'how you use private time, handle an unfinished obligation, or decide what deserves your attention'}
];
const HOUSE_INTERPRETATION_PLANETS={
  0:{support:'taking ownership and speaking with confidence',caution:'making recognition or control more important than the actual task',aspect:'questions of responsibility, visibility, and whose judgment carries weight',lens:'initiative and recognition',daily:'taking a clearer lead while making room for another person’s perspective'},
  1:{support:'noticing feelings and responding with care',caution:'letting a passing mood determine a lasting decision',aspect:'emotional needs, familiar habits, and the wish to feel supported',lens:'care and emotional responsiveness',daily:'responding to changing needs without letting a passing mood make the whole decision'},
  2:{support:'asking questions, comparing details, and explaining your reasoning',caution:'overthinking a small issue or treating a conversation as a debate to win',aspect:'information, negotiation, and the need to make expectations explicit',lens:'communication and analysis',daily:'using clear questions and written details while avoiding needless overanalysis'},
  3:{support:'cooperating, finding common ground, and making an experience more pleasant',caution:'agreeing too quickly or choosing comfort over an unresolved issue',aspect:'cooperation, preferences, and the quality of the exchange between people',lens:'harmony and enjoyment',daily:'looking for an agreeable solution without avoiding the conversation that would make it workable'},
  4:{support:'starting a task, solving a practical problem, and asserting a clear boundary',caution:'rushing, competing unnecessarily, or using a sharper tone than the situation needs',aspect:'the impulse to act, defend a position, or resolve a practical difficulty',lens:'initiative and urgency',daily:'wanting a quicker result while checking that your pace and tone remain proportionate'},
  5:{support:'learning from experience, seeking perspective, and considering a constructive next step',caution:'promising more than the available time or resources can support',aspect:'guidance, broader possibilities, and the standards used to judge what is worthwhile',lens:'learning and expansion',daily:'seeing a larger possibility while testing it against the facts and commitments already in place'},
  6:{support:'building a repeatable method, keeping commitments, and doing necessary work patiently',caution:'mistaking a slow process for failure or becoming unnecessarily rigid',aspect:'limits, obligations, patience, and the need for consistent follow-through',lens:'structure and patience',daily:'working steadily through obligations while allowing enough flexibility for ordinary changes'},
  10:{support:'exploring an unfamiliar method and noticing possibilities outside your usual habits',caution:'chasing novelty, social approval, or an appealing claim before checking it',aspect:'',lens:'novelty and appetite for change',daily:'being curious about an unfamiliar option while checking evidence and resisting a rushed commitment'},
  11:{support:'simplifying an overcomplicated situation and recognizing what no longer needs your energy',caution:'withdrawing from a necessary conversation or overlooking a practical detail',aspect:'',lens:'simplification and detachment',daily:'wanting less complication while staying present for the responsibilities that still matter'}
};
/* Editorial emphasis belongs to the caution wording, not to planetary strength,
 * sign friendship, motion, an event's probability, or a predicted severity.
 * Lasting decisions, unchecked commitments, and interpersonal pressure receive
 * stronger emphasis than the ordinary habits described in the other cautions. */
const HOUSE_INTERPRETATION_STRONG_CAUTION_WORDING=new Set([
  'making recognition or control more important than the actual task',
  'letting a passing mood determine a lasting decision',
  'rushing, competing unnecessarily, or using a sharper tone than the situation needs',
  'promising more than the available time or resources can support',
  'chasing novelty, social approval, or an appealing claim before checking it'
]);
const HOUSE_INTERPRETATION_COMBINATIONS=[
  {planets:[4,6],daily:'a pull between quick action and the patience needed to meet existing obligations',reading:'Mars emphasizes momentum while Saturn emphasizes limits and follow-through. A staged approach can use both themes: act on the next clear step, then check its quality before pushing harder.'},
  {planets:[5,6],daily:'a balance between a larger possibility and the commitments needed to make it realistic',reading:'Jupiter’s expansion theme meets Saturn’s structure theme. Encouragement and caution can coexist; a realistic plan is more useful than assuming either easy success or inevitable delay.'},
  {planets:[1,2],daily:'a need to balance factual details with the feelings carried by the conversation',reading:'Moon and Mercury bring emotional responsiveness and analysis into the same reading. Naming both the practical issue and the feeling behind it can reduce talking past one another.'},
  {planets:[3,4],daily:'a pull between cooperation and a wish to move quickly or get your own way',reading:'Venus emphasizes agreement while Mars emphasizes initiative. Clear requests can preserve warmth; indirect expectations or an unnecessarily competitive tone can make coordination harder.'},
  {planets:[0,6],daily:'questions about recognition, responsibility, and how much control is actually necessary',reading:'Sun and Saturn combine visibility with accountability. Showing consistent work may be more constructive than trying to settle a disagreement through status or authority alone.'},
  {planets:[0,3],daily:'a balance between expressing a strong preference and keeping an exchange cooperative',reading:'Sun emphasizes a personal position while Venus emphasizes agreement. State what matters to you, then distinguish that need from the form in which it must be met.'},
  {planets:[2,6],daily:'careful communication, checking details, and the patience needed to finish a process',reading:'Mercury’s analysis meets Saturn’s method and restraint. Written expectations and a realistic sequence can help; repeatedly revisiting a minor detail may become counterproductive.'},
  {planets:[4,5],daily:'an urge to act on a bigger idea while checking the scale of the commitment',reading:'Mars supplies initiative and Jupiter broadens the ambition. A small, testable step can express enthusiasm without making the plan larger than the evidence supports.'},
  {planets:[1,6],daily:'a balance between emotional needs and the duties that still need steady attention',reading:'Moon’s responsiveness and Saturn’s obligations may feel like different priorities. A dependable routine with room for care is a more useful synthesis than suppressing either need.'},
  {planets:[10,11],daily:'interest in something new alongside a wish to simplify or disengage',reading:'Rahu and Ketu add contrasting themes of pursuit and release. Ask what is worth exploring and what is merely consuming attention; neither novelty nor withdrawal is automatically the best response.'}
];

function interpretHouseInfluences(input={}) {
  const house=input.house;
  if(!Number.isInteger(house)||house<1||house>12)throw new RangeError('Interpretation needs a house number from 1 to 12.');
  const normalize=list=>[...new Set((Array.isArray(list)?list:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<12))];
  const rawOccupants=normalize(input.occupants),rawIncoming=normalize(input.incoming);
  const occupants=rawOccupants.filter(i=>Object.hasOwn(HOUSE_INTERPRETATION_PLANETS,i));
  const incoming=rawIncoming.filter(i=>i<=6);
  const positions=Array.isArray(input.positions)?input.positions:[];
  const natal=input.view==='birth';
  const context=HOUSE_INTERPRETATION_DOMAINS[house-1];
  const notes=[];
  const all=[...new Set([...occupants,...incoming])];
  const readable=indices=>indices.map(i=>HOUSE_INTERPRETATION_NAMES[i]).join(', ');
  const scope=natal?'As a natal reflection':'For the selected transit date';
  if(input.system&&input.system!=='sidereal')return {occupantEffects:[],aspectEffects:[],dailyLife:'These Vedic interpretation themes are available in the sidereal view.',combined:'Switch to the sidereal zodiac to use this interpretation model.',practice:'',notes:['No Vedic relationship judgment is applied to tropical placements.']};
  const effect=(bodyIndex,segments)=>({bodyIndex,text:segments.map(segment=>segment.text).join(''),segments});
  const cautionTone=wording=>HOUSE_INTERPRETATION_STRONG_CAUTION_WORDING.has(wording)?'strong-caution':'caution';
  const occupantEffects=occupants.map(bodyIndex=>{
    const p=HOUSE_INTERPRETATION_PLANETS[bodyIndex],name=HOUSE_INTERPRETATION_NAMES[bodyIndex];
    return effect(bodyIndex,[
      {text:name+' '+(natal?'in this natal house can be used to reflect on ':'occupying this house adds a traditional theme of '),tone:'neutral'},
      {text:p.support,tone:'supportive'},
      {text:' in '+context.setting+'. ',tone:'neutral'},
      {text:'Watch for '+p.caution+'.',tone:cautionTone(p.caution)}
    ]);
  });
  const aspectEffects=incoming.map(bodyIndex=>{
    const p=HOUSE_INTERPRETATION_PLANETS[bodyIndex],name=HOUSE_INTERPRETATION_NAMES[bodyIndex];
    return effect(bodyIndex,[
      {text:name+'’s drishti brings '+p.aspect+' into the reading of '+context.area+'. A constructive response is ',tone:'neutral'},
      {text:p.support,tone:'supportive'},
      {text:'; ',tone:'neutral'},
      {text:'the caution is '+p.caution+'.',tone:cautionTone(p.caution)}
    ]);
  });
  let dailyLife,combined;
  if(!all.length){
    dailyLife='No classical occupant or included drishti is shown for '+context.area+'. An empty reading does not mean this area is inactive or free from difficulties.';
    combined='There is no occupant-and-aspect combination to synthesize in this row. The house ruler and the wider natal chart remain relevant.';
  }else{
    const combination=HOUSE_INTERPRETATION_COMBINATIONS.find(c=>c.planets.every(i=>all.includes(i)));
    if(combination){
      dailyLife=scope+', a possible expression is '+combination.daily+'. Notice how this appears in '+context.example+'.';
      combined=(all.length>2?'One interaction within this mix: ':'')+combination.reading;
      const otherPlanets=all.filter(i=>!combination.planets.includes(i));
      if(otherPlanets.length)combined+=' '+readable(otherPlanets)+' also contribute the themes described in their individual notes; this summary does not rank planetary strength.';
    }else if(all.length===1){
      const p=HOUSE_INTERPRETATION_PLANETS[all[0]];
      dailyLife=scope+', the reflective theme is '+p.daily+'. Everyday examples include '+context.example+'.';
      combined=occupants.length&&incoming.length?'The same planet appears in both lists, so its theme is counted once rather than treated as twice as strong.':occupants.length?'The emphasis comes from the occupant; no included incoming drishti adds a second planetary theme here.':'This theme comes from incoming drishti; there is no classical occupant setting a separate theme in the house.';
    }else{
      const a=HOUSE_INTERPRETATION_PLANETS[all[0]],b=HOUSE_INTERPRETATION_PLANETS[all[1]];
      dailyLife=scope+', '+context.setting+' may be useful places to observe how '+a.lens+' interacts with '+b.lens+'. Consider both needs before choosing a response.';
      combined='These influences suggest more than one priority, rather than a single good or bad result. Use '+a.support+' while also making room for '+b.support+'. The detailed planet notes explain the remaining influences.';
    }
    if(occupants.length&&incoming.length&&all.length>1)combined='Occupants describe the house’s immediate thematic focus; drishti adds another layer to that reading. '+combined;
  }
  const outer=rawOccupants.filter(i=>i>=7&&i<=9);
  if(outer.length)notes.push(readable(outer)+' '+(outer.length===1?'is':'are')+' shown as positional information, without classical Vedic effects in this model.');
  const excluded=rawIncoming.filter(i=>i>=7);
  if(excluded.length)notes.push('Incoming aspects from '+readable(excluded)+' are not interpreted by this classical seven-planet drishti model.');
  const retrograde=all.filter(i=>i>=2&&i<=6&&Array.isArray(positions[i])&&Number.isFinite(positions[i][1])&&positions[i][1]<0);
  if(retrograde.length)notes.push(readable(retrograde)+' '+(retrograde.length===1?'is':'are')+' retrograde. Reviewing an approach is offered as a reflection prompt; retrograde motion alone does not establish harm, delay, or failure.');
  const classifications=[];
  if(typeof planetaryPlacementStyle==='function')for(const i of all){
    if(i<=6&&Array.isArray(positions[i])&&positions[i].length>=2&&positions[i].every(Number.isFinite)){
      const style=planetaryPlacementStyle(i,positions[i],'sidereal');classifications.push({i,relation:style.relation});
    }
  }
  if(classifications.some(s=>s.relation==='enemy'))notes.push('An enemy-sign color describes natural sign-ruler friendship. It does not by itself establish that this house will produce an adverse event.');
  else if(classifications.some(s=>s.relation==='friend'||s.relation==='own'))notes.push('Friendly or own-sign colors describe one traditional relationship; they do not guarantee a favorable event.');
  if(rawOccupants.some(i=>rawIncoming.includes(i)))notes.push('A planet listed as both occupant and aspect source is counted once in the combined synthesis.');
  notes.push('This is an authored synthesis of traditional significations, not a quoted textual prediction. Dasha timing, house-lord strength, divisional charts, and yogas are not combined in this row.');
  return {occupantEffects,aspectEffects,dailyLife,combined,practice:context.action,notes};
}
module.exports={interpretHouseInfluences};
