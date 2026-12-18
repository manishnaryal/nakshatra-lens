/* House-first overview. Themes describe a traditional interpretive vocabulary,
 * not predictions, causal claims, or numerical strength scores. */
function renderHouseOverview(container, config) {
  const positions=config.positions||[],names=config.names||[];
  const cusps=config.houses?.cusps;
  if(!container||!Array.isArray(cusps)||cusps.length!==12||cusps.some(v=>!Number.isFinite(v)))throw Error('The house overview needs twelve valid natal house cusps.');
  const labels=['Self / life','Money / values','Communication','Home / property','Creativity / education','Work / health','Relationships','Shared resources','Higher education / travel','Career','Friends / gains','Rest / inner life'];
  const focuses=['Self and life','Money and values','Communication','Home and property','Creativity and education','Work and health','Relationships','Shared resources','Higher education and travel','Career','Friends and gains','Rest and inner life'];
  const signs=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  const mod=n=>((n%360)+360)%360;
  const houseOf=longitude=>{
    for(let i=0;i<12;i++)if(mod(longitude-cusps[i])<mod(cusps[(i+1)%12]-cusps[i]))return i+1;
    return 1;
  };
  const rows=Array.from({length:12},(_,i)=>({house:i+1,label:labels[i],occupants:[],incoming:[],impact:''}));
  positions.forEach((point,i)=>{const longitude=Array.isArray(point)?point[0]:point;if(Number.isFinite(longitude))rows[houseOf(longitude)-1].occupants.push(i);});
  for(const aspect of config.aspects||[]){
    if(!Number.isInteger(aspect.bodyIndex)||aspect.bodyIndex<0||aspect.bodyIndex>6)continue;
    for(const target of aspect.targetHouses||[]){
      if(Number.isInteger(target)&&target>=1&&target<=12&&!rows[target-1].incoming.includes(aspect.bodyIndex))rows[target-1].incoming.push(aspect.bodyIndex);
    }
  }
  for(const row of rows){
    row.incoming.sort((a,b)=>a-b);
    row.analysis=interpretHouseInfluences({house:row.house,occupants:row.occupants,incoming:row.incoming,positions,system:config.system||'sidereal',view:config.view||'transit'});

    row.remedies=getTraditionalPractices([...row.occupants,...row.incoming]);
    if(config.insights)enrichHouse(row,config.insights);
    row.impact=row.analysis.dailyLife;
  }
  const create=(tag,className,text)=>{const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;};
  const previousOpen=new Map([...container.querySelectorAll('details[data-house-section]')].map(node=>[node.dataset.houseSection,node.open]));
  const wrapper=create('div','table-responsive'),table=create('table','table table-sm pc-house-table');
  table.setAttribute('aria-label','House occupants, incoming drishti, individual planetary effects, combined daily-life interpretations, and optional traditional remedies');
  const note=create('div','text-small text-muted','Traditional themes, not predictions or guaranteed remedies, and not medical, financial, legal or relationship advice. Readings use interpretive rules. Strength measures capacity, not the likelihood of an event. Outer planets are listed, but interpretations use the nine grahas.');
  note.dataset.houseOverviewNote='';
  const columns=create('colgroup');
  for(const name of ['house','occupants','incoming','effects','interpretation','remedies'])columns.appendChild(create('col','pc-column-'+name));
  table.appendChild(columns);
  const head=create('thead'),header=create('tr');
  for(const title of ['House','Current occupants','Incoming drishti','Occupant & drishti effects','Combined influence & daily life','Vedic remedies']){
    const th=create('th','',title);th.scope='col';
    if(title==='Vedic remedies')th.appendChild(create('div','text-small text-muted','Additional practical response below the divider'));
    header.appendChild(th);
  }
  head.appendChild(header);table.appendChild(head);
  const tbody=create('tbody'),buttons=[],elements=[];
  let selected=Number.isInteger(config.selectedHouse)&&config.selectedHouse>=1&&config.selectedHouse<=12?config.selectedHouse:null;
  function selectHouse(house){
    selected=house;
    for(let i=0;i<elements.length;i++){elements[i].classList.toggle('pc-house-active',i+1===house);buttons[i].setAttribute('aria-pressed',String(i+1===house));}
    if(typeof config.onSelectHouse==='function')config.onSelectHouse(house);
  }
  function planetText(i){return (names[i]||('Body '+i))+(Array.isArray(positions[i])&&positions[i][1]<0?' ℞':'');}
  function placementStyle(i){
    if(typeof planetaryPlacementStyle==='function')return planetaryPlacementStyle(i,positions[i],config.system||'sidereal');
    const retrograde=Array.isArray(positions[i])&&positions[i][1]<0;
    return {motion:retrograde?'retrograde':'direct',relation:'neutral',motionText:retrograde?'Retrograde':'Direct',relationshipText:''};
  }
  function planetTooltip(i,style,incoming){
    const point=positions[i],longitude=Array.isArray(point)?point[0]:point;
    if(!Number.isFinite(longitude))return planetText(i);
    const normalized=mod(longitude),minutes=Math.floor((normalized%30)*60+1e-8);
    let tooltip=(names[i]||('Body '+i))+' · '+signs[Math.floor(normalized/30)]+' '+Math.floor(minutes/60)+'°'+String(minutes%60).padStart(2,'0')+'′ · '+style.motionText;
    if(style.relationshipText)tooltip+=' · '+style.relationshipText;
    if(incoming)tooltip+=' · Sign relationship follows this planet’s occupied sign, not the receiving house.';
    return tooltip;
  }
  function fillPlanets(cell,indices,incoming=false){
    if(!indices.length){cell.textContent='None';return;}
    for(const i of indices){
      const style=placementStyle(i),entry=create('div','text-small pc-planet-entry'),dot=create('span','pc-motion-dot');
      entry.dataset.planetIndex=String(i);
      for(const element of [entry,dot]){element.dataset.motion=style.motion;element.dataset.relation=style.relation;}
      dot.setAttribute('aria-hidden','true');
      entry.setAttribute('data-tooltip',planetTooltip(i,style,incoming));
      entry.append(dot,create('span','pc-planet-name',planetText(i)));cell.appendChild(entry);
    }
  }
  function sourceLink(label,url){const link=create('a','',label);link.href=url;link.target='_blank';link.rel='noopener';return link;}
  function section(label,text,kind){const block=create('div','pc-reading-block');if(kind)block.dataset.readingKind=kind;block.append(create('div','pc-reading-label',label),create('div','',text));return block;}
  function disclosure(row,kind,label){
    const details=create('details','pc-reading-details');details.dataset.houseSection=row.house+':'+kind;
    details.open=previousOpen.has(details.dataset.houseSection)?previousOpen.get(details.dataset.houseSection):kind==='effects'&&previousOpen.has(row.house+':reading')?previousOpen.get(row.house+':reading'):['effects','reading'].includes(kind);
    const summary=create('summary','cursor-interaction',label);details.appendChild(summary);
    const content=create('div','pc-reading-content');details.appendChild(content);
    return {details,content};
  }
  function effects(host,title,items,emptyText,kind){
    const block=create('div','pc-reading-block');block.dataset.readingKind=kind;block.appendChild(create('div','pc-reading-label',title));
    if(!items.length)block.appendChild(create('div','',emptyText));
    for(const item of items){
      const line=create('div','pc-effect');line.dataset.effectPlanet=String(item.bodyIndex);
      if(Array.isArray(item.segments)&&item.segments.length){
        for(const segment of item.segments){
          const tone=['neutral','supportive','caution','strong-caution'].includes(segment.tone)?segment.tone:'neutral';
          const span=create('span','pc-effect-'+tone,segment.text);span.dataset.effectTone=tone;line.appendChild(span);
        }
      }else line.textContent=item.text;
      block.appendChild(line);
    }
    host.appendChild(block);
  }
  const readingDetails=[];
  for(const row of rows){
    const tr=create('tr',row.house===selected?'pc-house-active':'');tr.dataset.house=String(row.house);
    const houseCell=create('th');houseCell.scope='row';
    const button=create('button','btn btn-ghost','H'+row.house);button.type='button';button.setAttribute('aria-label','Select house '+row.house+': '+row.label);button.setAttribute('aria-pressed',String(row.house===selected));button.addEventListener('click',()=>selectHouse(row.house));
    houseCell.append(button,create('div','pc-house-name',row.label));
    const occupiedCell=create('td'),incomingCell=create('td'),effectsCell=create('td','text-small'),interpretationCell=create('td','text-small'),remedyCell=create('td','text-small');
    occupiedCell.dataset.column='occupants';incomingCell.dataset.column='incoming';effectsCell.dataset.column='effects';interpretationCell.dataset.column='interpretation';remedyCell.dataset.column='remedies';
    fillPlanets(occupiedCell,row.occupants);fillPlanets(incomingCell,row.incoming,true);
    const individual=disclosure(row,'effects','Planet effects');
    effects(individual.content,'Occupant effects',row.analysis.occupantEffects,'No interpreted occupant. An empty house does not mean this part of life is inactive.','occupants');
    effects(individual.content,'Incoming drishti effects',row.analysis.aspectEffects,'No classical incoming drishti in this snapshot.','incoming');
    effectsCell.appendChild(individual.details);readingDetails.push(individual.details);
    const reading=disclosure(row,'reading','Life interpretation');
    const combined=section('Combined influence',row.analysis.combined,'combined');
    for(const text of row.analysis.notes||[])if(!text.startsWith('This is an authored synthesis'))combined.appendChild(create('div','text-muted',text));
    reading.content.append(combined,section(config.view==='birth'?'Day-to-day patterns':'Day-to-day possibilities',row.analysis.dailyLife,'daily'));
    interpretationCell.appendChild(reading.details);readingDetails.push(reading.details);
    const mainRemedies=create('div','pc-reading-content pc-remedy-primary');mainRemedies.dataset.responseKind='vedic';mainRemedies.setAttribute('aria-label','Vedic remedies');
    if(row.remedies.length){
      const citations=disclosure(row,'remedies','Sources and optional hymns');
      const seenSources=new Set();
      for(const remedy of row.remedies){
        const block=section(names[remedy.bodyIndex],remedy.practice);block.dataset.practicePlanet=String(remedy.bodyIndex);mainRemedies.appendChild(block);
        if(!seenSources.has(remedy.sourceUrl)){citations.content.appendChild(sourceLink(remedy.sourceLabel,remedy.sourceUrl));seenSources.add(remedy.sourceUrl);}
        citations.content.appendChild(sourceLink(names[remedy.bodyIndex]+' · Navagraha hymn, verse '+remedy.hymnVerse,remedy.hymnUrl));
      }
      mainRemedies.appendChild(citations.details);
    }else mainRemedies.appendChild(create('div','text-muted','No planet-specific practice selected.'));
    for(const rule of row.lal||[]){
      mainRemedies.append(section('Lal Kitab · natal '+names[rule.i],rule.text),sourceLink('House rule · p. '+rule.page,rule.url));
    }
    const additional=create('div','pc-practical-response',row.analysis.practice);additional.dataset.responseKind='practical';additional.setAttribute('aria-label','Additional practical response');
    remedyCell.append(mainRemedies,create('hr'),additional);
    tr.append(houseCell,occupiedCell,incomingCell,effectsCell,interpretationCell,remedyCell);tbody.appendChild(tr);elements.push(tr);buttons.push(button);
  }
  const toolbar=create('div','viz-row'),expand=create('button','btn btn-ghost',readingDetails.every(d=>d.open)?'Collapse all interpretations':'Expand all interpretations');expand.type='button';
  expand.addEventListener('click',()=>{const open=readingDetails.some(d=>!d.open);for(const d of readingDetails)d.open=open;expand.textContent=open?'Collapse all interpretations':'Expand all interpretations';});toolbar.appendChild(expand);
  const tones=create('div','viz-row text-small');tones.setAttribute('aria-label','Interpretation color key');tones.setAttribute('data-tooltip','Colors distinguish constructive themes from cautions in the wording. They do not calculate planetary strength or the severity of a future event.');
  for(const [tone,label] of [['supportive','Supportive'],['caution','Caution'],['strong-caution','Stronger caution']])tones.appendChild(create('span','pc-effect-'+tone,label));
  toolbar.appendChild(tones);
  for(const details of readingDetails)details.addEventListener('toggle',()=>{expand.textContent=readingDetails.every(d=>d.open)?'Collapse all interpretations':'Expand all interpretations';});
  const sources=create('details','pc-reading-details text-small'),sourceBody=create('div','pc-reading-content');sources.append(create('summary','cursor-interaction','Reading method and remedy sources'),sourceBody);
  sourceBody.append(create('div','','Daily-life examples and practical responses are this app’s interpretation of traditional house and planet themes, not verbatim textual predictions.'),create('div','','The remedies are optional devotional or charitable practices associated with the planets shown, not a diagnosis that a remedy is needed.'),sourceLink('House significations · Rao §7.2','https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf#page=79'),sourceLink('Planet significations · Rao, Table 16','https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf#page=94'),sourceLink('Optional practices · Rao §34.3, printed p. 453','https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf#page=465'),sourceLink('Stotra discussion · Rao §34.4, printed p. 454','https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf#page=466'),sourceLink('Navagraha Stotra · verses 1–9','https://sanskritdocuments.org/doc_z_misc_navagraha/navanew.html'),create('div','','The practice list is from a modern Jyotish textbook; the linked hymn is a traditional devotional text. Selected Lal Kitab practices follow natal house placements only.'),sourceLink('Lal Kitab · edition and interpretive-method description','https://www.overdrive.com/media/9532912/lal-kitab'));
  table.appendChild(tbody);wrapper.appendChild(table);container.replaceChildren(toolbar,wrapper,note,sources);
  return {table,rows,selectHouse,get selectedHouse(){return selected;}};
}
