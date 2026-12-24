// Each plate is a chapter, not a physical part of V8. The reader stays unchanged.
(()=>{
 const atlas=$('#atlas'),strip=$('#tourStrip'),stack=$('#planes'),cover=$('#cover');
 const title=$('#tourText'),read=$('#readLayer'),advance=$('#advanceLayer'),ruler=$('#ruler');
 const data=[
   ['V8','JAVASCRIPT','#ff915e','In this chapter, you’ll trace a click from Chrome to V8 and see how JavaScript turns a photo into a negative. Drag the divider to compare the original photo with the result.','Click  →  JavaScript  →  pixels'],
   ['2008','CHROME','#8fc5ff','In this chapter, you’ll learn why V8 now runs some code right away and saves other work for later. Follow the timeline from Chrome’s first release to Maglev.','2006  ·  2008  ·  2017  ·  2023'],
   ['AST','PARSER','#6edacb','In this chapter, you’ll learn to read a syntax tree and see why V8 subtracts before it returns the result. Trace the two branches back to the minus sign.','return (255 − value)'],
   ['231','IGNITION','#ffc86c','In this chapter, you’ll follow Ignition, V8’s interpreter, as it turns a red value of 24 into 231. Watch where it keeps 255 while it loads the next number.','255 − 24  →  231'],
   ['RAM','MEMORY','#b4b6ff','In this chapter, you’ll learn how a photo and its preview can share the same bytes in memory. You’ll test what happens when you edit just one of them.','2 views  →  1 shared buffer'],
   ['JIT','OPTIMIZE','#ff947d','In this chapter, you’ll see how V8 speeds up repeated calls and what changes when a number becomes text. Try 24 and “24” to see why the difference matters.','invert(24)  →  invert("24")'],
   ['GC','COLLECT','#acd984','In this chapter, you’ll find out why a tiny preview can keep a whole photo in memory and when V8 can free it. Follow the last link from your editing history to the photo.','History  →  preview  →  photo'],
   ['{ }','PLAYGROUND','#73d6fe','In this chapter, you’ll write a filter that swaps red and blue, then inspect a pixel to see what changed. Drag the divider to compare the two skies before you try the code.','return [b, g, r]']
 ];

 // The chapter opening gives a concrete task after the board previews it.
 const goals=[
   'One click changes millions of pixels. Follow the click through Chrome and see where V8 takes over.',
   'A page can load a dozen filters before you choose one. See how V8 decides which code to prepare first.',
   'Move a single line of code and the entire photo turns black. Read the syntax tree to find out why.',
   'Follow the red channel through four instructions. Where does Ignition keep 255 while it loads the value 24?',
   'Change one pixel in a thumbnail. If the original changes too, where are the two images stored?',
   'After thousands of numbers, your filter receives the text “24”. Find out what happens to the shortcut V8 learned.',
   'You deleted a photo. Why is it still in memory? Follow the last reference back to your editing history.'
 ];
 // Keep the accent phrase part of the heading for screen readers and selection.
 const headingEnds=['your code?', 'mattered.', 'meaning.', 'runs code.', 'a call?', 'teaches V8.', 'data alive?'];
 function chapterGoals(){
   chapterFrames.forEach((frame,i)=>{
     const heading=frame.querySelector('h2');
     const translated=!narrow.matches&&courseLanguage.armenian;
     const full=translated?hy.chapters[i].title.join(' '):story[i][1];
     const ending=translated?hy.chapters[i].title[1]:headingEnds[i];
     if(narrow.matches||!full.endsWith(ending))heading.textContent=full;
     else{
       const accent=document.createElement('span');
       accent.textContent=ending;
       heading.replaceChildren(full.slice(0,-ending.length),accent);
     }
     frame.style.setProperty('--chapter-ink',tones[i]);
     frame.querySelector('aside').firstChild.textContent=narrow.matches?summaries[i]:localText(goals[i],hy.chapters[i].goal);
   });
 }
 chapterGoals();
 narrow.addEventListener('change',chapterGoals);

 const wire=(j)=>{
   const x=46+j*14,end=117+j*7.55,bend=43+Math.abs(j-11)*2.35;
   return 'M'+x+' 19 V'+bend+' L'+end+' '+(bend+Math.abs(end-x)*.57)+' V108';
 };
 // Bake the detailed copper artwork into one reusable texture per layer.
 function texture(tint,index){
   const edge=range(4,i=>`<g transform="rotate(${i*90} 200 200)">
     ${range(23,j=>`<path d="${wire(j)}" stroke="${j%4===0?tint:'#a6bac1'}" opacity="${j%4===0?.93:.56}" stroke-width="1.25"/>
       <rect x="${43+j*14}" y="7" width="6" height="13" rx="1" fill="${j%3?tint:'#ffdcab'}" stroke="none"/>`)}
     ${range(20,j=>`<rect x="${114+j*8.8}" y="100" width="4.8" height="11" rx=".8" fill="#eed4ac" stroke="none"/>`)}
     ${range(6,j=>`<circle cx="${53+j*14}" cy="32" r="2" fill="#182026" stroke="${tint}" stroke-width=".85"/>`)}
     <circle cx="25" cy="25" r="10" fill="#171b20" stroke="${tint}" stroke-width="1.6"/>
     <circle cx="25" cy="25" r="6" fill="#49545a" stroke="#7d8787"/>
     <path d="m21 29 8-8" stroke="#12191d" stroke-width="2"/>
     <path d="M44 88h28l20 20v15" stroke="${tint}" opacity=".55"/><circle cx="44" cy="88" r="3" stroke="${tint}"/>
   </g>`);
   const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="960" height="960" fill="none">
     <defs><linearGradient id="board" x2=".92" y2="1"><stop stop-color="#556167"/><stop offset=".22" stop-color="#20282e"/><stop offset=".66" stop-color="#10171d"/><stop offset="1" stop-color="#384349"/></linearGradient>
     <linearGradient id="die" x2=".9" y2=".8"><stop stop-color="#ffffff" stop-opacity=".27"/><stop offset=".6" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#141617" stop-opacity=".12"/></linearGradient></defs>
     <rect x="1.5" y="1.5" width="397" height="397" rx="19" fill="url(#board)" stroke="${tint}" stroke-width="3"/>
     <rect x="5" y="5" width="390" height="390" rx="16" stroke="#b5cdd8" opacity=".45"/>
     ${edge}
     <rect x="105" y="105" width="190" height="190" rx="9" fill="#16191a" stroke="${tint}" stroke-width="2.3"/>
     <rect x="111" y="111" width="178" height="178" rx="5" fill="${tint}"/>
     <rect x="111" y="111" width="178" height="178" rx="5" fill="url(#die)"/>
     <rect x="117" y="117" width="166" height="166" rx="3" stroke="#202127" opacity=".38"/>
     ${range(8,j=>`<rect x="${132+j*18}" y="270" width="10" height="4" fill="#191c20" opacity="${j<=index?.8:.16}"/>`)}
   </svg>`;
   return 'data:image/svg+xml,'+encodeURIComponent(svg);
 }
 /* reverse faces */
 let boards=[],lights;
 function construct(){
   $('#calibration').innerHTML=`<svg viewBox="0 0 600 600" fill="none" stroke="currentColor">
    <circle cx="300" cy="300" r="269" stroke-width=".7" stroke-dasharray="4 8"/>
    <circle cx="300" cy="300" r="285" stroke-width=".7" opacity=".48"/>
    ${range(120,j=>`<path transform="rotate(${j*3} 300 300)" d="M300 15v${j%5?4:11}" stroke-width="${j%5?1:1.6}"/>`)}
    <path d="M12 300h36m504 0h36M300 9v24m0 534v24M70 65h16m-8-8v16m436-8h16m-8-8v16M70 535h16m-8-8v16m436-8h16m-8-8v16"/>
   </svg>`;
   const faces=[...data,['V8','INSIDE','#91abb5']];
   stack.innerHTML=faces.map(([mark,subtitle,tint],i)=>`<div class="circuitBoard" style="--metal:${tint}">
      <img draggable="false" class="surface" alt="" src="${texture(tint,Math.min(7,i))}">
      <i class="edge"></i><i class="edge right"></i>
      <div class="die ${mark.length>2?'wide':''}"><strong>${mark}</strong><span>${subtitle}</span></div>
      ${i<8?plateDiagram(i):''}
    </div>`).join('');
   boards=[...stack.children].map(el=>({el,die:el.querySelector('.die')}));
   lights=document.createElementNS('http://www.w3.org/2000/svg','svg');
   lights.setAttribute('viewBox','0 0 400 400');lights.setAttribute('class','tracers');
   lights.innerHTML=range(4,i=>`<g transform="rotate(${90*i} 200 200)"><path d="${wire(4)}"/><path d="${wire(16)}"/></g>`);
   ruler.innerHTML=range(8,()=>'<i></i>');
   strip.innerHTML=names.map((name,i)=>`<button type="button" data-layer="${i+1}" style="--key:${data[i][2]}" aria-label="Preview chapter ${i+1}, ${name}"><span>${pad(i+1)}</span>${name}</button>`).join('');
 }
 let current=-1,step=0,boardSize=0,stageHeight=0,stageWidth=0;
 const courseIntro='<h1>Inside the<br><span>V8 engine.</span></h1><p>How does a click turn a photo into a negative? Flip through eight layers to follow the code from Chrome to the last pixel. At the end, you’ll write a filter of your own.</p>';
 function relabelBoards(){
   if(!boards.length)return;
   const labels=localText(names,hy.names);
   [...strip.children].forEach((button,i)=>{
     button.lastChild.data=labels[i];
     button.setAttribute('aria-label',localText('Preview chapter ','Նախադիտել գլուխ ')+(i+1)+', '+labels[i]);
   });
   for(const el of stack.querySelectorAll('.lessonFace text')){
     const en=el.dataset.english||el.textContent;
     if(!hy.boards[en])continue;
     el.dataset.english=en;
     el.textContent=localText(en,hy.boards[en]);
   }
 }
 function describe(k,refresh=false){
   const n=Math.max(0,k-1),[,,tint,copy]=data[n];
   const initial=current===-1||refresh;
   for(const el of title.children)el.getAnimations().forEach(a=>a.cancel());
   current=k;
   atlas.style.setProperty('--accent',tint);
   $('#editionLine').textContent=k?localText('Chapter ','Գլուխ ')+pad(k)+'  /  08':localText('JavaScript in motion','JavaScript-ը գործողության մեջ');
   title.innerHTML=k?'<h2 lang="'+(courseLanguage.armenian&&/[ա-ֆԱ-Ֆ]/.test(hy.names[n])?'hy':'en')+'" class="'+(names[n].length>=12?'long':'')+'">'+localText(names,hy.names)[n]+'</h2><p>'+localText(copy,hy.previews[n])+'</p>':localText(courseIntro,hy.intro);
   $('#sample').textContent=k===8?localText('Next · Chapter 01','Հաջորդը՝ գլուխ 01'):k?localText('Board ','Շերտ ')+pad(k)+' / 08':localText('Scroll to flip','Ոլորիր՝ բացելու համար');
   read.href='#chapter'+(n+1);
   read.textContent=k===8?localText('Open playground','Բացել Playground-ը'):localText('Open chapter ','Բացել գլուխ ')+pad(n+1);
   nextLabel.textContent=k===0?localText('Flip the stack','Բացել շերտերը'):k===8?localText('Start reading','Սկսել կարդալ'):localText('Next layer','Հաջորդ շերտը');
   advance.setAttribute('aria-label',k===8?localText('Start chapter 01','Սկսել առաջին գլուխը'):localText('Next layer','Հաջորդ շերտը'));
   back.disabled=k===0;
   [...strip.children].forEach((button,i)=>{
      if(i===k-1)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
      ruler.children[i].classList.toggle('at',i===k-1);
   });
   if(!initial&&!frozen){
     bookMotion.appear(title.querySelector('p'),300,45);
     bookMotion.animate(title.firstElementChild,[{clipPath:'inset(0 0 100% 0)',translate:'0 12px'},{clipPath:'inset(0 0 -12% 0)',translate:'0 0'}],340);
   }
 }
 // A position of 0 is the assembled stack. At each integer 1–8 a board
 // faces the reader. Fractional positions are reversible, including on drag.
 let position=0,target=0,raf=0,inside=false,drag=null;
 const bench=$('#workbench'),back=$('#prevPlate'),nextLabel=$('#flipNext span'),beam=$('#rays');

 const wipe=$('#wipeControl');
 function updateWipe(){
   const show=inside&&(current===1||current===8)&&!raf&&!drag;
   wipe.hidden=!show;
   if(!show)return;
   const board=boards[current-1].el.querySelector('.lessonFace');
   const r=board.getBoundingClientRect(),parent=wipe.parentElement.getBoundingClientRect();
   wipe.value=board.dataset.cut||50;
   wipe.style.left=(r.left-parent.left+r.width*49/400)+'px';
   wipe.style.top=(r.top-parent.top+r.height*194/400)+'px';
   wipe.style.width=(r.width*302/400)+'px';
 }
 wipe.oninput=()=>{
   const board=boards[current-1]?.el.querySelector('.lessonFace');
   if(!board)return;
   board.dataset.cut=wipe.value;
   const delta=(Number(wipe.value)-50)*3.02;
   const [clip,knob]=board.querySelectorAll('.filterCut');
   clip.style.animation=knob.style.animation='none';
   clip.setAttribute('width',151+delta);
   knob.setAttribute('transform','translate('+delta+' 0)');
 };
 const mix=(a,b,t)=>a+(b-a)*t, wave=t=>Math.sin(Math.PI*t);
 const phase=(x,start,end)=>ease((x-start)/(end-start));
 function pose(v,caption=null,skip=null){
   position=Math.min(8,Math.max(0,v));
   const k=Math.floor(position),t=position-k;
   const chapter=caption??Math.round(position);
   if(current!==chapter)describe(chapter);
   const opening=skip&&skip.from===0?skip.t:skip&&skip.to===0?1-skip.t:position;
   const compact=phase(opening,.05,.76);
   const lowY=stageHeight*mix(-.04,.262,compact);
   const baseScale=mix(1,Math.min(.375,stageHeight/boardSize*.208),compact);
   const baseTilt=54+compact*8;
   const yaw=-32+compact*5;
   const upY=-stageHeight*.16;
   const fullSize=Math.min(stageHeight*.552,stageWidth*.64);
   const frontZ=82;
   const frontScale=fullSize/boardSize*(1-frontZ/1850);
   const spacing=boardSize*.041*baseScale;
   const onDeck=Math.min(8,skip?(skip.t<.35?skip.from:skip.to):k+(t>.31?1:0));
   if(!frozen&&lights.parentElement!==boards[onDeck].el)boards[onDeck].el.append(lights);
   if(frozen)lights.remove();
   beam.style.opacity=compact*(.64+.36*wave(t));
   // Offset each board along the stack normal. Its center becomes the pivot
   // when it lifts clear of the board below and makes a half turn.
   boards.forEach(({el,die},i)=>{
     let out=phase(position-i-1,0,.61);
     let local=clamp(position-i);
     let first=i===0;
     if(skip){
       // Keep a direct chapter pick to two airborne plates, even for 01 → 08.
       first=skip.from===0||skip.to===0;
       out=0;
       if(i===skip.from-1){
         local=skip.to===0?1-skip.t:1;
         out=skip.to===0?0:phase(skip.t,0,.61);
       }else if(i===skip.to-1)local=skip.t;
       else{
         local=0;
         if(i<(skip.t>.34?skip.to:skip.from)-1)out=1;
       }
     }
     if(out>=1){el.hidden=true;el.classList.remove('showing');return}
     el.hidden=false;
     const launch=phase(local,first?0:.17,.92);
     const flip=phase(local,first ? .13 : .31,.94);
     const flare=wave(launch);
     const stackDepth=(4-i+position*.51)*spacing;
     const sy=lowY-stackDepth*Math.sin(baseTilt*Math.PI/180);
     const sz=stackDepth*Math.cos(baseTilt*Math.PI/180);
     const arc=wave(out);
     const x=-fullSize*.15*flare+stageWidth*.88*out;
     const y=mix(sy,upY,launch)-fullSize*(.095*flare+.28*arc+.23*out);
     const z=mix(sz,frontZ,launch)+fullSize*(.26*flare+.18*arc-.6*out);
     const rx=baseTilt*(1-flip)-9*wave(flip)+out*44;
     const ry=180*flip+142*out;
     const rz=yaw*(1-flip)+10*flare-26*out;
     const zoom=mix(baseScale,frontScale,launch)*(1+.034*flare-.47*out);
     const tr=`translate3d(${x}px,${y}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale3d(${zoom},${zoom},${zoom})`;
     if(el.style.transform!==tr)el.style.transform=tr;
     die.style.transform='translateZ(2.4px) rotateZ('+(-yaw)+'deg)';
     el.classList.toggle('showing',flip>.79&&out===0);
   });
 }
 function animateTo(k,save=true){
   if(!inside||!boards.length)return;
   wipe.hidden=true;
   cancelAnimationFrame(raf);raf=0;
   target=Math.min(8,Math.max(0,k));
   if(save)window.scrollTo({top:Math.round(target*step),behavior:'instant'});
   const from=position,distance=target-from,previous=current;
   if(frozen||Math.abs(distance)<.002){pose(target);updateWipe();return}
   const start=performance.now();
   // Direct picks skip the middle diagrams. Dragging always follows the hand.
   const jump=Math.abs(target-previous)>1;
   const duration=jump?1010:Math.max(310,Math.sqrt(Math.abs(distance))*(previous===0?1120:985));
   function move(now){
     const t=clamp((now-start)/duration);
     if(jump){
       pose(mix(from,target,t),t<.45?previous:target,{from:previous,to:target,t});
     }else pose(mix(from,target,t));
     if(t<1)raf=requestAnimationFrame(move);
     else{raf=0;pose(target);updateWipe()}
   }
   raf=requestAnimationFrame(move);
 }
 function manual(k){
   if(chapterTurn.entering)return;
   if(k>8){
     if(raf){cancelAnimationFrame(raf);raf=0;pose(8)}
     chapterTurn.go('#chapter1',true);
     return;
   }
   animateTo(k);
 }
 $('#flipNext').onclick=()=>manual(target+1);
 function check(){
   const desktop=!narrow.matches&&!document.body.classList.contains('coding');
   if(desktop&&!step){
     step=(cover.offsetHeight-atlas.offsetHeight)/8.45;
     boardSize=stack.offsetWidth;
     stageHeight=bench.offsetHeight;
     stageWidth=bench.offsetWidth;
     stackEntry.measure(step,cover.offsetHeight,header.offsetHeight,stageHeight,boardSize);
   }
   const on=desktop&&scrollY<stackEntry.end-1;
   const joining=stackEntry.scene(scrollY,on);
   document.body.classList.toggle('touring',on);
   if(!on){
     if(inside){cancelAnimationFrame(raf);raf=0;drag=null;wipe.hidden=true;lights?.remove()}
     inside=false;return;
   }
   if(!boards.length){construct();relabelBoards()}
   const next=Math.min(8,Math.round(scrollY/step));
   if(!inside){inside=true;target=next;pose(next);updateWipe()}
   else if(!drag&&next!==target){animateTo(next,false)}
   if(joining)wipe.hidden=true;
   else if(next===8&&wipe.hidden&&!drag&&!raf)updateWipe();
 }
 function resize(){
   step=0;check();
   if(inside){pose(position);updateWipe()}
 }
 function acceptsInput(){
   return inside&&!document.querySelector('dialog[open]')&&scrollY<=stackEntry.end&&!document.body.classList.contains('coding');
 }
 // Let the browser scroll normally outside the tour and at its outer edges.
 // Consume a trackpad's inertia as part of the same gesture, not new chapters.
 let lastWheel=-Infinity,direction=0,used=false,amount=0,priorTravel=0;
 addEventListener('wheel',event=>{
   if(!acceptsInput()||event.ctrlKey||event.metaKey||event.defaultPrevented)return;
   if(drag){event.preventDefault();return}
   const delta=Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:event.deltaY;
   if(!delta)return;
   const dir=Math.sign(delta),gap=event.timeStamp-lastWheel;
   const travel=Math.abs(delta)*(event.deltaMode===0?1:30);
   // A long frame can spread one inertial tail across multiple events.
   // Allow a new push once the board settles, even after a short pause.
   const coast=travel<priorTravel&&travel<32;
   const fresh=gap>(coast?230:145)||(used&&travel>Math.max(12,priorTravel*1.65))||
     (gap>45&&travel>=36&&Math.abs(travel-priorTravel)<1);
   if(dir!==direction||(!raf&&fresh)){
     amount=0;
     used=false;
   }
   lastWheel=event.timeStamp;direction=dir;priorTravel=travel;
   if(!used&&target===0&&dir<0)return;
   event.preventDefault();
   if(used||raf||!event.cancelable)return;
   if(scrollY>stackEntry.start+1&&dir<0){used=true;manual(8);return}
   amount+=travel;
   if(amount<26)return;
   used=true;amount=0;
   manual(target+dir);
 },{passive:false});
 bench.addEventListener('pointerdown',event=>{
   if(!acceptsInput()||event.button!==0||!event.isPrimary)return;
   wipe.hidden=true;cancelAnimationFrame(raf);raf=0;
   drag={x:event.clientX,y:event.clientY,at:Math.round(position),v:position,id:event.pointerId};
   bench.setPointerCapture(event.pointerId);bench.classList.add('dragging');
 });
 function deltaOf(e){
   const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
   return Math.abs(dx)>Math.abs(dy)?dx:dy;
 }
 bench.addEventListener('pointermove',event=>{
   if(!drag||drag.id!==event.pointerId||frozen)return;
   const d=deltaOf(event)/Math.max(115,boardSize*.54);
   pose(Math.max(drag.at-1,Math.min(drag.at+1,drag.v+d)));
 });
 function release(event){
   if(!drag||drag.id!==event.pointerId)return;
   const d=event.type==='pointerup'?deltaOf(event):0;
   const goal=Math.abs(d)>20?drag.at+Math.sign(d):drag.at;
   drag=null;bench.classList.remove('dragging');
   manual(goal);
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])bench.addEventListener(name,release);
 addEventListener('keydown',e=>{
   if(chapterTurn.entering||!acceptsInput()||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||e.target.closest('input,select,textarea,[contenteditable]'))return;
   if(e.key===' '&&e.target.closest('button,a'))return;
   const d=({' ':e.shiftKey?-1:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1,ArrowDown:1,ArrowRight:1,PageDown:1})[e.key];
   if(!d||target===0&&d<0)return;
   e.preventDefault();if(!e.repeat&&!raf)manual(target+d);
 });
 strip.onclick=e=>{const b=e.target.closest('button');if(b)manual(Number(b.dataset.layer))};
 advance.onclick=()=>manual(target+1);
 back.onclick=()=>manual(target-1);
 addEventListener('scroll',check,{passive:true});
 addEventListener('resize',resize);
 addEventListener('hashchange',resize);
 motionPreference.addEventListener('change',()=>{if(inside){animateTo(target,false)}});
 courseLanguage.onChange(()=>{
   chapterGoals();
   relabelBoards();
   if(current>=0)describe(current,true);
 });
 new ResizeObserver(resize).observe(atlas);
 check();
})();
