/* Native date slider companion: proportional months, Monday sub-ticks, and
 * touch/keyboard-friendly week starts for the selected month. No network. */
function mountPlanetaryDateTicks(container, options) {
  const {startMs,count,onSelectDay}=options;
  if(!container||!Number.isFinite(startMs)||!Number.isInteger(count)||count<2)throw Error('Date ticks need a container and a valid daily date range.');
  if(container.__pcDateTicks)container.__pcDateTicks.destroy();
  const dayMs=86400000,lastDay=count-1;
  const monthNames=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const monthFormat={format:date=>monthNames[date.getUTCMonth()]};
  const monthYearFormat={format:date=>monthNames[date.getUTCMonth()]+' '+date.getUTCFullYear()};
  const fullFormat=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const clamp=day=>Math.max(0,Math.min(lastDay,Math.round(Number(day)||0)));
  const dateAt=day=>new Date(startMs+day*dayMs);
  const dayAt=ms=>Math.round((ms-startMs)/dayMs);
  const months=[];
  const firstDate=dateAt(0),lastDate=dateAt(lastDay);
  for(let year=firstDate.getUTCFullYear();year<=lastDate.getUTCFullYear();year++)for(let month=0;month<12;month++){
    const from=dayAt(Date.UTC(year,month,1,firstDate.getUTCHours(),firstDate.getUTCMinutes(),firstDate.getUTCSeconds()));
    const until=dayAt(Date.UTC(year,month+1,1,firstDate.getUTCHours(),firstDate.getUTCMinutes(),firstDate.getUTCSeconds()));
    if(until>0&&from<=lastDay)months.push({from:Math.max(0,from),until:Math.min(count,until),year,month});
  }
  const weeks=[];
  for(let day=0;day<count;day++)if(dateAt(day).getUTCDay()===1)weeks.push(day);
  let selectedDay=clamp(options.selectedDay),width=0,destroyed=false,previousMarkerX=null;
  let renderController=null;
  const listen=(el,event,handler)=>el.addEventListener(event,handler,{signal:renderController.signal});
  const wrapper=document.createElement('div');
  wrapper.className='pc-date-ticks';wrapper.style.display='grid';wrapper.style.gap='calc(var(--font-size-base) * .5)';
  const plot=document.createElement('div');
  plot.style.minWidth='0';plot.style.width='100%';
  const label=document.createElement('span');label.className='text-small text-muted';
  const weekRow=document.createElement('div');weekRow.className='viz-row';weekRow.setAttribute('role','group');
  wrapper.append(plot,label,weekRow);container.replaceChildren(wrapper);

  function choose(day){
    if(destroyed)return;
    update(day);
    if(typeof onSelectDay==='function')onSelectDay(selectedDay);
  }
  function draw(){
    if(destroyed)return;
    if(renderController)renderController.abort();
    renderController=new AbortController();
    const measured=Math.round(container.getBoundingClientRect().width);
    const nextWidth=measured>0?measured:(width||320);
    if(nextWidth!==width)previousMarkerX=null;
    width=nextWidth;
    const font=parseFloat(getComputedStyle(container).getPropertyValue('--font-size-base'))||14;
    const scale=font/14,plotHeight=78*scale;
    const padding=Math.max(10,font*.8),usable=Math.max(1,width-2*padding);
    const x=day=>padding+(day/lastDay)*usable;
    const selectedMonth=months.find(m=>selectedDay>=m.from&&selectedDay<m.until)||months[months.length-1];
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox',`0 0 ${width} ${plotHeight}`);svg.setAttribute('height',String(plotHeight));svg.setAttribute('width','100%');
    svg.style.display='block';svg.style.overflow='visible';svg.classList.add('pc-month-ruler','cursor-interaction');
    svg.setAttribute('role','img');
    svg.setAttribute('aria-label','Month and week date ruler, '+firstDate.getUTCFullYear()+' through '+lastDate.getUTCFullYear()+'. Large ticks mark month starts; small ticks mark Mondays. Use the date slider for keyboard navigation, or the week buttons below.');
    const add=(tag,attrs,parent=svg,text)=>{const el=document.createElementNS(ns,tag);for(const [key,value]of Object.entries(attrs))el.setAttribute(key,String(value));if(text!==undefined)el.textContent=text;parent.appendChild(el);return el;};
    const txt=(atX,atY,text,attrs={})=>add('text',{x:atX,y:atY*scale,fill:'var(--muted-foreground)','font-size':'var(--font-size-base)','font-family':'inherit',...attrs},svg,text);
    const bandStart=x(selectedMonth.from),bandEnd=x(Math.min(lastDay,selectedMonth.until));
    add('rect',{x:bandStart,y:21*scale,width:Math.max(1,bandEnd-bandStart),height:39*scale,fill:'var(--viz-series-1)','fill-opacity':'.10','pointer-events':'none'});
    add('line',{x1:padding,y1:58*scale,x2:width-padding,y2:58*scale,stroke:'var(--border)','stroke-width':1,'pointer-events':'none'});

    for(const m of months){
      if(m.month===0||m===months[0])txt(x(m.from),13,String(m.year),{'text-anchor':'start',class:'text-small','data-year-label':m.year});
    }
    const monthStarts=new Set(months.map(m=>m.from));
    for(const day of weeks){
      if(monthStarts.has(day))continue;
      const g=add('g',{'data-pc-day':day,'data-tooltip':'Week starts '+fullFormat.format(dateAt(day)),'data-week-tick':day});
      add('line',{x1:x(day),y1:51*scale,x2:x(day),y2:58*scale,stroke:'var(--muted-foreground)','stroke-opacity':'.55','stroke-width':1},g);
    }
    for(const m of months){
      const g=add('g',{'data-pc-day':m.from,'data-tooltip':monthYearFormat.format(dateAt(m.from))+' · jump to month start','data-month-tick':m.from});
      add('line',{x1:x(m.from),y1:40*scale,x2:x(m.from),y2:58*scale,stroke:'var(--muted-foreground)','stroke-width':1},g);
    }
    // Keep the selected month visible, then add regularly spaced three-letter
    // labels only where their measured-width estimates fit. Text never shrinks.
    const minimumGap=Math.max(26,font*2);
    const averageWidth=usable/months.length;
    const stride=Math.max(1,Math.ceil(minimumGap/averageWidth));
    const selectedIndex=months.indexOf(selectedMonth);
    const priorities=[selectedIndex,...months.map((_,i)=>i).filter(i=>i%stride===0)];
    const placed=[];
    for(const index of priorities){
      if(placed.some(p=>p.index===index))continue;
      const m=months[index],center=x((m.from+Math.min(lastDay,m.until))/2);
      const halfWidth=font*1.08;
      if(center-halfWidth<0||center+halfWidth>width)continue;
      if(placed.some(p=>Math.abs(p.center-center)<minimumGap))continue;
      placed.push({index,center});
    }
    for(const {index,center}of placed.sort((a,b)=>a.index-b.index)){
      const m=months[index];
      txt(center,34,monthFormat.format(dateAt(m.from)),{'text-anchor':'middle',fill:'var(--foreground)','data-pc-day':m.from,'data-month-label':index,'data-tooltip':monthYearFormat.format(dateAt(m.from))});
    }
    const markerX=x(selectedDay);
    const marker=add('circle',{cx:markerX,cy:68*scale,r:3.5,fill:'var(--viz-series-1)','data-tooltip':fullFormat.format(dateAt(selectedDay)),'pointer-events':'none'});
    if(previousMarkerX!==null&&previousMarkerX!==markerX&&!matchMedia('(prefers-reduced-motion: reduce)').matches)add('animate',{attributeName:'cx',from:previousMarkerX,to:markerX,dur:'.18s',fill:'remove'},marker);
    previousMarkerX=markerX;
    listen(svg,'click',event=>{
      const marked=event.target.closest('[data-pc-day]');
      if(marked){choose(Number(marked.getAttribute('data-pc-day')));return;}
      const box=svg.getBoundingClientRect(),localX=(event.clientX-box.left)*width/box.width,localY=(event.clientY-box.top)*78/box.height;
      const guessed=clamp((localX-padding)/usable*lastDay);
      if(localY<=43){const m=months.find(m=>guessed>=m.from&&guessed<m.until);choose(m?m.from:guessed);}
      else{const candidates=[0,...weeks,lastDay];choose(candidates.reduce((best,d)=>Math.abs(d-guessed)<Math.abs(best-guessed)?d:best,candidates[0]));}
    });
    plot.replaceChildren(svg);

    label.textContent=monthYearFormat.format(dateAt(selectedMonth.from))+' · week starts';
    weekRow.setAttribute('aria-label','Week starts in '+monthYearFormat.format(dateAt(selectedMonth.from)));
    const focused=weekRow.contains(document.activeElement)?document.activeElement.getAttribute('data-week-day'):null;
    const starts=[selectedMonth.from,...weeks.filter(day=>day>selectedMonth.from&&day<selectedMonth.until)];
    weekRow.replaceChildren();
    for(let i=0;i<starts.length;i++){
      const day=starts[i],until=i+1<starts.length?starts[i+1]:selectedMonth.until;
      const button=document.createElement('button');button.type='button';button.className='btn';
      button.textContent=String(dateAt(day).getUTCDate()).padStart(2,'0');button.setAttribute('data-week-day',String(day));
      button.setAttribute('aria-label','Jump to '+fullFormat.format(dateAt(day)));
      button.setAttribute('aria-pressed',String(selectedDay>=day&&selectedDay<until));
      button.setAttribute('data-tooltip',fullFormat.format(dateAt(day))+(until>day+1?' – '+fullFormat.format(dateAt(until-1)):''));
      listen(button,'click',()=>choose(day));weekRow.appendChild(button);
    }
    if(focused!==null){const replacement=weekRow.querySelector('[data-week-day="'+focused+'"]');if(replacement)replacement.focus({preventScroll:true});}
  }
  function update(day){
    const next=clamp(day);
    if(next===selectedDay&&plot.childElementCount)return;
    selectedDay=next;draw();
  }
  const observer=new ResizeObserver(entries=>{const measured=Math.round(entries[0].contentRect.width);if(measured>0&&measured!==width)draw();});
  const api={update,destroy(){if(destroyed)return;destroyed=true;if(renderController)renderController.abort();observer.disconnect();if(container.__pcDateTicks===api){delete container.__pcDateTicks;if(wrapper.parentNode===container)wrapper.remove();}}};
  container.__pcDateTicks=api;observer.observe(container);draw();return api;
}
