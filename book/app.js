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
<div>${steps.map(([heading,a,b],j)=>`<article id="scene${i+1}-${j+1}"><div class="reading"><h3 data-part="${pad(i+1)} / ${name} · ${j+1} of 4">${heading}</h3><p>${a}</p><p>${b}</p>${j===3?`<a href="https://v8.dev/${url}" target="_blank" rel="noopener">Further reading · V8 team</a>`:''}</div></article>`).join('')}</div></div></section>`).join('');
const chapters=[...document.querySelectorAll('.chapter')];
const captions=[
['Drag across the landscape to compare its colors.','Chrome receives your click. V8 runs the code that changes the pixels.','The loop changes red, green and blue, then skips the opacity byte.','Each of the 2,073,600 pixels needs three color changes.'],
['The first team starts building a faster engine in Denmark.','Chrome launches with V8. JavaScript can run as machine code.','Ignition starts running code while TurboFan can speed up busy functions.','Maglev gives V8 a middle option between quick startup and deeper optimization.'],
['Each piece of the line has a job. Read them from left to right.','Read from the bottom up. Subtract the right value from 255, then return the answer.','The name “value” stands for the number passed into this call.','With the expression on the same line, the function returns 231.'],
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
const sceneTemplate=$('#chapters figure').cloneNode(true);
function connectFigure(section,c,figure,inlineIndex){
  const art=figure.querySelector('.art');
  const button=figure.querySelector('button');
  const articles=[...section.querySelectorAll('article')];
  let current=-1, toggled=false;
  const compare=figure.querySelector('.compare');
  const slider=compare.querySelector('input');
  const prev=figure.querySelector('.prev'),next=figure.querySelector('.next');
  function jump(delta){
    const target=c*4+current+delta;
    if(target>=28){location.hash='chapter8';return}
    if(delta===1&&current===3){location.hash='chapter'+(c+2);return}
    const id=target<0?'pixel-guide':'scene'+(Math.floor(target/4)+1)+'-'+(target%4+1);
    const dest=document.getElementById(id);
    history.pushState(null,'','#'+id);
    dest.scrollIntoView({block:'start',behavior:'instant'});
    if(narrow.matches){
      const heading=dest.querySelector('h3');
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
    }
    schedule();
  }
  prev.onclick=()=>jump(-1);
  next.onclick=()=>jump(1);
  figure.querySelector('.expand').onclick=()=>{
    ensureArt();
    const enlarged=study.querySelector('.art');
    enlarged.replaceChildren(art.firstElementChild.cloneNode(true));
    const copy=enlarged.querySelector('canvas');
    if(copy)copy.getContext('2d').drawImage(art.querySelector('canvas'),0,0);
    else if(enlarged.querySelector('svg')){
      enlarged.querySelectorAll('[id]').forEach(el=>el.id='study-'+el.id);
      const use=enlarged.querySelector('use');
      if(use){use.setAttribute('href','#study-grid');use.setAttribute('clip-path','url(#study-wipe)')}
      sceneMotion(enlarged,c,current,true)(1);
    }
    $('#study-title').textContent=story[c][3][current][0];
    $('#notes').replaceChildren(...[...articles[current].querySelectorAll('p')].map(p=>p.cloneNode(true)));
    study.querySelector('figcaption').textContent=figure.querySelector('figcaption span').textContent;
    study.showModal();
    study.scrollTop=0;
    enlarged.classList.remove('zoomed');
    $('#zoomDiagram').setAttribute('aria-pressed','false');
  };
  function reveal(){
    const image=art.querySelector('canvas');
    const context=image.getContext('2d');
    const x=Math.round(640*slider.value/100);
    context.putImageData(original,0,0);
    if(x>0)context.putImageData(negative,0,0,0,0,x,400);
    context.fillStyle='#fff';context.fillRect(x,0,2,400);
    figure.querySelector('figcaption span').textContent=slider.value+'% of the picture is inverted. Drag to compare.';
    button.textContent=x===640?'Show original':'Show negative';
  }
  slider.oninput=reveal;
  let animateScene=()=>{},lastPhase=-1;
  function advance(phase){
    const nextPhase=frozen?1:clamp(phase);
    if(lastPhase===nextPhase)return;
    lastPhase=nextPhase;
    animateScene(nextPhase);
  }
  let drawn=false;
  function ensureArt(){
    if(drawn)return;
    art.innerHTML=illustration(c,current,toggled);
    animateScene=sceneMotion(art,c,current);
    drawn=true;
    lastPhase=-1;
    if(toggled)advance(1);
  }
  function render(defer=false){
    const key=c+'-'+current;
    drawn=false;
    // Reserve the exact SVG aspect ratio, including on deep links. Do not
    // parse dozens of diagrams just to display the cover on a phone.
    if(defer && key!=='0-0' && key!=='0-2'){
      art.innerHTML='<svg viewBox="0 0 640 430" aria-hidden="true"></svg>';
    }else ensureArt();
    const caption=toggled&&alternate[key]||captions[c][current];
    figure.querySelector('figcaption').innerHTML='<span>'+caption+'</span><b>'+pad(current+1)+' / 04</b>';
    button.hidden=!switches[key];
    if(!button.hidden)button.textContent=switches[key][+toggled];
    compare.hidden=key!=='0-0';
    compare.style.display=compare.hidden?'none':'flex';
    next.textContent=current===3?'Next chapter':'Next step';
    if(key==='0-0'){
      const image=art.querySelector('canvas');
      reveal();
      let startX;
      let dragged=false;
      image.onpointerdown=e=>{
        startX=e.clientX;
        dragged=false;
        image.setPointerCapture(e.pointerId);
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
  }
  button.onclick=()=>{
    if(c===0&&current===0){slider.value=slider.value==='100'?0:100;reveal();return}
    toggled=!toggled;render();button.focus({preventScroll:true})
  };
  if(inlineIndex!==undefined){
    current=inlineIndex;
    render(true);
    return ({scenes,height},scroll)=>{
      const r=scenes.get(figure);
      if(r.bottom<scroll-320 || r.top>scroll+height+320)return;
      ensureArt();
      if(r.bottom<scroll || r.top>scroll+height)return;
      advance((scroll+height*.98-r.top)/(height*.39));
    };
  }
  return ({scenes,height},scroll)=>{
    const center=scroll+height*.46;
    let index=0;
    articles.forEach((a,i)=>{if(scenes.get(a).top<center)index=i});
    if(current!==index){current=index;toggled=false;render()}
    const r=scenes.get(articles[index]);
    advance((center-r.top)/r.height*3.5);
  };
}
const views=[];
function arrangeFigures(){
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
narrow.addEventListener('change',()=>{arrangeFigures();invalidateLayout()});


// Cache the moving parts once per illustration. No per-frame tree traversal.
function sceneMotion(art,c,k,expanded=false){
  const find=s=>art.querySelector(expanded?s.replace('#','#study-'):s);
  const all=s=>[...art.querySelectorAll(s)];
  if(c===0&&k===1){
    const dot=find('.signal-dot');
    return t=>dot.setAttribute('cy',62+t*303);
  }
  if(c===0&&k===3){
    const wipe=find('#wipe rect'),scan=find('#scan');
    return t=>{
      wipe.setAttribute('width',50+t*536);
      scan.setAttribute('transform','translate('+t*536+' 0)');
    };
  }
  if(c===1){
    const path=find('.history-progress');
    return t=>path.style.strokeDashoffset=1-Math.max(0,k-1+t)/3;
  }
  if(c===2&&k<=2){
    const paths=k===0?all('path'):all('g > path:first-child');
    paths.forEach(p=>{p.setAttribute('pathLength','1');p.style.strokeDasharray='1'});
    const labels=k===0?all('.token'):[];
    return t=>{
      paths.forEach((p,i)=>p.style.strokeDashoffset=1-clamp(t*2-(i&&k?1:0)));
      labels.forEach((group,i)=>{
        const remaining=1-clamp(t*2.6-i*.23);
        group.setAttribute('transform','translate('+((1.5-i)*6*remaining)+' '+(-80*remaining)+')');
      });
    };
  }
  if(c===3){
    const dot=find('.instruction'),start=[0,0,2,3][k],end=[0,2,3,4][k];
    return t=>dot.setAttribute('cy',103+66*(start+(end-start)*t));
  }
  if(c===4&&k===0){
    const frame=find('.stackframe');
    return t=>frame.setAttribute('transform','translate(0 '+(-90*(1-t))+')');
  }
  if(c===5){
    const samples=all('rect').slice(0,14);
    return t=>samples.forEach((el,i)=>{
      const height=4+33*clamp(t*3-i*.15);
      el.setAttribute('height',height);
      el.setAttribute('y',87-height);
    });
  }
  if(c===6&&k<2){
    const dot=find('.signal-dot');
    const points=[[130,117],[130,158],[242,200],[363,111],[480,152],[480,247]];
    return t=>{
      const i=Math.min(4,Math.floor(t*5));
      dot.style.opacity=i%2?'0':'1';
      for(const [axis,j] of [['cx',0],['cy',1]])dot.setAttribute(axis,points[i][j]+(points[i+1][j]-points[i][j])*(t*5-i));
    };
  }
  if(c===6&&k===3){
    const cells=all('.cell');
    let count=0;
    return t=>{
      const target=Math.round(t*cells.length);
      while(count<target)cells[count++].style.fill='var(--node)';
      while(count>target)cells[--count].style.fill='var(--ice)';
    };
  }
  return ()=>{};
}
const rail=$('#rail'),railLinks=[...rail.querySelectorAll('a')],locationLabel=$('#location'),meter=$('#meter');
let previousChapter;
function sync(layout,scroll){
  const {titles,height,travel}=layout;
  let active=-1;
  for(let i=0;i<titles.length;i++){
    const top=titles[i].top;
    if(top>scroll+height)break;
    if(top<scroll+height*.45)active=i;
    if(titles[i].bottom<=scroll+height && (!titles[i+1]||titles[i+1].top>scroll))views[i](layout,scroll);
  }
  if(previousChapter!==active||locationLabel.textContent==='08 / Playground'){
    previousChapter=active;
    railLinks.forEach((a,i)=>{
      if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
    });
    locationLabel.textContent=active<0?'Introduction':pad(active+1)+' / '+names[active];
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
  $('#bytes').textContent=`Pixel (${x}, ${y})   ·   RGBA\nInput    ${rgba(source)}\nPreview  ${rgba(result)}`;
}
function update(message='Live preview. Apply to keep this change.'){
  const amount=Number($('#strength').value);
  const channels=$('#channels').value;
  result=source===original&&amount===100&&channels==='rgb'?negative:filter(source,amount/100,channels);
  $('#amount').textContent=amount+'%';
  $('#operation').textContent=`// For each selected channel\nconst negative = 255 - value;\nconst mix = ${amount/100};\nconst next = value +\n  (negative - value) * mix;\n\n// Alpha stays unchanged.`;
  $('#report').textContent=message;
  $('#historySize').textContent=snapshots.length+' / 12 saved images · '+(snapshots.length*original.data.byteLength).toLocaleString('en-US')+' bytes';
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
