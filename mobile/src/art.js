const $ = s=>document.querySelector(s);
const range = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const clamp = x=>Math.max(0,Math.min(1,x));

const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
let frozen=motionPreference.matches;
function syncMotion(){
  frozen=motionPreference.matches;
  document.documentElement.classList.toggle('still',frozen);
}
syncMotion();
motionPreference.addEventListener('change',syncMotion);
// Procedural landscape, used as real RGBA input for every experiment.
function landscape(){
  const image=new ImageData(640,400),pixels=image.data;
  let seed=121;
  function random(){
    // Fold the high bits modulo 2^31 - 1, preserving the original pixel sequence.
    const product=seed*16807;
    seed=(product&2147483647)+Math.floor(product/2147483648);
    if(seed>=2147483647)seed-=2147483647;
    return seed/2147483647;
  }
  // Each ridge has one height per column. Compute it once for all 400 rows.
  const heights=new Float64Array(640*5);
  for(let x=0;x<640;x++){
    const u=x/640;
    for(let k=0;k<5;k++)heights[5*x+k]=147+k*34+38*Math.sin(u*6+k*9)+17*Math.cos(u*19+k)+7*Math.sin(u*51+k*13)+3*Math.cos(u*116);
  }
  for(let y=0,i=0;y<400;y++){
    const water=y>269,reflection=water?Math.sin(y*17)*12-18:0;
    for(let x=0;x<640;x++){
      const row=water?538-y+(random()-.5)*14:y;
      let r=36+row*.52,g=30+row*.37,b=85+row*.5;
      if((x-417)**2+(row-157)**2<68**2){r=147;g=255;b=226}
      for(let k=0;k<5;k++){
        if(row>heights[5*x+k]+random()*3){r=105-24*k;g=93-20*k;b=181-32*k}
      }
      if(water && Math.abs(x-417)<random()*(y-230)*.65){r=138;g=230;b=240}
      const grain=(random()-.5)*13+reflection;
      pixels[i++]=r+grain;
      pixels[i++]=g+grain;
      pixels[i++]=b+grain;
      pixels[i++]=255;
    }
  }
  return image;
}
let original,negative;
function filter(image,strength,channels){
  const copy=new ImageData(image.data.slice(),640,400),pixels=copy.data;
  if(!strength)return copy;
  const red=channels.includes('r'),green=channels.includes('g'),blue=channels.includes('b');
  for(let i=0;i<pixels.length;i+=4){
    if(red)pixels[i]+=(255-2*pixels[i])*strength;
    if(green)pixels[i+1]+=(255-2*pixels[i+1])*strength;
    if(blue)pixels[i+2]+=(255-2*pixels[i+2])*strength;
  }
  return copy;
}
function preparePhoto(){
  if(original)return;
  original=landscape();negative=filter(original,1,'rgb');
}
const code = `function invert(value) {
  return 255 - value;
}

function applyNegative(data) {
  const end = data.length;
  for (let i = 0; i < end; i += 4) {
    data[i] = invert(data[i]);
    data[i+1] = invert(data[i+1]);
    data[i+2] = invert(data[i+2]);
  }
}`;
const accent='var(--diagram-accent)',white='var(--paper)',gray='var(--muted)',violet='var(--ice)',gold='var(--gold)';
const text=(x,y,s,size=21,c=white,style='')=>`<text x="${x}" y="${y}" class="${style}" font-size="${size}" fill="${c}" text-anchor="middle">${s}</text>`;
const line=(x,y,a,b,live=true)=>`<path d="M${x} ${y} L${a} ${b}" stroke="${live?accent:'#566283'}" stroke-width="2.4" fill="none"/>`;
// Keep the last part of each path straight so the tip follows the wire.
function arrow(x,y,a,b,color=accent,axis='horizontal'){
  const vertical=axis==='vertical'||x===a;
  const distance=vertical?b-y:a-x;
  const lead=Math.sign(distance)*Math.min(17,Math.abs(distance)*.26);
  const mid=vertical?(b+y)/2:(a+x)/2;
  let d='M'+x+' '+y;
  if(x!==a&&y!==b){
    d+=vertical
      ? 'V'+(y+lead)+'C'+x+' '+mid+' '+a+' '+mid+' '+a+' '+(b-lead)
      : 'H'+(x+lead)+'C'+mid+' '+y+' '+mid+' '+b+' '+(a-lead)+' '+b;
  }
  return connector(d+'L'+a+' '+b,x,y,a,b,vertical?(distance>0?90:-90):(distance>0?0:180),color);
}
function connector(d,x,y,a,b,angle,color){
  return `<g class="connector" stroke="${color}" fill="none" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="${d}" pathLength="1" stroke-dasharray="1" stroke-opacity=".82"/>
    <path transform="translate(${a} ${b}) rotate(${angle})" d="M-9 -5L0 0L-9 5"/>
    <path d="${d}" stroke-width="4.2" pathLength="1" stroke-dasharray=".14 1.2" opacity="0"/>
    <circle cx="${x}" cy="${y}" r="4" fill="var(--node)" stroke-width="2"/>
  </g>`;
}
function node(x,y,width,title,subtitle='',tint=accent){
  const h=subtitle?78:54;
  const key=title.replace(/[^a-z0-9]/gi,'')+'-'+width;
  const size=Math.min(24,Math.floor((width-18)/Math.max(1,title.length*.55)));
  return `<g class="graphNode" data-node="${key}" transform="translate(${x} ${y})"><g class="nodeInner">
    <rect x="${-width/2}" y="${4-h/2}" width="${width}" height="${h}" rx="17" fill="var(--node)"/>
    <rect x="${-width/2}" y="${-h/2}" width="${width}" height="${h}" rx="17" fill="color-mix(in srgb, ${tint} 8%, var(--node))" stroke="${tint}" stroke-opacity=".68" stroke-width="1.6"/>`+
    text(0,subtitle?-4:8,title,size,tint,'node-title')+(subtitle?text(0,23,subtitle,20,gray):'')+'</g></g>';
}
const milestones=[
  ['2006','Aarhus, Denmark','A team starts building V8'],
  ['2008','Chrome launches','Compile directly to machine code'],
  ['2017','Ignition and TurboFan','Start quickly, optimize later'],
  ['2023','Maglev arrives','A faster route to optimized code']
];
function historyEvent(k){
  const [year,title,detail]=milestones[k];
  return text(320,160,year,116,accent,'node-title yearNumber')+text(320,215,title,32)+text(320,257,detail,21,gray);
}
function selectYear(svg,k){
  const event=svg.querySelector('.history-event');
  event.getAnimations().forEach(effect=>effect.cancel());
  if(event.querySelector('.yearNumber').textContent!==milestones[k][0])event.innerHTML=historyEvent(k);
  svg.querySelectorAll('.year-stop').forEach((stop,i)=>{
    stop.classList.toggle('reached',i<=k);
    stop.classList.toggle('current',i===k);
  });
}
function illustration(c,k,toggle){
  let g='';
  if(c===0){
    if(k===0)return '<canvas class="photo" width="640" height="400" aria-label="Mountain landscape at sunset"></canvas>';
    if(k===2)return '<pre>'+code.replace('<','&lt;').replaceAll('function','<b>function</b>').replace('return','<b>return</b>')+'</pre>';
    if(k===1){
      g=[['You click','Choose Negative'],['Chrome','Call the handler'],['V8','Run the filter'],['Canvas','Draw the result']].map(([title,detail],i)=>{
        const y=62+i*101;
        return node(320,y,306,title,detail,i===2?accent:violet)+(i<3?arrow(320,y+39,320,y+60):'');
      }).join('')+line(124,62,124,365)+'<circle class="signal-dot" cx="124" cy="62" r="6"/>';
    }else{
      const tiles=range(24,i=>range(14,j=>`<rect rx="2" x="${58+i*22}" y="${35+j*18}" width="18" height="14" fill="rgb(${Array.from(original.data.slice((j*25*640+i*26)*4,(j*25*640+i*26)*4+3))})"/>`));
      g='<defs><clipPath id="wipe"><rect width="0" height="300"/></clipPath></defs><g id="grid">'+tiles+'</g><use href="#grid" clip-path="url(#wipe)" style="filter:invert(1)"/><path id="scan" d="M50 32V291" stroke="white" stroke-width="3"/>'+text(320,338,'1,920 × 1,080 × 3 colors',24,gray)+text(320,393,'6,220,800 calls',38,accent,'math callCount');
    }
  }
  if(c===1){
    g='<g class="history-event">'+historyEvent(k)+'</g><g class="history-track">'+line(65,325,575,325,false)
      +'<path class="history-progress" d="M65 325h510" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>'
      +range(milestones.length,i=>`<g class="year-stop"><circle cx="${65+170*i}" cy="325" r="6"/>`+text(65+170*i,375,milestones[i][0],21,gray)+'</g>')+'</g>';
  }
  if(c===2){
    if(k===0){
      g=text(320,95,'return 255 - value',36,white,'math')+['return','255','−','value'].map((s,i)=>{
        const x=95+i*150;
        return line([188,308,380,464][i],120,x,215)+`<g class="token">${node(x,247,135,s,'',[violet,gold,accent,white][i])}${text(x,315,['send back','number','subtract','input'][i],20,gray)}</g>`;
      }).join('');
    }else if(k===1){
      g=arrow(155,301,254,212,gold,'vertical')+arrow(485,301,386,212,violet,'vertical')+arrow(320,141,320,104)
        +node(320,67,255,'Return the result','',accent)
        +node(320,175,245,'Subtract','',white)
        +node(155,347,226,'255','Largest byte',gold)+node(485,347,226,'value','Input channel',violet);
    }else return '<svg class="pixelStudy" viewBox="0 0 536 360" role="img"></svg>';
  }
  if(c===3){
    const ops=['Load 255','Save 255','Load 24','Subtract','Return 231'];
    const index=[0,2,3,4][k];
    g=text(155,49,'Instructions',21,gray)+text(448,49,'Working space',21,gray);
    g+=ops.map((s,i)=>node(160,103+i*66,212,s,'',i===index?accent:gray)).join('');
    g+=`<circle class="instruction" cx="35" cy="${103+index*66}" r="7" fill="${accent}"/>`;
    g+=text(454,117,'Accumulator',22,violet)+text(454,197,[255,24,231,231][k],76,accent,'math accumulator')+
      text(454,241,['Start with white','Read the red channel','255 − 24 = 231','Send 231 back'][k],21,white)+
      node(454,333,268,k?'Saved number · 255':'No saved number','Input · 24',gold);
  }
  if(c===4){
    g=text(155,49,'Active calls',23,gray)+text(477,49,'Image memory',23,gray);
    g+=node(154,353,218,'Editor','',white);
    if(k<3)g+=node(154,273,218,'applyNegative','',violet);
    if(!k)g+='<g class="stackframe">'+node(154,193,218,'invert(24)','',accent)+'</g>';
    g+=arrow(270,k<3?273:341,361,115)+node(480,115,224,'Data view','All pixels',violet);
    if(k>=2)g+=arrow(270,k<3?353:365,361,228)+node(480,228,224,'Preview','One pixel',gold)+arrow(480,277,480,311);
    g+=k<2?arrow(480,164,480,311):
      connector('M599 115H609Q621 115 621 127V345Q621 357 609 357H599',599,115,599,357,180,violet);
    g+=node(480,357,224,'ArrayBuffer','Actual bytes',accent);
  }
  if(c===5){
    g=range(14,i=>`<rect class="sampleBar" rx="5" x="${49+i*39}" y="50" width="30" height="37" fill="${toggle&&i===13?gold:accent}" opacity="${.44+i*.04}"/>`)+text(320,126,toggle?'13 numbers, then one string':'14 calls with numbers',21,gray);
    g+=node(320,185,332,toggle?'invert("24")':'invert(24)','',toggle?gold:violet)+arrow(320,213,320,238)+node(320,280,436,['Record input types','Put the math in the loop','Is this a number?',toggle?'No · convert text to 24':'Yes · use the shortcut'][k],['V8 sees a pattern','Skip a separate call','Check before subtracting',toggle?'Use a more general path':'The input is a number'][k],toggle?gold:accent)+text(320,388,'255 − 24 = 231',32,white,'math');
  }
  if(c===6){
    const live=k<2||(k===2&&!toggle);
    g=node(130,72,218,'Root','Live program',white)+arrow(130,112,130,159)+node(130,201,218,'History','Saved previews',violet);
    if(live)g+=arrow(246,201,360,110)+arrow(480,159,480,246);
    if(k<3)g+=`<g class="reachable" opacity="${live?1:.42}">`+node(480,110,226,'Preview','One pixel',gold)+node(480,292,226,'Buffer','Entire image',accent)+'</g>';
    
    if(k===1)g+=arrow(102,287,160,287,gray)+arrow(160,313,102,313,gray)+node(70,300,60,'A','',gray)+node(193,300,60,'B','',gray);
    if(k===3)g+=range(36,i=>`<rect class="cell" rx="7" x="${278+i%9*34}" y="${95+Math.floor(i/9)*46}" width="27" height="38" fill="${violet}" stroke="#526383"/>`);
    g+=text(320,393,k===1?'A and B are isolated':live?'Still reachable':k===2?'Ready for collection':'Storage can be reused',24,accent);
  }
  return '<svg viewBox="0 0 640 430" aria-hidden="true">'+g+'</svg>';
}
function translatePicture(svg){
  if(svg.localName==='canvas')svg.setAttribute('aria-label',localText('Mountain landscape at sunset','Լեռներ մայրամուտին'));
  for(const el of svg.querySelectorAll('text')){
    if(el.classList.contains('callCount')){
      el.textContent=el.textContent.replace(/ (calls|կանչ)$/,localText(' calls',' կանչ'));
    }else{
      const en=el.dataset.english||el.textContent;
      if(hy.diagram[en]){
        el.dataset.english=en;
        el.textContent=localText(en,hy.diagram[en]);
      }
    }
  }
}

function sceneMotion(art,c,k,previous=-1,repeat=false){
  const find=s=>art.querySelector(s);
  const all=s=>[...art.querySelectorAll(s)];
  if(c===0&&k===1){
    const dot=find('.signal-dot');
    return t=>dot.setAttribute('cy',62+t*303);
  }
  if(c===0&&k===3){
    const format=new Intl.NumberFormat('en-US');
    const wipe=find('#wipe rect'),scan=find('#scan');
    const count=find('.callCount');
    return t=>{
      count.textContent=format.format(Math.round(t*6220800))+localText(' calls',' կանչ');
      wipe.setAttribute('width',50+t*536);
      scan.setAttribute('transform','translate('+t*536+' 0)');
    };
  }
  if(c===1){
    const path=find('.history-progress');
    const last=path.style.strokeDashoffset;
    const start=(repeat||!last)?Math.max(0,k-1):3*(1-parseFloat(last));
    return t=>path.style.strokeDashoffset=1-(start+(k-start)*t)/3;
  }
  if(c===2&&k===0){
    const paths=all(':scope > path');
    paths.forEach(p=>{p.setAttribute('pathLength','1');p.style.strokeDasharray='1'});
    const labels=all('.token');
    return t=>{
      paths.forEach(p=>p.style.strokeDashoffset=1-clamp(t*2));
      labels.forEach((group,i)=>{
        const remaining=1-clamp(t*2.6-i*.23);
        group.setAttribute('transform','translate('+((1.5-i)*6*remaining)+' '+(-80*remaining)+')');
      });
    };
  }
  if(c===3){
    const dot=find('.instruction'),start=previous>=0?[0,2,3,4][previous]:[0,0,2,3][k],end=[0,2,3,4][k];
    return t=>dot.setAttribute('cy',103+66*(start+(end-start)*t));
  }
  if(c===4&&k===0){
    const frame=find('.stackframe');
    return t=>frame.setAttribute('transform','translate(0 '+(-90*(1-t))+')');
  }
  if(c===5){
    const samples=all('.sampleBar');
    return t=>samples.forEach((el,i)=>{
      const height=4+33*clamp(t*3-i*.15);
      el.setAttribute('height',height);
      el.setAttribute('y',87-height);
    });
  }
  if(c===6&&k===3){
    const cells=all('.cell');
    let count=0;
    cells.forEach(cell=>cell.style.fill='var(--ice)');
    return t=>{
      const target=Math.round(t*cells.length);
      while(count<target)cells[count++].style.fill='var(--node)';
      while(count>target)cells[--count].style.fill='var(--ice)';
    };
  }
  return ()=>{};
}
