const pad=n=>String(n).padStart(2,'0');
const summaries=[
'JavaScript is a language for describing what a program should do. How does a machine that only understands processor instructions run those words?',
'Turn the clock back to 2006. A small team in Denmark is about to change how browsers run code.',
'Pull the function apart. Its words become tokens, then branches in a tree.',
'Follow one red channel into the interpreter. Watch 24 become 231 before it returns to the image.',
'Lift the stack away from the heap. Find out why a four-byte preview can keep a whole photograph alive.',
'Repeat a calculation until the engine can take a shortcut. Then change the input and test its assumption.',
'Cut the final connection to the image. Watch which objects survive and which space can be reused.'
];
const names=story.map(s=>s[0]).concat('The playground');
$('nav').innerHTML=names.map((name,i)=>`<a href="#chapter${i+1}"><b>${pad(i+1)}</b>${name}</a>`).join('');
$('#rail').innerHTML='<button id="railLabel" aria-haspopup="dialog" aria-controls="directory">Chapters</button>'+names.map((name,i)=>`<a href="#chapter${i+1}" aria-label="Chapter ${i+1}, ${name}"><b>${pad(i+1)}</b></a>`).join('');
$('#contents').innerHTML=$('nav').innerHTML;
const study=$('#study');
$('#dismiss').onclick=()=>study.close();


$('#chapters').innerHTML=story.map(([name,title,url,steps],i)=>`
<section class="chapter" id="chapter${i+1}">
<div class="title"><div class="frame"><div><div class="eyebrow">${pad(i+1)} / ${name}</div><h2>${title}</h2></div><div class="chipWindow" aria-hidden="true"></div><aside>${summaries[i]}<a href="#field${i+1}">Explore this chapter</a></aside></div></div>
<div class="spread"><figure><div class="art"></div><figcaption></figcaption><label class="compare" hidden>Original <input type="range" min="0" max="100" value="50" aria-label="Negative coverage"> Negative</label><div class="row"><button hidden></button><button class="prev">Back</button><button class="next">Next</button><button class="expand">Expand</button></div></figure>
<div>${steps.map(([heading,a,b],j)=>`<article id="scene${i+1}-${j+1}"><div class="reading"><h3 data-part="${pad(i+1)} / ${name}">${heading}</h3><p>${a}</p><p>${b}</p>${j===3?`<a href="https://v8.dev/${url}" target="_blank" rel="noopener">Further reading · V8 team</a>`:''}</div></article>`).join('')}</div></div></section>`).join('');
const chapters=[...document.querySelectorAll('.chapter')];
const captions=[
['Drag across the landscape to compare its colors.','Chrome receives your click. V8 runs the code that changes the pixels.','The loop changes red, green and blue, then skips the opacity byte.','Each of the 2,073,600 pixels needs three color changes.'],
['The first team starts building a faster engine in Denmark.','Chrome launches with V8. JavaScript can run as machine code.','Ignition starts running code while TurboFan can speed up busy functions.','Maglev gives V8 a middle option between quick startup and deeper optimization.'],
['Each piece of the line has a job. Read them from left to right.','Read from the bottom up. Subtract the right value from 255, then return the answer.','Drag the input to see how the argument changes the result.','The raised tile is one pixel. Watch its red channel as the code changes.'],
['Load the largest possible color value, 255, into the working space.','Save 255 first. Now the working space can hold the input, 24.','Subtract the input from the saved number. The result replaces 24.','The caller receives 231 and writes it into the red channel.'],
['Only the top call is running. The two below are waiting.','The view tells JavaScript where to find the image bytes.','Two views point to the same bytes. Editing one changes what the other sees.','The calls have finished. The editor still needs the image.'],
['Each mark represents one call. So far every input has been a number.','The compiler can place the calculation directly inside the loop.','A type check protects the shortcut. This input is a number.','Try passing text instead. Watch the route change while the result stays 231.'],
['Follow the arrows. The preview keeps the original image bytes alive.','A and B point to each other, but the program cannot reach either one.','Remove the preview to break the last path to the image.','The pale blocks clear as the collector makes space for new data.']];
const alternate={
 '2-3':'The line break ends the return early. The missing value becomes a black channel.',
 '5-3':'The text “24” becomes the number 24 before subtraction.',
 '6-2':'The old buffer is now eligible for cleanup. Collection can happen later.'
};
const switches={
 '0-0':['Show negative','Show original'],
 '2-3':['Insert line break','Restore expression'],
 '5-3':['Pass a string','Pass a number'],
 '6-2':['Remove preview','Restore preview']
};
const narrow=matchMedia('(max-width: 900px), (max-height: 520px)');
const controlsHTML='<div class="pixelControls" hidden><div class="codeStrip"><code class="statement"><span>return<i>;</i></span><b>255 - value;</b></code><span class="outcome"></span></div><label>Red input <input type="range" min="0" max="255" value="24" aria-label="Red input"><output>24</output></label></div>';
const replayHTML='<button type="button" class="replay" aria-label="Replay diagram" title="Replay diagram"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8.3 8.3 0 1 1 1 6M4 4v6h6"/></svg></button>';
const sceneTemplate=$('#chapters figure').cloneNode(true);
sceneTemplate.querySelector('.art').insertAdjacentHTML('afterend',controlsHTML);
sceneTemplate.querySelector('.expand').insertAdjacentHTML('beforebegin',replayHTML);
const expandedArt=$('#study .art');
expandedArt.insertAdjacentHTML('afterend',controlsHTML);
let enlargedStudy;
study.addEventListener('close',()=>{enlargedStudy?.destroy();enlargedStudy=null;expandedArt.replaceChildren()});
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

function connectFigure(section,c,figure,inlineIndex){
  const art=figure.querySelector('.art');
  const button=figure.querySelector('button');
  const controls=figure.querySelector('.pixelControls');
  const articles=[...section.querySelectorAll('article')];
  let current=-1,toggled=false,drawn=false,seen=false,experiment,oldIndex=-1,priorValue;
  const compare=figure.querySelector('.compare');
  const slider=compare.querySelector('input');
  const prev=figure.querySelector('.prev'),next=figure.querySelector('.next');
  const replay=figure.querySelector('.replay');
  const caption=figure.querySelector('figcaption');
  function jump(delta){
    const target=c*4+current+delta;
    if(delta===1&&current===3){chapterTurn.go('#chapter'+(c+2));return}
    const id=target<0?'pixel-guide':'scene'+(Math.floor(target/4)+1)+'-'+(target%4+1);
    if(!narrow.matches&&current===0&&delta<0&&c>0){
      chapterTurn.go('#'+id);
      return;
    }
    const dest=document.getElementById(id);
    history.pushState(null,'','#'+id);
    dest.scrollIntoView({block:'start',behavior:frozen?'instant':'smooth'});
    if(narrow.matches){
      const heading=dest.querySelector('h3');
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
    }
  }
  prev.onclick=()=>jump(-1);
  next.onclick=()=>jump(1);
  figure.querySelector('.expand').onclick=()=>{
    ensureArt();
    const fullControls=study.querySelector('.pixelControls');
    fullControls.hidden=!experiment;
    const copy=art.firstElementChild.cloneNode(true);
    expandedArt.replaceChildren(copy);
    if(experiment){
      enlargedStudy=buildPixelStudy(copy,fullControls,current===3,experiment.value,toggled);
    }else if(copy.localName==='canvas')copy.getContext('2d').drawImage(art.firstElementChild,0,0);
    else if(copy.localName==='svg'){
      copy.querySelectorAll('[id]').forEach(el=>el.id='study-'+el.id);
      const use=copy.querySelector('use');
      if(use){use.setAttribute('href','#study-grid');use.setAttribute('clip-path','url(#study-wipe)')}
      sceneMotion(copy,c,current,true)(1);
      if(c===3)copy.querySelector('.accumulator').textContent=[255,24,231,231][current];
    }
    translatePicture(copy);
    $('#study-title').textContent=articles[current].querySelector('h3').textContent;
    $('#notes').replaceChildren(...[...articles[current].querySelectorAll('p')].map(p=>p.cloneNode(true)));
    study.querySelector('figcaption').textContent=caption.querySelector('span').textContent;
    expandedArt.classList.remove('zoomed');
    $('#zoomDiagram').setAttribute('aria-pressed','false');
    study.showModal();
    study.scrollTop=0;
    bookMotion.appear($('#study .detailView'));
    if(!experiment)bookMotion.trace(copy,true);
  };
  function reveal(){
    const image=art.firstElementChild;
    if(image?.localName!=='canvas')return;
    const ctx=image.getContext('2d');
    const x=Math.round(640*slider.value/100);
    ctx.putImageData(original,0,0);
    if(x>0)ctx.putImageData(negative,0,0,0,0,x,400);
    ctx.fillStyle='#fff';ctx.fillRect(x,0,2,400);
    caption.querySelector('span').textContent=slider.value+localText('% inverted. Drag to compare.','% նեգատիվ։ Քաշիր գիծը՝ համեմատելու համար։');
    button.textContent=x===640?localText('Show original','Բնօրինակ'):localText('Show negative','Նեգատիվ');
  }
  function slidePhoto(to){
    const from=slider.valueAsNumber;
    bookMotion.tween(art.firstElementChild,580,t=>{
      slider.value=from+(to-from)*bookMotion.smooth(t);reveal();
    });
  }
  slider.oninput=()=>{bookMotion.cancel(art.firstElementChild);reveal()};
  function setupPhoto(image){
    reveal();
    let startX,dragged;
    image.onpointerdown=e=>{
      bookMotion.cancel(image);
      startX=e.clientX;dragged=false;image.setPointerCapture(e.pointerId);
    };
    image.onpointermove=e=>{
      if(!image.hasPointerCapture(e.pointerId)||Math.abs(e.clientX-startX)<3&&!dragged)return;
      dragged=true;
      const rect=image.getBoundingClientRect();
      slider.value=100*clamp((e.clientX-rect.left)/rect.width);
      reveal();
    };
    image.onclick=()=>{if(!dragged)button.click()};
  }
  function run(repeat=false){
    const svg=art.firstElementChild;
    if(!svg)return;
    if(experiment){if(!toggled)experiment.replay();return}
    if(svg.localName==='canvas'){
      if(repeat)slidePhoto(slider.value>50?0:100);
      return;
    }
    if(svg.localName==='pre'){bookMotion.appear(svg,480);return}
    bookMotion.trace(svg,repeat);
    const animate=sceneMotion(svg,c,current,false,oldIndex,repeat);
    if(c===1)bookMotion.appear(svg.querySelector('.history-event'),440);
    if(c===3){
      const list=[255,24,231,231];
      const el=svg.querySelector('.accumulator');
      const from=repeat||oldIndex<0?Math.max(0,current-1):oldIndex;
      bookMotion.count(el,!repeat&&Number.isFinite(priorValue)?priorValue:list[from],list[current],640);
      bookMotion.appear(el,390);
    }
    const scan=c===0&&current===3;
    const duration=scan?4500:(c===6||c===0?1350:960);
    bookMotion.tween(svg,duration,t=>animate(scan?t:bookMotion.smooth(t)));
  }
  function ensureArt(){
    if(drawn)return;
    const existing=art.firstElementChild;
    priorValue=Number(existing?.querySelector('.accumulator')?.textContent);
    // The timeline belongs to the chapter. Keep its dates mounted across steps.
    const svg=c===1&&existing?.querySelector('.history-track')?existing:
      bookMotion.replace(art,illustration(c,current,toggled),inlineIndex===undefined||seen);
    if(c===1)selectYear(svg,current);
    drawn=true;
    if(!controls.hidden){
      experiment=buildPixelStudy(svg,controls,current===3,Number(controls.querySelector('input').value),toggled);
    }
    if(svg.localName==='canvas')setupPhoto(svg);
    translatePicture(svg);
  }
  figure.refreshLanguage=()=>{
    controls.querySelector('label').firstChild.data=localText('Red input ','Կարմիր ');
    controls.querySelector('input').setAttribute('aria-label',localText('Red input','Կարմիրի արժեքը'));
    prev.textContent=localText('Back','Հետ');
    figure.querySelector('.expand').textContent=localText('Expand','Բացել');
    replay.title=localText('Replay diagram','Կրկնել');
    replay.setAttribute('aria-label',replay.title);
    compare.firstChild.data=localText('Original ','Բնօրինակ ');
    compare.lastChild.data=localText(' Negative',' Նեգատիվ');
    slider.setAttribute('aria-label',localText('Negative coverage','Նեգատիվի բաժինը'));
    if(current<0)return;
    describe();
    if(drawn&&art.firstElementChild){
      translatePicture(art.firstElementChild);
      experiment?.refreshLanguage();
      if(c===0&&current===0)reveal();
    }
  };
  function describe(){
    const key=c+'-'+current;
    const label=courseLanguage.armenian
      ? toggled&&hy.alternates[key]||(c?hy.chapters[c].scenes[current][4]:hy.captions[current])
      : toggled&&alternate[key]||captions[c][current];
    caption.innerHTML='<span>'+label+'</span>';
    if(seen)bookMotion.appear(caption,260,20);
    button.hidden=!switches[key];
    if(!button.hidden)button.textContent=localText(switches,hy.actions)[key][+toggled];
    next.textContent=courseLanguage.armenian?(current===3?'Հաջորդ գլուխ':'Առաջ'):(current===3?'Next chapter':'Next step');
    replay.hidden=c===0&&current===0;
    replay.disabled=!!(c===2&&current===3&&toggled);
  }
  function render(defer=false){
    experiment?.destroy();experiment=null;
    const key=c+'-'+current;
    controls.hidden=c!==2||current<2;
    compare.hidden=key!=='0-0';
    drawn=false;
    describe();
    if(defer&&key!=='0-0'&&key!=='0-2'){
      art.innerHTML='<svg viewBox="0 0 640 430" aria-hidden="true"></svg>';
    }else ensureArt();
  }
  button.onclick=()=>{
    ensureArt();
    if(c===0&&current===0){slidePhoto(slider.value==='100'?0:100);return}
    seen=true;toggled=!toggled;
    if(experiment){experiment.setBreak(toggled);describe()}
    else{render();run()}
  };
  replay.onclick=()=>{seen=true;ensureArt();run(true)};
  controls.addEventListener("input",()=>{seen=true});
  figure.stopExperiment=()=>experiment?.finish();
  visibility.observe(figure);
  if(inlineIndex!==undefined){
    current=inlineIndex;
    render(true);
    return ({scenes,height,fast},scroll)=>{
      const r=scenes.get(figure);
      if(!r||r.bottom<scroll-200||r.top>scroll+height+280)return;
      ensureArt();
      if(!seen&&!fast&&r.bottom>scroll+40&&r.top<scroll+height*.91){
        seen=true;run();
      }
    };
  }
  return ({scenes,height,travelling},scroll)=>{
    // The reading line is halfway between the navbar and the bottom edge.
    // A small dead band keeps a trackpad rebound from replaying both diagrams.
    const center=scroll+readingLine(height);
    const band=frozen?0:Math.min(16,height*.016);
    let index=0;
    articles.forEach((a,i)=>{
      if(scenes.get(a).top<center+(i<=current?band:-band))index=i;
    });
    if(current!==index){
      oldIndex=current;current=index;toggled=false;render();seen=false;
    }
    if(!travelling&&!seen&&scenes.get(articles[0]).top<scroll+height*.72){seen=true;run()}
  };
}
motionPreference.addEventListener('change',()=>{
  if(frozen){
    document.querySelectorAll('#chapters figure').forEach(f=>f.stopExperiment?.());
    enlargedStudy?.finish();
  }
});
const visibility=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting){
      target.stopExperiment?.();
      bookMotion.finishWithin(target);
    }
  }
},{rootMargin:'85px 0px'});
const views=[];
function arrangeFigures(){
  visibility.disconnect();
  chapters.slice(0,7).forEach((section,c)=>{
    section.querySelectorAll('figure').forEach(f=>f.remove());
    if(!narrow.matches){
      const fig=sceneTemplate.cloneNode(true);
      section.querySelector('.spread').prepend(fig);
      views[c]=connectFigure(section,c,fig);
    }else{
      const updates=[...section.querySelectorAll('article')].map((article,k)=>{
        const fig=sceneTemplate.cloneNode(true);
        article.querySelector('h3').after(fig);
        return connectFigure(section,c,fig,k);
      });
      views[c]=(layout,scroll)=>updates.forEach(update=>update(layout,scroll));
    }
  });
}
arrangeFigures();
courseLanguage.onChange(()=>document.querySelectorAll('#chapters figure').forEach(fig=>fig.refreshLanguage()));
narrow.addEventListener('change',()=>{arrangeFigures();invalidateLayout()});


// Cache the moving parts once per illustration. No per-frame tree traversal.
function sceneMotion(art,c,k,expanded=false,previous=-1,repeat=false){
  const find=s=>art.querySelector(expanded?s.replace('#','#study-'):s);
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
function readingLine(height=innerHeight){
  return (height+(geometry?.anchor??60))*.5;
}
const rail=$('#rail'),railLinks=[...rail.querySelectorAll('a')],locationLabel=$('#location'),meter=$('#meter');
let previousChapter,lastOffset=0,afterFling;
function sync(layout,scroll){
  const {titles,height,travel}=layout;
  // Skip entrances for panels being passed during a fling or chapter jump.
  layout.travelling=document.documentElement.hasAttribute('data-travelling');
  layout.fast=layout.mobile&&!frozen&&Math.abs(scroll-lastOffset)>Math.max(55,height*.07);
  lastOffset=scroll;
  if(layout.fast){
    clearTimeout(afterFling);
    afterFling=setTimeout(schedule,75);
  }
  let active=-1;
  for(let i=0;i<titles.length;i++){
    const top=titles[i].top;
    if(top>scroll+height)break;
    if(top<scroll+(layout.mobile?height*.45:readingLine(height)))active=i;
    if(titles[i].bottom<=scroll+height && (!titles[i+1]||titles[i+1].top>scroll))views[i](layout,scroll);
  }
  if(previousChapter!==active||locationLabel.textContent==='08 / Playground'){
    previousChapter=active;
    railLinks.forEach((a,i)=>{
      if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
    });
    locationLabel.textContent=active<0?localText('Introduction','Ներածություն'):pad(active+1)+' / '+localText(names,hy.names)[active];
    rail.classList.toggle('readingNow',active>=0);
  }
  meter.style.transform='scaleX('+clamp(scroll/travel)+')';
}

const preview=$('#preview'),ctx=preview.getContext('2d');
let source=original,result=original;
const snapshots=[];
function inspect(){
  const n=Number($('#pixel').value);
  const x=n%640,y=Math.floor(n/640);
  ctx.putImageData(result,0,0);
  ctx.strokeStyle='black';ctx.lineWidth=4;ctx.strokeRect(x-6,y-6,13,13);
  ctx.strokeStyle='white';ctx.lineWidth=2;ctx.strokeRect(x-6,y-6,13,13);
  const rgba=image=>Array.from(image.data.slice(n*4,n*4+4)).join(', ');
  $('#bytes').textContent=`${localText("Pixel","Փիքսել")} (${x}, ${y})   ·   RGBA\n${localText("Input    ","Մուտք   ")}${rgba(source)}\n${localText("Preview  ","Արդյունք ")}${rgba(result)}`;
}
let labStatus;
function update(message='Live preview. Apply to keep this change.'){
  labStatus=message;
  const amount=Number($('#strength').value);
  const channels=$('#channels').value;
  result=source===original&&amount===100&&channels==='rgb'?negative:filter(source,amount/100,channels);
  $('#amount').textContent=amount+'%';
  $('#operation').textContent=`// ${localText("For each selected channel","Յուրաքանչյուր ընտրված ալիքի համար")}\nconst negative = 255 - value;\nconst mix = ${amount/100};\nconst next = value +\n  (negative - value) * mix;\n\n// ${localText("Alpha stays unchanged.","Alpha-ն չի փոխվում։")}`;
  $('#report').textContent=localText(message,hy.messages[message]);
  $('#historySize').textContent=snapshots.length+localText(' / 12 saved images · ',' / 12 պահված պատկեր · ')+(snapshots.length*original.data.byteLength).toLocaleString('en-US')+localText(' bytes',' բայթ');
  $('#undo').disabled=$('#clear').disabled=!snapshots.length;
  inspect();
}
preview.onclick=e=>{
  const r=preview.getBoundingClientRect();
  $('#pixel').value=Math.floor((e.clientY-r.top)*400/r.height)*640+Math.floor((e.clientX-r.left)*640/r.width);
  inspect();
};
$('#pixel').oninput=inspect;
$('#channels').onchange=$('#strength').oninput=()=>update();
$('#apply').onclick=()=>{
  snapshots.push(source);
  if(snapshots.length>12)snapshots.shift();
  source=result;$('#strength').value=0;
  update('Applied. Set strength again to preview another pass.');
};
$('#undo').onclick=()=>{source=snapshots.pop();$('#strength').value=0;update('Restored the previous image.')};
$('#reset').onclick=()=>{source=original;snapshots.length=0;$('#channels').value='rgb';$('#strength').value=0;update('Original restored. History cleared.')};
$('#clear').onclick=()=>{snapshots.length=0;update('Undo copies released. The current image is still in use.')};
update();

courseLanguage.onChange(()=>update(labStatus));
