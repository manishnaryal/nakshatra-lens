// All indices use the app's planet order. Varga inputs are Lahiri longitudes.
const classical=[0,1,2,3,4,5,6],grahas=[...classical,10,11],rulers=PLANET_STYLE_RULERS;
const cycle=n=>((n%12)+12)%12,sg=x=>Math.floor(mod(x)/30),arc=(x,y)=>Math.abs(delta(x,y));
const peaks=[10,33,165,357,298,95,200],minimum=[6.5,6,7,5.5,5,6.5,5];
function division(x,n){
  const s=sg(x),d=mod(x)%30,part=Math.floor(d*n/30),odd=s%2===0;
  switch(n){
    case 1:return s;
    case 2:return odd===(d<15)?4:3;
    case 3:return cycle(s+part*4);
    case 7:return cycle(s+(odd?0:6)+part);
    case 9:return cycle(s*9+part);
    case 10:return cycle(s+(odd?0:8)+part);
    case 12:return cycle(s+part);
    case 30:return odd?(d<5?0:d<10?10:d<18?8:d<25?2:6):(d<5?1:d<12?5:d<20?11:d<25?9:7);
  }
}
// Mehta, Ashtakvarga, p. 10. Each string lists counted places from
// Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn and lagna. a,b,c = 10,11,12.
const bindus=[
 '124789ab 36ab 124789ab 3569abc 569b 67c 124789ab 346abc',
 '3678ab 1367ab 23569ab 134578ab 1478abc 34579ab 356b 36ab',
 '569bc 2468ab 124789ab 13569abc 68bc 1234589b 124789ab 12468ab',
 '8bc 1234589bc 3569bc 3569b 589ab 1234589ab 34589ab 1234589b',
 '356ab 36b 12478ab 356b 6abc 68bc 14789ab 136ab',
 '1234789ab 2579b 12478ab 124569ab 123478ab 2569ab 356c 1245679ab',
 '12478ab 36b 356abc 689abc 56bc 6bc 356b 1346ab'
];
function ashtakavarga(p,asc){
  const from=[0,1,4,2,5,3,6].map(i=>sg(p[i][0])).concat(asc);
  const bav=bindus.map(line=>{
    const scores=Array(12).fill(0);
    line.split(' ').forEach((mask,k)=>{for(const digit of mask)scores[cycle(from[k]+parseInt(digit,13)-1)]++;});
    return scores;
  });
  return {bav,sav:rulers.map((_,s)=>bav.reduce((sum,b)=>sum+b[s],0))};
}
function functional(i,asc){
  const owned=rulers.map((_,k)=>rulers[cycle(asc+k)]===i?k+1:0).filter(Boolean);
  const owns=(...list)=>owned.some(h=>list.includes(h));
  const good=owns(5,9),hard=owns(3,6,11)||(!owns(1)&&owns(8)&&i>1);
  const role=owns(1)?'Lagna lord · benefic':good&&owns(4,7,10)?'Yoga karaka · benefic':good&&hard?'Mixed':good?'Benefic':hard?'Malefic':owns(4,7,10)?'Angular · mixed':'Neutral';
  return {owned,role};
}
const mansionThemes=[
 'start a small experiment','set clear limits','cut away distractions','nurture steady growth','explore alternatives','rebuild after disruption','return to a useful habit','offer practical care','notice hidden attachments',
 'honour family experience','allow time for enjoyment','make agreements explicit','practise a hands-on skill','refine the design','leave room for independence','focus on a single goal','build trust through consistency','use authority carefully',
 'trace a concern to its roots','stand up for a value','sustain a long commitment','listen before responding','coordinate with a group','allow private reflection','examine a strong conviction','be patient with deeper changes','help a transition go smoothly'
];
function describeGraha(i,p,asc){
  const [x,v]=p[i],s=sg(x),index=Math.floor(x*3/40),pada=Math.floor(x*3/10)%4+1;
  const relation=planetaryPlacementStyle(i,p[i],'sidereal').relation;
  const orb=[0,12,v<0?12:14,v<0?8:10,17,11,15][i],gap=arc(x,p[0][0]);
  const dignity=i>6?'Node':s===sg(peaks[i])?'Exalted':s===cycle(sg(peaks[i])+6)?'Debilitated':({friend:'Friendly',own:'Own',enemy:'Enemy',neutral:'Neutral'})[relation];
  return {i,s,h:cycle(s-asc)+1,relation,dignity,retro:v<0&&i<=6,combust:i>0&&gap<=orb,orb,gap,
    nak:VEDIC_NAKSHATRAS[index],pada,starLord:VEDIC_DASHA_LORDS[index%9].lord,theme:mansionThemes[index],...functional(i,asc)};
}
function shadbala(b,h){
  const p=b.sidereal,x=p.map(z=>z[0]),asc=sg(h.ascendant),phase=arc(x[1],x[0])/3;
  const obs=new Astronomy.Observer(+state.latitude,+state.longitude,0),time=new Date(b.utc);
  const local=b.utc+Number(state.longitude)*240000;
  const hour=((local%dayMs)+dayMs)%dayMs/3600000;
  const sunEvent=(dir,days)=>Astronomy.SearchRiseSet('Sun',obs,dir,time,days)?.date.getTime();
  const rise=sunEvent(1,-1.2),set=sunEvent(-1,-1.2);
  const day=rise>set,next=sunEvent(day?-1:1,1.2),last=day?rise:set;
  const normal=Number.isFinite(next)&&Number.isFinite(rise)&&Number.isFinite(set)&&next>last;
  const daylight=normal?day:hour>=6&&hour<18;
  const fraction=normal?(b.utc-last)/(next-last):((hour+6)%12)/12;
  const third=(daylight?[2,0,6]:[1,3,4])[Math.min(2,Math.floor(fraction*3))];
  const date=new Date(normal?rise+Number(state.longitude)*240000:local-(hour<6?dayMs:0));
  const week=[0,1,4,2,5,3,6],order=[6,5,4,0,3,2,1],weekday=week[date.getUTCDay()];
  const hora=order[(order.indexOf(weekday)+(daylight?0:12)+Math.floor(12*fraction))%7];
  const first=m=>week[new Date(Date.UTC(date.getUTCFullYear(),m,1)).getUTCDay()];
  const benefic=i=>[2,3,5].includes(i)||(i===1&&mod(x[1]-x[0])<180);
  function aspect(j,i){
    const a=mod(x[i]-x[j]),k=Math.floor(a/30),t=a/30-k;
    const weights=[0,0,15,45,30,0,60,45,30,15,0,0,0];
    for(const off of ({4:[3,7],5:[4,8],6:[2,9]}[j]||[]))weights[off]=60;
    return (weights[k]*(1-t)+weights[k+1]*t)*(benefic(j)?1:-1)/4;
  }
  // JPL approximate J2000 mean longitudes, rotated to the ecliptic of date.
  const T=(b.utc-Date.UTC(2000,0,1,12))/(36525*dayMs);
  const mean=[280.464572,0,252.250324,181.9791,-4.553432,34.396441,49.954244].map((base,i)=>
    mod(base+T*([35999.37245,0,149472.67411,58517.81539,19140.30268,3034.74613,1222.49362][i]+1.397)));
  function cheshta(i){
    const centre=mean[i<4?0:i],fast=mean[i<4?i:0];
    return arc(fast,centre+delta(centre,b.tropical[i][0])/2)/3;
  }
  return classical.map(i=>{
    const sign=sg(x[i]),d=x[i]%30,house=cycle(sign-asc);
    let place=60-arc(x[i],peaks[i])/3+[60,30,15][house%3];
    // Drekkana bala: male (Sun, Mars, Jupiter) 1st, neuter (Mercury, Saturn) 2nd, female (Moon, Venus) 3rd.
    if(Math.floor(d/10)===[0,2,1,2,0,0,1][i])place+=15;
    for(const n of [1,2,3,7,9,12,30]){
      const s=division(x[i],n),r=rulers[s];
      if((n===1||n===9)&&s%2===Number(i===1||i===3))place+=15;
      const temp=[1,2,3,9,10,11].includes(cycle(division(x[r],n)-s))?1:-1;
      const perm=PLANET_STYLE_FRIENDS[i].includes(r)?1:PLANET_STYLE_ENEMIES[i].includes(r)?-1:0;
      const mt=sign===[4,1,5,6,0,8,10][i]&&d>=[0,3,16,0,0,0,0][i]&&d<[20,30,20,15,12,10,20][i];
      place+=n===1&&mt?45:r===i?30:[1.875,3.75,7.5,15,22.5][temp+perm+2];
    }
    const mc=h.midheaven,ac=h.ascendant;
    const direction=60-arc(x[i],[mc,mc+180,ac,mc+180,mc,ac,ac+180][i])/3;
    const decl=Astronomy.Equator(names[i],time,obs,true,true).dec;
    const ayana=Math.min(60,Math.max(0,30+1.25*(i===2?Math.abs(decl):[1,6].includes(i)?-decl:decl)));
    const daylightScore=60-Math.abs(12-hour)*5;
    const kala=(i===2?60:[0,3,5].includes(i)?daylightScore:60-daylightScore)
      +(benefic(i)?phase:60-phase)*(i===1?2:1)+(third===i||i===5?60:0)
      +(first(0)===i?15:0)+(first(date.getUTCMonth())===i?30:0)+(weekday===i?45:0)+(hora===i?60:0)+ayana*(i===0?2:1);
    const motion=i===0?ayana:i===1?phase:cheshta(i);
    const values=[place,direction,kala,motion,[7,6,3,5,2,4,1][i]*60/7,classical.reduce((sum,j)=>sum+aspect(j,i),0)];
    return {values,total:values.reduce((a,b)=>a+b,0)/60,normal};
  });
}

// Selected low-risk practices adapted from the linked English edition, PDF pages.
const lalRules=[
 [0,2,6,'Offer coconut at a place of worship.'],[0,3,7,'Share a meal that includes rice.'],
 [1,6,14,'If appropriate, serve your father a glass of milk.'],
 [2,4,23,'Wear a silver chain you already own.'],[2,5,23,'Help with the care of cows.'],[2,6,24,'Begin a task with flowers in hand.'],
 [3,4,31,'Arrange routine roof maintenance if needed.'],
 [4,5,19,'Take a moment to honour your ancestors.'],[4,6,19,'Offer a prayer to Ganesha.'],[4,7,19,'Share sweets with a sister or daughter.'],[4,8,19,'Offer rice or chickpeas at a place of worship.'],[4,9,20,'Offer jaggery at a place of worship.'],
 [5,2,27,'Give to a charity within your means.'],[5,3,27,'Offer a prayer to Durga.'],[5,4,27,'Help an elder with an everyday task.'],[5,8,28,'Offer potatoes at a temple that accepts food.'],[5,10,29,'Offer almonds at a place of worship.'],
 [6,3,35,'Help care for three dogs through a shelter.'],[6,5,36,'Offer almonds at a temple and bring half back.'],[6,6,36,'Help a shelter care for a black dog.'],[6,7,36,'Support the care of a black cow.'],[6,8,36,'Keep a square piece of silver if you own one.'],
 [10,3,39,'Avoid ivory items at home.'],[10,4,39,'Wear a silver item you own.'],[10,6,40,'Practise kindness toward siblings.'],[10,8,40,'Keep a square piece of silver if available.'],
 [11,12,47,'Offer a prayer to Ganesha.']
].map(([i,h,page,text])=>({i,h,page,text,url:'https://www.astrosage.com/lalkitab/lalkitab.pdf#page='+page}));
function natalPatterns(n,p){
  const out=[],add=(title,ids,why,theme)=>out.push({title,ids,why,theme});
  if(n[0].s===n[2].s)add('Budha Aditya',[0,2],'Sun and Mercury share '+signs[n[0].s],'Communicating ideas with authority');
  if(cycle(n[5].s-n[1].s)%3===0)add('Gaja Kesari',[1,5],'Jupiter is angular from the Moon','Balancing emotional needs with perspective');
  for(const i of [2,3,4,5,6]){
    const g=n[i];
    if((g.h-1)%3===0&&['Exalted','Own'].includes(g.dignity))
      add(['Bhadra','Malavya','Ruchaka','Hamsa','Shasha'][i-2],[i],names[i]+' in H'+g.h+' · '+g.dignity,HOUSE_INTERPRETATION_PLANETS[i].lens);
  }
  for(const i of classical){
    const j=rulers[n[i].s];
    if(j>i&&rulers[n[j].s]===i)add('Parivartana',[i,j],names[i]+' and '+names[j]+' occupy each other’s signs','Links '+houseNames[n[i].h-1]+' and '+houseNames[n[j].h-1]);
  }
  const marsFrom=[['ascendant',n[4].h],['Moon',cycle(n[4].s-n[1].s)+1],['Venus',cycle(n[4].s-n[3].s)+1]].filter(a=>[1,2,4,7,8,12].includes(a[1]));
  if(marsFrom.length)add('Manglik dosha',[4],'Mars '+marsFrom.map(([label,h])=>'H'+h+' from '+label).join(', '),'Consider how disagreements are handled');
  if([10,11].some(k=>classical.every(i=>mod(p[i][0]-p[k][0])<=180)))add('Kala Sarpa axis',[10,11],'Seven planets within one nodal semicircle','Consider the balance between pursuit and release');
  return out;
}
let natalMemo;
function jyotishAnalysis(b,h,p,rows){
  const key=[b.utc,state.latitude,state.longitude].join('|'),asc=sg(h.ascendant);
  const describe=points=>Object.fromEntries(grahas.map(i=>[i,describeGraha(i,points,asc)]));
  if(natalMemo?.key!==key){
    const n=describe(b.sidereal);
    natalMemo={key,asc,n,...ashtakavarga(b.sidereal,asc),strength:shadbala(b,h),patterns:natalPatterns(n,b.sidereal),
      lal:lalRules.filter(r=>n[r.i].h===r.h),schedule:calculateVimshottari({birthUtcMs:b.utc,moonLongitude:b.sidereal[1][0]})};
  }
  const natal=state.view==='birth',active=findVimshottariPeriod(natalMemo.schedule,startMs+state.day*dayMs);
  const periods=natal||!active?[]:[active.major,active.subPeriod].filter(Boolean);
  const result={...natalMemo,b,h,natal,periods,g:natal?natalMemo.n:describe(p),rows};
  showInsights(result,b,h);
  return result;
}
function enrichHouse(row,c){
  const {g,n,natal,strength,periods}=c,h=row.house,s=cycle(c.asc+h-1),lord=rulers[s];
  const analysis=row.analysis,domain=HOUSE_INTERPRETATION_DOMAINS[h-1],ps=HOUSE_INTERPRETATION_PLANETS;
  const present=[...new Set([...row.occupants,...row.incoming])].filter(i=>g[i]);
  const timing=periods.filter(a=>present.includes(a.bodyIndex)||a.bodyIndex===lord||n[a.bodyIndex].h===h);
  const active=i=>timing.some(a=>a.bodyIndex===i);
  const obstacles=i=>[g[i].combust?'combust':'',g[i].dignity==='Debilitated'?'debilitated':'',g[i].relation==='enemy'?'enemy sign':''].filter(Boolean);
  const reviews=['','','check an earlier message','reconsider a shared preference','rework the order of tasks','revisit an assumption','renegotiate a deadline'];
  for(const item of [...analysis.occupantEffects,...analysis.aspectEffects]){
    const i=item.bodyIndex,a=g[i];
    const add=(text,tone='neutral')=>item.segments.push({text:' '+text,tone});
    if(i<=6){
      if(['Own','Friendly','Exalted'].includes(a.dignity))add(a.dignity+' sign may make '+ps[i].lens+' easier to express.','supportive');
      if(a.relation==='enemy')add('An enemy sign can add friction around '+ps[i].lens+'.','caution');
      if(a.dignity==='Debilitated')add('Debilitation calls for extra support with '+ps[i].lens+'.','strong-caution');
      if(a.combust)add('Combustion may put the Sun’s priorities ahead of '+ps[i].lens+'.','strong-caution');
      if(a.retro)add('Retrograde · '+reviews[i]+'.','caution');
      if(!natal)add('Natal bindus in '+signs[a.s]+' · '+c.bav[i][a.s]+'/8.');
    }
    add(a.nak+' · '+a.theme+'.');
    item.text=item.segments.map(x=>x.text).join('');
  }
  const clauses=[n[lord].h===h?names[lord]+' rules and occupies natal H'+h+', reinforcing '+domain.area+'.':'H'+h+' lord '+names[lord]+' in natal H'+n[lord].h+' links this area to '+HOUSE_INTERPRETATION_DOMAINS[n[lord].h-1].area+'.'];
  if(!natal)clauses.push(names[lord]+' now occupies H'+g[lord].h+'.');
  if(strength[lord].total<minimum[lord])clauses.push('Lower estimated natal strength suggests allowing more support for '+ps[lord].lens+'.');
  const candidates=[...new Set([...present,lord])];
  const weight=i=>(active(i)?4:0)+obstacles(i).length*2+(i===lord?1:0)+(g[i].retro?1:0)+(strength[i]?.total<minimum[i]?1:0);
  candidates.sort((a,b)=>weight(b)-weight(a));
  const primary=candidates[0],involved=candidates.filter(i=>present.includes(i));
  const ease=involved.filter(i=>['Exalted','Own','Friendly'].includes(g[i].dignity)&&!obstacles(i).length);
  const strain=involved.filter(i=>obstacles(i).length);
  const lens=ids=>ids.map(i=>names[i]+' ('+ps[i].lens+')').join(', ');
  if(ease.length&&strain.length)clauses.push('Lean on '+lens(ease)+' to balance the pressure around '+lens(strain)+'.');
  else if(strain.length)clauses.push('Leave extra time for '+lens(strain)+'.');
  else if(ease.length)clauses.push('Support comes from '+lens(ease)+'.');
  if(involved.length>1&&!ease.length&&!strain.length)clauses.push('Balance '+ps[involved[0]].lens+' with '+ps[involved[1]].lens+'.');
  const role=n[lord].role;
  clauses.push(names[lord]+' is '+(role.includes('benefic')||role==='Benefic'?'a functional benefic here, favouring steady development':role==='Malefic'?'a functional malefic here, drawing attention to competing demands':(/^[aeiou]/i.test(role)?'an ':'a ')+role.toLowerCase()+' influence here')+'.');
  if(timing.length===2)clauses.push('Both period lords connect to this house, making it a focus for this interval.');
  if(timing.length)clauses.push(timing.map(a=>{
    const i=a.bodyIndex;
    const reason=[i===lord?'rules this house':'',n[i].h===h?'occupies it at birth':'',row.incoming.includes(i)?'aspects it now':'',row.occupants.includes(i)?'transits it now':''].filter(Boolean);
    return a.lord+(a===periods[0]?' mahadasha':' antardasha')+' · '+reason.join(' and ');
  }).join('. ')+'.');
  if(h===7||h===10){
    const div=h===7?9:10,chartSign=division(c.b.sidereal[lord][0],div),chartAsc=division(c.h.ascendant,div);
    clauses.push('In D'+div+', '+names[lord]+' occupies '+signs[chartSign]+' in H'+(cycle(chartSign-chartAsc)+1)+', bringing in '+houseNames[cycle(chartSign-chartAsc)].toLowerCase()+'.');
  }
  const pattern=c.patterns.find(pattern=>pattern.ids.includes(lord));
  if(pattern)clauses.push(pattern.title+' · '+pattern.theme+'.');
  analysis.combined=clauses.join(' ');
  const review=involved.find(i=>g[i].retro);
  const emphasis=involved[0]??lord;
  const pair=HOUSE_INTERPRETATION_COMBINATIONS.find(r=>r.planets.every(i=>involved.includes(i)));
  const scenario=[
    'Someone may ask you to explain a personal choice','A family conversation may turn to a routine expense',
    'A message may need a follow-up','A repair or change at home may require coordination',
    'A creative project may compete with study time','A deadline may shift the order of routine tasks',
    'A partner may want to revisit an agreement','An unclear detail in shared paperwork may surface',
    'A mentor may offer a different learning path','A work review may raise questions about who owns a task',
    'A friend may ask for help on a group project','An unfinished commitment may cut into quiet time'
  ][h-1];
  analysis.dailyLife=scenario+'. '+(pair?'You may notice '+pair.daily+'. ':'')+
    (review!==undefined?'Take time to '+reviews[review]:strain.length?'Watch for '+ps[strain[0]].caution:'Try '+ps[emphasis].daily)+'.';
  analysis.notes=analysis.notes.filter(t=>t.includes('positional information'));
  row.remedies=getTraditionalPractices([primary]);
  const reason=[active(primary)?'active period lord':'',primary===lord?'house lord':row.occupants.includes(primary)?'occupant':'incoming aspect',...obstacles(primary),g[primary].retro?'retrograde':'',strength[primary]?.total<minimum[primary]?'below natal strength reference':''].filter(Boolean);
  for(const r of row.remedies)r.practice=reason.join(' · ')+'. '+r.practice;
  row.lal=c.lal.filter(r=>r.h===h);
}

function showInsights(c,b,h){
  const {g,n,asc,periods,natal}=c,host=get('insights');
  const open=new Set([...host.querySelectorAll('details[open]')].map(d=>d.dataset.key));
  host.hidden=false;
  host.replaceChildren();
  const el=(parent,tag,text,cls='')=>{
    const node=document.createElement(tag);node.className=cls;
    if(text!==undefined)node.textContent=text;
    parent.append(node);return node;
  };
  function section(key,title){
    const d=el(host,'details',undefined,'pc-reading-details');
    d.dataset.key=key;d.open=open.has(key);
    el(d,'summary',title,'cursor-interaction');
    return el(d,'div',undefined,'pc-reading-content text-small');
  }
  function table(parent,heads,rows){
    const t=el(el(parent,'div',undefined,'table-responsive'),'table',undefined,'table table-sm tabular-nums');
    const header=el(el(t,'thead'),'tr'),body=el(t,'tbody');
    for(const label of heads)el(header,'th',label).scope='col';
    for(const row of rows){
      const tr=el(body,'tr');
      row.forEach((v,k)=>{const cell=el(tr,k?'td':'th',v);if(!k)cell.scope='row';});
    }
  }
  function link(parent,label,url){
    const a=el(parent,'a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';
  }
  const rao='https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf';
  const head=el(host,'div',undefined,'viz-row');
  el(head,'strong',natal?'Natal factors':periods.length?periods.map((p,k)=>p.lord+(k?' antardasha':' mahadasha')).join(' · '):startMs+state.day*dayMs<c.schedule.birthUtcMs?'Before the birth date · no dasha period yet':'Outside the 120-year natal timeline');
  if(periods.length)el(head,'span','Until '+fmtDate.format(new Date(periods.at(-1).visibleEndMs))+' UTC','text-small');
  const status=a=>[a.dignity,a.retro?'℞':'',a.combust?'Combust '+a.gap.toFixed(1)+'°':''].filter(Boolean).join(' · ');
  if(periods.length){
    const d=section('timing','Dasha and transit links');
    table(d,['Period lord','Natal','Transit','Drishti now','Focus'],periods.map(({bodyIndex:i})=>[names[i],'H'+n[i].h+' · '+status(n[i]),'H'+g[i].h+' · '+status(g[i]),c.rows.find(r=>r.bodyIndex===i)?.targetHouses.map(k=>'H'+k).join(', ')||'Omitted',g[i].theme]));
    el(d,'div','House readings flag a period lord when it rules the house, occupies it at birth or now, or casts a current aspect. Repeated links are prompts for reflection.');
  }
  const factors=section('factors',(natal?'Natal':'Transit')+' dignity, combustion and nakshatras');
  table(factors,['Graha','Placement','Condition','Functional role · houses ruled','Nakshatra · pada · lord','Reflection'],grahas.map(i=>{
    const a=g[i];return [names[i],signs[a.s]+' · H'+a.h,status(a),i>6?'—':a.role+' · '+a.owned.map(h=>'H'+h).join(', '),a.nak+' '+a.pada+' · '+a.starLord,a.theme];
  }));
  el(factors,'div','Functional roles use the natal ascendant. H1 takes priority. H5/9 favour support and confer yoga karaka with H4/7/10. H3/6/11 and non-luminary H8 suggest friction. Conflicting and angular-only roles are mixed. Nodes have no assigned lordship.');
  el(factors,'div','Combustion uses separation from the Sun up to Moon 12°, Mercury 14° (℞ 12°), Venus 10° (℞ 8°), Mars 17°, Jupiter 11°, Saturn 15°. Sign dignity and natural friendships are separate.');
  link(factors,'Rao · signs, divisions and lordship',rao);
  const power=section('strength','Shadbala · estimated natal strength');
  table(power,['Graha','Sthana','Dig','Kala','Cheshta','Naisargika','Drik','Rupas','Reference'],c.strength.map(({values,total},i)=>[names[i],...values.map(v=>v.toFixed(1)),total.toFixed(2),minimum[i]]));
  el(power,'div','Position, direction, time, motion, natural strength and aspects are in virupas. 60 virupas = 1 rupa. Capacity and favourable outcomes are different concepts.');
  el(power,'div','Estimate using seven vargas, angular distance, local mean solar time, lunar phase, declination, sunrise weekday and planetary hour. Year and month lords use the first civil day. Motion uses the angular distance between the fast reference and the midpoint of mean and true longitude, with solar declination and lunar phase for the lights. Aspects use interpolated quarter weights, with full strength for the special aspects of Mars, Jupiter and Saturn. Planetary war is omitted.'+(c.strength[0].normal?'':' Polar fallback uses 06–18 local mean solar hours.'));
  link(power,'Shadbala components and reference levels','https://jatakaveda.com/library/study/shadbala/');
  link(power,'JPL · approximate mean longitudes','https://ssd.jpl.nasa.gov/planets/approx_pos.html');
  const scores=section('points','Ashtakavarga · natal bindus by sign');
  const sum=a=>a.reduce((x,y)=>x+y,0);
  table(scores,['Sign',...classical.map(i=>shortNames[i]),'Total'],rulers.map((_,k)=>{
    const s=cycle(asc+k);return ['H'+(k+1)+' · '+shortSigns[s],...c.bav.map(line=>line[s]),c.sav[s]];
  }).concat([['Total',...c.bav.map(sum),sum(c.sav)]]));
  el(scores,'div','Raw Bhinnashtakavarga uses seven planets and the ascendant as contributors. Higher bindus traditionally suggest easier passage for that planet. Sarvashtakavarga totals all seven rows before reductions.');
  link(scores,'Mehta · contribution tables, p. 10','https://storage.yandexcloud.net/j108/library/lahxrclh/M.S._Mehta_-_Ashtakvarga_-_concept_%26_application.pdf#page=10');
  const charts=section('vargas','D9 Navamsha and D10 Dashamsha · birth charts');
  const cells=el(charts,'div',undefined,'viz-grid');
  for(const div of [9,10]){
    const box=el(cells,'div'),start=division(h.ascendant,div);
    el(box,'strong',div===9?'D9 · commitments':'D10 · professional life');
    table(box,['House','Sign','Grahas'],rulers.map((_,k)=>{
      const s=cycle(start+k);
      return [k===0?'H1 · ASC':'H'+(k+1),signs[s],grahas.filter(i=>division(b.sidereal[i][0],div)===s).map(i=>names[i]).join(', ')||'—'];
    }));
  }
  el(charts,'div','D9 uses successive 3°20′ divisions beginning with Aries. D10 uses 3° divisions starting from the sign itself for odd signs and the ninth from it for even signs. The rising division is sensitive to birth time.');
  const patterns=section('patterns','Yoga and dosha checks · '+c.patterns.length+' natal matches');
  if(c.patterns.length)table(patterns,['Pattern','Placement','Theme'],c.patterns.map(a=>[a.title,a.why,a.theme]));
  el(patterns,'div','Screens for Budha Aditya, Gaja Kesari, five Mahapurusha yogas, sign exchange, Manglik (H1/2/4/7/8/12 from ascendant, Moon or Venus) and Kala Sarpa. These are initial placement checks. Exceptions and cancellation rules vary by school and are excluded.');
  el(patterns,'div','Dosha checks such as Manglik are not grounds for marriage or relationship decisions and are not medical, financial, legal or relationship advice.');
  const practices=section('lal','Remedy selection · '+c.lal.length+' Lal Kitab matches');
  el(practices,'div','Remedies are optional cultural practices for reflection. They are not medical, financial, legal or relationship advice and do not replace a qualified professional.');
  el(practices,'div','One optional Vedic practice per house. The app ranks occupants, drishti sources and the house lord by period link (+4), combustion, debilitation and enemy sign (+2 each), lordship, retrograde motion and below-reference natal strength (+1 each). This ordering is an editorial choice.');
  el(practices,'div','Separate Lal Kitab matches use '+lalRules.length+' selected natal placement rules adapted to whole-sign houses. These are optional cultural practices. No full Lal Kitab assessment or outcome is implied.');
  for(const rule of c.lal)link(practices,names[rule.i]+' · H'+rule.h+' · '+rule.text+' (p. '+rule.page+')',rule.url);
  link(practices,'Lal Kitab · English reference','https://www.astrosage.com/lalkitab/lalkitab.pdf');
}

