/* Shared planet badges keep both wheel views visually consistent. */
function planetGlyph(index) { return ['☉','☾','☿','♀','♂','♃','♄','♅','♆','♇','☊','☋'][index]+'\uFE0E'; }
function planetBadgeMetrics(item, names, shortNames, compact, baseFont, measure, symbolOnly=false) {
  const text=symbolOnly?'':(compact?shortNames[item.i]:names[item.i])+(item.speed<0?' ℞':'')+(item.birth?' ◇':'');
  const diameter=symbolOnly?Math.max(24,baseFont*1.45):baseFont*1.72;
  const inset=symbolOnly?3:baseFont*.3,gap=baseFont*.5;
  return {text,diameter,inset,gap,w:Math.ceil(diameter+inset*2+(text?gap+measure(text):0)),h:Math.ceil(diameter+inset*2)};
}
function findFreePlanetBadge(w,h,occupied,cx,cy,inner,desired) {
  let best=null;
  for(let y=cy-inner+h/2+3;y<=cy+inner-h/2-3;y+=3)for(let x=cx-inner+w/2+3;x<=cx+inner-w/2-3;x+=3){
    if(Math.hypot(Math.abs(x-cx)+w/2,Math.abs(y-cy)+h/2)>inner-3)continue;
    const rect={x:x-w/2,y:y-h/2,w,h};
    if(occupied.some(o=>rect.x<o.x+o.w+2&&rect.x+w+2>o.x&&rect.y<o.y+o.h+2&&rect.y+h+2>o.y))continue;
    const score=Math.hypot(x-desired.x,y-desired.y);
    if(!best||score<best.score)best={p:{x,y},rect,score};
  }
  return best;
}
function drawPlanetIdentityKey(add,items,names,width,top,baseFont,describe,onSelect) {
  const rows=Math.ceil(items.length/2),step=Math.max(32,baseFont*2.3);
  add('text',{x:2,y:top+baseFont,class:'text-small'},undefined,'Planet key');
  items.forEach((item,index)=>{
    const x=index<rows?2:width/2+2,y=top+34+(index%rows)*step;
    const group=add('g',{'data-tooltip':describe(item),class:'cursor-interaction'});
    add('text',{x,y},group,planetGlyph(item.i)+' '+names[item.i]+(item.speed<0?' ℞':'')+(item.birth?' ◇':''));
    if(typeof onSelect==='function')group.addEventListener('click',()=>onSelect(item.i));
  });
}
function drawPlanetBadge(add,label,baseFont,tip,onSelect) {
  const motionColor=label.placement.motion==='retrograde'?'var(--pc-retrograde)':'var(--pc-direct)';
  const status={'data-motion':label.placement.motion,'data-relation':label.placement.relation};
  const group=add('g',{'data-tooltip':tip,'aria-label':tip,class:'cursor-interaction','data-planet-index':label.i,'data-planet-badge':label.key,...status});
  const bg=add('rect',{x:label.rect.x,y:label.rect.y,width:label.rect.w,height:label.rect.h,rx:label.birth?4:label.rect.h/2,class:'pc-label-bg','data-planet-label':label.key,...status},group);
  if(label.placement.relation==='enemy')bg.style.fill='var(--pc-enemy)';
  else if(['friend','own'].includes(label.placement.relation))bg.style.fill='var(--pc-friend)';
  if(label.selected){bg.style.stroke='var(--foreground)';bg.style.strokeWidth='1';bg.style.strokeOpacity='.55';}
  const badgeX=label.rect.x+label.inset+label.diameter/2;
  const disk=add('circle',{cx:badgeX,cy:label.p.y,r:label.diameter/2,class:'pc-motion-dot','data-label-motion':label.key,'aria-hidden':'true',...status},group);
  disk.style.fill=motionColor;disk.style.fillOpacity='.12';disk.style.stroke=motionColor;disk.style.strokeWidth='2';
  if(label.placement.motion==='retrograde')disk.style.strokeDasharray='4 2';
  add('text',{x:badgeX,y:label.p.y+baseFont*.34,'text-anchor':'middle',class:'pc-planet-glyph','data-planet-symbol':label.i,'aria-hidden':'true'},group,planetGlyph(label.i));
  add('text',{x:label.rect.x+label.inset+label.diameter+label.gap,y:label.p.y+baseFont*.34,'text-anchor':'start'},group,label.text);
  if(typeof onSelect==='function')group.addEventListener('click',()=>onSelect(label.i));
  return group;
}

/* Browser-native annotated zodiac wheel. House numbers are 1-based. */
function drawAnnotatedHouseWheel(host, config) {
  const {points,names,shortNames,signs,shortSigns,signGlyphs,houses}=config;
  const width=Math.round(host.getBoundingClientRect().width)||736;
  const mobile=width<=620;
  const baseFont=parseFloat(getComputedStyle(host).getPropertyValue('--font-size-base'))||14;
  const smallFont=baseFont*6/7;
  const compact=mobile||width<700;
  const sideMargin=mobile?0:Math.max(90,Math.min(110,(width-360)/2));
  const outer=mobile?width/2-9:width/2-sideMargin;
  const ringWidth=outer>=220?48:30;
  const inner=outer-ringWidth;
  const wheelHeight=mobile?width:outer*2+48;
  const legendStep=Math.max(30,baseFont*2.15);
  const cx=width/2,cy=wheelHeight/2;
  const selectedPlanet=config.selectedPlanet===null?null:Number.isInteger(config.selectedPlanet)&&config.selectedPlanet>=0&&config.selectedPlanet<points.length?config.selectedPlanet:0;
  const showPlanets=config.showPlanets!==false&&selectedPlanet!==null;
  const comparePoint=showPlanets&&Array.isArray(config.comparePoint)&&config.comparePoint.length>=2&&config.comparePoint.every(Number.isFinite)?config.comparePoint:null;
  const symbolOnly=inner<200;
  const keyHeight=symbolOnly&&showPlanets?40+Math.ceil((points.length+(comparePoint?1:0))/2)*Math.max(32,baseFont*2.3):0;
  const houseLegendTop=wheelHeight+keyHeight;
  const height=mobile?houseLegendTop+32+legendStep*6:wheelHeight;
  const system=config.system||'sidereal';
  const placement=(i,point)=>planetaryPlacementStyle(i,point,system);
  const houseNames=['Self','Resources','Communication','Home','Creativity','Daily life','Partnerships','Shared resources','Exploration','Career','Community','Inner life'];
  const houseAliases=['Self','Money','Mind','Home','Creation','Routine','Partners','Sharing','Learning','Career','Friends','Inner life'];
  const houseThemes=['Identity, appearance','Money, possessions, values','Learning, siblings, local travel','Family, roots, private life','Romance, children, enjoyment','Work, routines, health','Relationships, agreements','Shared assets, intimacy, transformation','Beliefs, higher learning, distant travel','Public role, reputation','Friends, groups, aspirations','Solitude, reflection, hidden matters'];
  const wrap=n=>((n%360)+360)%360;
  const cusps=houses.cusps.map(wrap);
  const rotation=/whole|\bW\b/i.test(houses.houseSystem||'')?cusps[0]:houses.ascendant;
  const polar=(lon,r)=>({x:cx+Math.cos((180-(lon-rotation))*Math.PI/180)*r,y:cy+Math.sin((180-(lon-rotation))*Math.PI/180)*r});
  const houseOf=lon=>{
    for(let i=0;i<12;i++)if(wrap(lon-cusps[i])<wrap(cusps[(i+1)%12]-cusps[i])-1e-8)return i+1;
    return 1;
  };
  const selectedHouse=Number.isInteger(config.selectedHouse)&&config.selectedHouse>=1&&config.selectedHouse<=12?config.selectedHouse:showPlanets?houseOf(points[selectedPlanet][0]):null;
  const selectedColor='var(--foreground)';
  const position=lon=>{
    const n=wrap(lon),minutes=Math.floor((n%30)*60+1e-7);
    return signs[Math.floor(n/30)]+' '+Math.floor(minutes/60)+'°'+String(minutes%60).padStart(2,'0')+'′';
  };
  const measureContext=document.createElement('canvas').getContext('2d');
  const family=getComputedStyle(host).fontFamily||'sans-serif';
  const measure=(text,small=false)=>{
    if(!measureContext)return text.length*(small?smallFont:baseFont)*.55;
    measureContext.font=(small?smallFont:baseFont)+'px '+family;
    return measureContext.measureText(text).width;
  };
  const NS='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(NS,'svg');
  svg.setAttribute('viewBox',`0 0 ${width} ${height}`);
  svg.setAttribute('height',String(height));
  svg.setAttribute('class','pc-chart pc-house-chart');
  svg.setAttribute('role','img');
  const pointDescription=(i,point)=>{
    const style=placement(i,point);
    return names[i]+' · '+position(point[0])+' · House '+houseOf(point[0])+' · '+style.motionText+' · '+style.relationshipText;
  };
  const summary=(config.chartLabel||'Planetary chart')+'. '+(houses.houseSystem||'')+' natal houses. '+(showPlanets?points.map((p,i)=>pointDescription(i,p)).join('; '):'Planet markers hidden')+(comparePoint?'. Birth · '+pointDescription(selectedPlanet,comparePoint):'')+'. Ascendant '+position(houses.ascendant)+'. Midheaven '+position(houses.midheaven)+'.';
  svg.setAttribute('aria-label',summary);
  const add=(tag,attrs,parent=svg,text)=>{
    const el=document.createElementNS(NS,tag);
    Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,String(v)));
    if(text!==undefined)el.textContent=text;
    parent.appendChild(el);return el;
  };
  const arc=(start,end,r)=>{
    const a=polar(start,r),b=polar(end,r),large=wrap(end-start)>180?1:0;
    return `M${cx},${cy} L${a.x},${a.y} A${r},${r} 0 ${large} 0 ${b.x},${b.y} Z`;
  };
  const houseData=cusps.map((cusp,i)=>{
    const span=wrap(cusps[(i+1)%12]-cusp),mid=wrap(cusp+span/2);
    const planets=showPlanets?points.map((p,k)=>houseOf(p[0])===i+1?names[k]:null).filter(Boolean):[];
    if(comparePoint&&houseOf(comparePoint[0])===i+1)planets.push('Birth '+names[selectedPlanet]);
    return {number:i+1,cusp,span,mid,tip:'House '+(i+1)+' · '+houseNames[i]+': '+houseThemes[i]+'. Cusp '+position(cusp)+'. '+(!showPlanets?'Planet markers hidden.':planets.length?'Planets: '+planets.join(', '):'No displayed planets.')};
  });
  if(selectedHouse!==null)add('path',{d:arc(cusps[selectedHouse-1],cusps[selectedHouse%12],inner),fill:selectedColor,'fill-opacity':'.07','pointer-events':'none'});
  for(let i=0;i<12;i++){
    const a=polar(i*30,outer),b=polar((i+1)*30,outer),c=polar((i+1)*30,inner),d=polar(i*30,inner);
    add('path',{d:`M${a.x},${a.y} A${outer},${outer} 0 0 0 ${b.x},${b.y} L${c.x},${c.y} A${inner},${inner} 0 0 1 ${d.x},${d.y} Z`,class:'pc-sector'});
    add('line',{x1:a.x,y1:a.y,x2:d.x,y2:d.y,class:'pc-structure'});
    const p=polar(i*30+15,(outer+inner)/2);
    if(compact||outer<220)add('text',{x:p.x,y:p.y+smallFont*.35,'text-anchor':'middle',class:'text-small'},svg,shortSigns[i]);
    else{
      add('text',{x:p.x,y:p.y-4,'text-anchor':'middle'},svg,signGlyphs[i]);
      add('text',{x:p.x,y:p.y+smallFont+1,'text-anchor':'middle',class:'text-small'},svg,signs[i]);
    }
  }
  [outer,inner].forEach(r=>add('circle',{cx,cy,r,class:'pc-structure'}));
  for(const house of houseData){
    const p=polar(house.cusp,inner);
    add('line',{x1:cx,y1:cy,x2:p.x,y2:p.y,class:'pc-structure'});
  }
  const occupied=[{x:cx-22,y:cy-12,w:44,h:24}];
  const overlap=(a,b,pad=3)=>a.x<b.x+b.w+pad&&a.x+a.w+pad>b.x&&a.y<b.y+b.h+pad&&a.y+a.h+pad>b.y;
  const houseLabelBounds=[];
  const numberRadius=Math.max(34,Math.min(55,inner*.32));
  for(const house of houseData){
    let best=null;
    const w=Math.max(14,measure(String(house.number),true)+2),h=smallFont+3;
    for(let lane=0;lane<4;lane++)for(const f of [0,-.16,.16]){
      const radius=Math.min(inner-17,numberRadius+lane*18);
      const p=polar(house.mid+house.span*f,radius),rect={x:p.x-w/2,y:p.y-h/2,w,h};
      const score=occupied.filter(o=>overlap(rect,o,1)).length*10000+lane*5+Math.abs(f)*15;
      if(!best||score<best.score)best={p,rect,score};
    }
    occupied.push(best.rect);houseLabelBounds.push(best.rect);
    const group=add('g',{'data-tooltip':house.tip});
    add('rect',{x:best.rect.x,y:best.rect.y,width:best.rect.w,height:best.rect.h,rx:3,fill:'var(--background)'},group);
    if(house.number===selectedHouse)add('rect',{x:best.rect.x,y:best.rect.y,width:best.rect.w,height:best.rect.h,rx:3,fill:selectedColor,'fill-opacity':'.17'},group);
    add('text',{x:best.p.x,y:best.p.y+smallFont*.34,'text-anchor':'middle',class:'text-small','data-house-number':house.number},group,String(house.number));
  }
  add('text',{x:cx,y:cy+smallFont*.34,'text-anchor':'middle',class:'text-small'},svg,'Earth');
  const axisData=[{name:'ASC',lon:houses.ascendant},{name:'MC',lon:houses.midheaven}];
  for(const axis of axisData){
    const p=polar(axis.lon,outer+3),q=polar(axis.lon,inner-6);
    add('line',{x1:p.x,y1:p.y,x2:q.x,y2:q.y,stroke:'var(--foreground)','stroke-width':1.5,'pointer-events':'none'});
    const label=polar(axis.lon,inner-24),w=measure(axis.name,true)+6,h=smallFont+6;
    const rect={x:label.x-w/2,y:label.y-h/2,w,h};occupied.push(rect);
    const group=add('g',{'data-tooltip':axis.name+' · '+position(axis.lon)});
    add('rect',{x:rect.x,y:rect.y,width:w,height:h,rx:2,fill:'var(--background)'},group);
    add('text',{x:label.x,y:label.y+smallFont*.34,'text-anchor':'middle',class:'text-small'},group,axis.name);
  }
  if(keyHeight){
    const keyItems=points.map((point,i)=>({i,speed:point[1],lon:point[0],birth:false}));
    if(comparePoint)keyItems.push({i:selectedPlanet,lon:comparePoint[0],speed:comparePoint[1],birth:true});
    drawPlanetIdentityKey(add,keyItems,names,width,wheelHeight,baseFont,item=>(item.birth?'Birth · ':'')+pointDescription(item.i,[item.lon,item.speed]),config.onSelectPlanet);
  }
  if(mobile){
    add('text',{x:0,y:houseLegendTop+smallFont,'text-anchor':'start',class:'text-small',fill:'var(--muted-foreground)'},svg,'House annotations');
    for(let i=0;i<12;i++){
      const col=i<6?0:1,row=i%6,x=col*(width/2)+2,y=houseLegendTop+32+row*legendStep;
      const available=width/2-8;
      let text=(i+1)+' · '+houseNames[i];
      if(measure(text)>available)text=(i+1)+' · '+houseAliases[i];
      const group=add('g',{'data-tooltip':houseData[i].tip});
      if(i+1===selectedHouse)add('line',{x1:x,y1:y+7,x2:x+Math.min(available,measure(text)),y2:y+7,stroke:selectedColor,'stroke-width':2},group);
      add('text',{x,y,'text-anchor':'start','data-house-callout':i+1},group,text);
    }
  } else {
    const left=[],right=[];
    for(const house of houseData){const p=polar(house.mid,outer+5);(p.x<cx?left:right).push({...house,anchor:p,idealY:p.y});}
    for(const [side,items] of [['left',left],['right',right]]){
      items.sort((a,b)=>a.idealY-b.idealY);
      const gap=Math.max(39,baseFont*2.7),low=24,high=wheelHeight-23;
      items.forEach((h,i)=>{h.y=Math.max(low+i*gap,h.idealY);if(i)h.y=Math.max(h.y,items[i-1].y+gap);});
      if(items.length&&items.at(-1).y>high){items.at(-1).y=high;for(let i=items.length-2;i>=0;i--)items[i].y=Math.min(items[i].y,items[i+1].y-gap);}
      for(const house of items){
        const isLeft=side==='left',textX=isLeft?3:width-3,textAnchor=isLeft?'start':'end';
        const edgeX=isLeft?cx-outer-15:cx+outer+15;
        const calloutWidth=sideMargin-20;
        const endX=isLeft?calloutWidth:width-calloutWidth;
        add('polyline',{points:`${house.anchor.x},${house.anchor.y} ${edgeX},${house.y} ${endX},${house.y}`,class:'pc-leader',fill:'none'});
        const group=add('g',{'data-tooltip':house.tip});
        const title='House '+house.number;
        let label=houseNames[house.number-1];if(measure(label)>calloutWidth)label=houseAliases[house.number-1];
        add('text',{x:textX,y:house.y-3,'text-anchor':textAnchor,class:'text-small','data-house-callout':house.number},group,title);
        add('text',{x:textX,y:house.y+baseFont,'text-anchor':textAnchor},group,label);
      }
    }
  }
  const anchorR=inner-10;
  const labels=[];
  const items=showPlanets?points.map((point,i)=>({i,key:'main-'+i,lon:point[0],speed:point[1],birth:false,placement:placement(i,point)})):[];
  if(comparePoint)items.push({i:selectedPlanet,key:'birth-'+selectedPlanet,lon:comparePoint[0],speed:comparePoint[1],birth:true,placement:placement(selectedPlanet,comparePoint)});
  items.sort((a,b)=>(b.i===selectedPlanet?1:0)-(a.i===selectedPlanet?1:0)||a.lon-b.lon);
  for(const item of items){
    const badge=planetBadgeMetrics(item,names,shortNames,compact,baseFont,measure,symbolOnly);
    const {w,h}=badge;
    let best=null;
    for(let lane=0;lane<9;lane++)for(let d=0;d<=180;d+=4)for(const sign of(d===0?[1]:[1,-1])){
      const r=(symbolOnly?inner-Math.hypot(w/2,h/2)-3:anchorR-h/2-6)-lane*(h+5)/2;if(r<24)continue;
      const p=polar(item.lon+d*sign,r),rect={x:p.x-w/2,y:p.y-h/2,w,h};
      const hits=occupied.filter(o=>overlap(rect,o)).length;
      const outside=Math.hypot(Math.abs(p.x-cx)+w/2,Math.abs(p.y-cy)+h/2)>inner-3;
      const score=hits*10000+(outside?20000:0)+d*1.1+lane*8;
      if(!best||score<best.score)best={p,rect,score};
    }
    if(best?.score>=10000)best=findFreePlanetBadge(w,h,occupied,cx,cy,inner,polar(item.lon,anchorR))||best;
    if(!best)continue;
    occupied.push(best.rect);labels.push({...item,...best,...badge,anchor:polar(item.lon,item.birth?anchorR-9:anchorR),selected:item.i===selectedPlanet});
  }
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const layoutKey=[width,houses.houseSystem,...cusps.map(c=>c.toFixed(4))].join(':');
  const previous=host.__pcHouseLayout?.key===layoutKey?host.__pcHouseLayout.positions:new Map();
  const animate=(el,key,from,to)=>{if(!reduced&&from!==undefined&&Math.abs(from-to)>.1)add('animate',{attributeName:key,from,to,dur:'.22s',fill:'remove'},el);};
  for(const label of labels){
    const prev=previous.get(label.key);
    const motionColor=label.placement.motion==='retrograde'?'var(--pc-retrograde)':'var(--pc-direct)';
    const tip=(label.birth?'Birth · ':'')+pointDescription(label.i,[label.lon,label.speed]);
    const status={'data-motion':label.placement.motion,'data-relation':label.placement.relation,'data-planet-marker':label.key,'data-tooltip':tip,'aria-label':tip};
    const line=add('line',{x1:label.anchor.x,y1:label.anchor.y,x2:label.p.x,y2:label.p.y,class:'pc-leader','data-planet-leader':label.key});
    if(label.selected){line.style.stroke='var(--foreground)';line.style.strokeOpacity='.6';}
    let point;
    if(label.birth){
      const x=label.anchor.x,y=label.anchor.y,r=7;
      point=add('polygon',{points:`${x},${y-r} ${x+r},${y} ${x},${y+r} ${x-r},${y}`,class:'pc-birth','data-birth-marker':'true',...status});
      point.style.fill='var(--background)';point.style.stroke=motionColor;
    }else{
      point=add('circle',{cx:label.anchor.x,cy:label.anchor.y,r:label.selected?6.5:5.5,class:'pc-point'+(label.selected?' pc-selected':''),...status});
      point.style.fill=motionColor;
    }
    if(prev){
      animate(line,'x1',prev.anchor.x,label.anchor.x);animate(line,'y1',prev.anchor.y,label.anchor.y);animate(line,'x2',prev.p.x,label.p.x);animate(line,'y2',prev.p.y,label.p.y);
      if(label.birth){if(!reduced)add('animateTransform',{attributeName:'transform',type:'translate',from:`${prev.anchor.x-label.anchor.x} ${prev.anchor.y-label.anchor.y}`,to:'0 0',dur:'.22s',fill:'remove'},point);}
      else{animate(point,'cx',prev.anchor.x,label.anchor.x);animate(point,'cy',prev.anchor.y,label.anchor.y);}
    }
  }
  for(const label of labels){
    const tip=(label.birth?'Birth · ':'')+pointDescription(label.i,[label.lon,label.speed]);
    const group=drawPlanetBadge(add,label,baseFont,tip,config.onSelectPlanet);
    const prev=previous.get(label.key);
    if(prev&&!reduced)add('animateTransform',{attributeName:'transform',type:'translate',from:`${prev.p.x-label.p.x} ${prev.p.y-label.p.y}`,to:'0 0',dur:'.22s',fill:'remove'},group);
  }
  host.replaceChildren(svg);
  host.__pcHouseLayout={key:layoutKey,positions:new Map(labels.map(l=>[l.key,{p:l.p,anchor:l.anchor}]))};
  return {svg,width,height,planetLabelBounds:labels.map(l=>l.rect),houseLabelBounds,houseOf,selectedHouse};
}
