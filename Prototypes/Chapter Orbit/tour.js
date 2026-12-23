// Each plate is a chapter, not a physical part of V8. The reader stays unchanged.
(()=>{
 const atlas=$('#atlas'),strip=$('#tourStrip'),stack=$('#planes'),cover=$('#cover');
 const title=$('#tourText'),read=$('#readLayer'),advance=$('#advanceLayer');
 const data=[
   ['V8','JAVASCRIPT','#ff915e','You click Negative in a photo editor. Chrome handles the click and asks V8 to run the JavaScript that changes the pixels.','Click  →  JavaScript  →  pixels'],
   ['2008','CHROME','#8fc5ff','When Chrome launched in 2008, V8 turned JavaScript directly into machine code. What did that choice cost when a page first opened?','2006  ·  2008  ·  2017  ·  2023'],
   ['AST','PARSER','#6edacb','In return 255 - value, the subtraction happens before the return. The parser records that relationship in a tree.','return (255 − value)'],
   ['231','IGNITION','#ffc86c','Ignition follows small instructions called bytecode. Give it a red channel of 24 and follow the subtraction that turns it into 231.','255 − 24  →  231'],
   ['RAM','MEMORY','#b4b6ff','A preview can show a single pixel and still keep the whole photo in memory. Both views can point to the same bytes.','2 views  →  1 shared buffer'],
   ['JIT','OPTIMIZE','#ff947d','The same filter runs millions of times. V8 can use what it learns to make the next call faster. What if a number suddenly becomes text?','invert(24)  →  invert("24")'],
   ['GC','COLLECT','#acd984','The editor closes, but a thumbnail remains in your history. Follow the last reference to see when the picture’s memory can be reused.','History  →  preview  →  photo'],
   ['{ }','PLAYGROUND','#73d6fe','Take over the filter. Swap the red and blue channels, run the code and inspect the exact pixel you changed.','return [b, g, r]']
 ];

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
   beam.innerHTML=`<svg viewBox="0 0 800 114" preserveAspectRatio="none" fill="none" stroke="currentColor">
      <ellipse cx="400" cy="57" rx="397" ry="54" opacity=".48"/>
      <ellipse cx="400" cy="57" rx="380" ry="46" stroke-dasharray="3 8" opacity=".58"/>
      <path d="M260 107 Q400 116 540 107" stroke-width="2"/>
      <circle cx="400" cy="110" r="3" fill="currentColor"/></svg>`;
   strip.innerHTML=names.map((name,i)=>`<button type="button" data-layer="${i+1}" style="--key:${data[i][2]}" aria-label="Preview chapter ${i+1}, ${name}"><span>${pad(i+1)}</span>${name}</button>`).join('');
 }
 let current=-1,step=0,boardSize=0,stageHeight=0,stageWidth=0;
 const courseIntro='<h1>Inside the<br><span>V8 engine.</span></h1><p>How does a click turn a photo into a negative? Follow eight layers of JavaScript, from the first instruction to the last pixel.</p>';
 function describe(k){
   const n=Math.max(0,k-1),[,,tint,copy,sample]=data[n];
   const initial=current===-1;
   for(const el of title.children)el.getAnimations().forEach(a=>a.cancel());
   current=k;
   atlas.style.setProperty('--accent',tint);
   $('#editionLine').textContent=k?'Chapter '+pad(k)+'  /  08':'JavaScript in motion';
   title.innerHTML=k?'<h2 class="'+(names[n].length>=12?'long':'')+'">'+names[n]+'</h2><p>'+copy+'</p>':courseIntro;
   $('#sample').textContent=k?'Layer '+pad(k)+' / 08':'Scroll to rotate';
   read.href='#chapter'+(n+1);
   read.textContent=k===8?'Open playground':'Open chapter '+pad(n+1);
   advance.setAttribute('aria-label',k===8?'Return to cover':'Next layer');
   back.disabled=k===0;
   [...strip.children].forEach((button,i)=>{
      if(i===k-1)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
   });
   if(!initial&&!frozen){
     bookMotion.appear(title.querySelector('p'),460,60);
     bookMotion.animate(title.firstElementChild,[{clipPath:'inset(0 0 100% 0)',translate:'0 12px'},{clipPath:'inset(0 0 -12% 0)',translate:'0 0'}],510);
   }
 }
 // A position of 0 is the assembled stack. At each integer 1–8 a board
 // faces the reader. Fractional positions are reversible, including on drag.
 let position=0,target=0,raf=0,inside=false,drag=null;
 const bench=$('#workbench'),back=$('#prevPlate'),play=$('#playTour'),beam=$('#rays');
 let auto=false,timer=0,settled=-Infinity;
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
   setAuto(false);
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
 // Start with a single stack. Rotate the reverse faces into a curved row.
 // A continuous center keeps direct manipulation and timed moves in sync.
 let spread=0,center=0;
 const faceSize=()=>Math.min(stageHeight*.63,stageWidth*.48);
 function pose(v,caption=null,route=null){
   position=Math.min(8,Math.max(0,v));
   const chapter=caption??Math.round(position);
   if(current!==chapter)describe(chapter);
   spread=route?.open??clamp(position);
   center=route?.center??Math.max(0,position-1);
   const size=faceSize(),yaw=-32,tilt=54;
   if(!frozen&&spread<1&&!lights.parentElement)boards[0].el.append(lights);
   if(frozen||spread===1)lights.remove();
   beam.style.opacity=spread;
   beam.style.width=size*1.87+'px';
   beam.style.top=(stageHeight*.45+size*.49)+'px';
   beam.style.height=size*.27+'px';
   boards.forEach(({el,die},i)=>{
     // The two outer plates turn away, then tuck behind the middle plate.
     const d=((i-center+12)%8)-4,a=Math.abs(d),sign=Math.sign(d);
     const side=Math.min(1,a),far=clamp(a-1);
     const depth=(4-i)*boardSize*.041;
     const sy=-stageHeight*.04-depth*Math.sin(tilt*Math.PI/180);
     const sz=depth*Math.cos(tilt*Math.PI/180);
     const away=i===8?1:phase(a,1.08,1.97);
     const open=spread;
     if(open===1&&away===1){el.hidden=true;el.classList.remove('showing');return}
     el.hidden=false;
     const zEnd=78-size*(.83*side+far*.67);
     const perspective=1-zEnd/1850;
     const arcX=size*(.70*Math.sin(side*1.39)/Math.sin(1.39)+.138*far);
     const factor=(1-away)*perspective*size/boardSize*(1-.31*side-.12*far);
     const scale=away===1?1-phase(open,0,.36):mix(1,factor,open);
     if(scale<.015){el.hidden=true;return}
     const x=sign*arcX*perspective*open*(1-away);
     const y=mix(sy,stageHeight*(.07*perspective-.12)+size*(.035*side+.025*far),open)-size*.12*wave(open)*(1-.53*side);
     const z=mix(sz,zEnd,open)+size*.16*wave(open)*(1-side);
     const rx=tilt*(1-open)-wave(open)*14;
     const ry=(180+sign*(54*side+21*far))*open;
     const rz=yaw*(1-open)+sign*open*side*2.3;
     el.style.transform='translate3d('+x+'px,'+y+'px,'+z+'px) rotateX('+rx+'deg) rotateY('+ry+'deg) rotateZ('+rz+'deg) scale3d('+scale+','+scale+','+scale+')';
     die.style.transform='translateZ(2.4px) rotateZ('+(-yaw)+'deg)';

     el.classList.toggle('showing',open>.81&&a<.29);
   });
 }
 function setAuto(enabled){
   auto=enabled;
   clearTimeout(timer);
   play.classList.remove('timing');
   play.querySelector('span').textContent=enabled?'Pause tour':'Play tour';
   play.querySelector('path').setAttribute('d',enabled?'M4 3H8V17H4ZM12 3H16V17H12Z':'M4 2 18 10 4 18Z');
 }
 function waitForReader(){
   updateWipe();
   if(!auto)return;
   if(target===8){setAuto(false);return}
   play.classList.add('timing');
   timer=setTimeout(()=>{
     play.classList.remove('timing');
     if(auto&&acceptsInput()&&!document.hidden)animateTo(target+1);
     else setAuto(false);
   },7500);
 }
 function animateTo(k,save=true){
   if(!inside||!boards.length)return;
   wipe.hidden=true;
   cancelAnimationFrame(raf);raf=0;
   target=Math.min(8,Math.max(0,k));
   if(save)window.scrollTo({top:Math.round(target*step),behavior:'instant'});
   const from=position,distance=target-from,previous=current;
   if(frozen||(Math.abs(distance)<.002&&(!target||Math.abs(center-target+1)<.002)&&Math.abs(spread-Number(!!target))<.002)){pose(target);waitForReader();return}
   const start=performance.now();
   // Fold the row back into one object for a distant pick. Reopen directly
   // on the requested diagram, without flashing unrelated chapter content.
   const origin=center,opening=spread,end=Math.max(0,target-1);
   const jump=opening>0&&target>0&&Math.abs(end-origin)>1.01;
   const travel=Math.max(Math.abs(opening-Number(!!target)),target&&opening?Math.abs(end-origin):0);
   const duration=jump?2320:Math.max(480,Math.sqrt(travel)*(target===0||!opening?1830:1480));
   function move(now){
     const t=clamp((now-start)/duration);
     const u=ease(t);
     const open=jump?(t<.5?opening*(1-ease(t*2)):ease(t*2-1)):mix(opening,Number(!!target),u);
     const at=jump?(t<.5?origin:end):!opening?end:!target?origin:mix(origin,end,u);
     pose(mix(from,target,u),t<.48?previous:target,{open,center:at});
     if(t<1)raf=requestAnimationFrame(move);
     else{raf=0;settled=performance.now();pose(target);waitForReader()}
   }
   raf=requestAnimationFrame(move);
 }
 function manual(k){setAuto(false);animateTo(k)}
 wipe.addEventListener('focus',()=>setAuto(false));
 play.onclick=()=>{
   if(auto){setAuto(false);return}
   setAuto(true);
   if(target===0||target===8)animateTo(1);
   else if(!raf)waitForReader();
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)setAuto(false)});
 document.addEventListener('click',event=>{
   if(event.target.closest('dialog,header,#readLayer'))setAuto(false);
 },true);
 function check(){
   const desktop=!narrow.matches&&!document.body.classList.contains('coding');
   if(desktop&&!step){
     step=(cover.offsetHeight-atlas.offsetHeight)/8.45;
     boardSize=stack.offsetWidth;
     stageHeight=bench.offsetHeight;
     stageWidth=bench.offsetWidth;
   }
   const on=desktop&&scrollY<cover.offsetHeight-header.offsetHeight-1;
   document.body.classList.toggle('touring',on);
   if(!on){
     if(inside){cancelAnimationFrame(raf);raf=0;drag=null;wipe.hidden=true;lights?.remove();setAuto(false)}
     inside=false;return;
   }
   if(!boards.length)construct();
   const next=Math.min(8,Math.round(scrollY/step));
   if(!inside){inside=true;target=next;pose(next);updateWipe()}
   else if(!drag&&next!==target){setAuto(false);animateTo(next,false)}
 }
 function resize(){
   step=0;check();
   if(inside){pose(position,current,{open:spread,center});updateWipe()}
 }
 function acceptsInput(){
   return inside&&!document.querySelector('dialog[open]')&&scrollY<=8.45*step+2&&!document.body.classList.contains('coding');
 }
 // Let the browser scroll normally outside the tour and at its outer edges.
 // Consume a trackpad's inertia as part of the same gesture, not new chapters.
 let lastWheel=-Infinity,direction=0,used=false,amount=0;
 addEventListener('wheel',event=>{
   if(!acceptsInput()||event.ctrlKey||event.metaKey||event.defaultPrevented||drag)return;
   const delta=Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:event.deltaY;
   if(!delta)return;
   const dir=Math.sign(delta),gap=event.timeStamp-lastWheel;
   const travel=Math.abs(delta)*(event.deltaMode===0?1:30);
   // A long frame can spread one inertial tail across multiple events.
   // Re-arm only after the leaf settles and the trackpad has gone quiet.
   if(dir!==direction||(!raf&&event.timeStamp-settled>330&&gap>(travel>=28?360:510))){
     amount=0;
     used=false;
   }
   lastWheel=event.timeStamp;direction=dir;
   if(raf&&dir===Math.sign(target-position)){event.preventDefault();used=true;return}
   if(!used&&((target===8&&dir>0)||(target===0&&dir<0)))return;
   event.preventDefault();
   if(used)return;
   amount+=travel;
   if(amount<20)return;
   used=true;amount=0;
   manual(target+dir);
 },{passive:false});
 bench.addEventListener('pointerdown',event=>{
   if(!acceptsInput()||event.button!==0||!event.isPrimary)return;
   if(raf&&Math.abs(Math.max(position-1,0)-center)>.01)return;
   wipe.hidden=true;setAuto(false);cancelAnimationFrame(raf);raf=0;
   drag={x:event.clientX,y:event.clientY,at:Math.round(position),v:position,id:event.pointerId};
   bench.setPointerCapture(event.pointerId);bench.classList.add('dragging');
 });
 function deltaOf(e){
   const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
   return Math.abs(dx)>Math.abs(dy)?dx:dy;
 }
 bench.addEventListener('pointermove',event=>{
   if(!drag){bench.classList.toggle('canPick',!!sideAt(event));return}
   if(drag.id!==event.pointerId||frozen)return;
   const d=deltaOf(event)/Math.max(125,boardSize*.68);
   pose(Math.max(drag.at-1,Math.min(drag.at+1,drag.v+d)));
 });
 function sideAt(event){
   if(raf||spread!==1)return 0;
   const box=bench.getBoundingClientRect();
   const x=(event.clientX-box.left-stageWidth*.46)/faceSize();
   const y=(event.clientY-box.top-stageHeight*.47)/faceSize();
   return Math.abs(x)>.51&&Math.abs(x)<.9&&Math.abs(y)<.35?Math.sign(x):0;
 }
 function release(event){
   if(!drag||drag.id!==event.pointerId)return;
   const d=event.type==='pointerup'?deltaOf(event):0;
   let goal=Math.abs(d)>26?drag.at+Math.sign(d):drag.at;
   if(event.type==='pointerup'&&Math.abs(d)<5&&spread===1){
     const side=sideAt(event);
     if(side)goal=1+(drag.at-1+side+8)%8;
   }
   drag=null;bench.classList.remove('dragging');
   animateTo(goal);
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])bench.addEventListener(name,release);
 addEventListener('keydown',e=>{
   if(!acceptsInput()||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||e.target.closest('input,select,textarea,[contenteditable]'))return;
   const d=({ArrowUp:-1,ArrowLeft:-1,PageUp:-1,ArrowDown:1,ArrowRight:1,PageDown:1})[e.key];
   if(!d||target===8&&d>0||target===0&&d<0)return;
   e.preventDefault();if(!e.repeat)manual(target+d);
 });
 strip.onclick=e=>{const b=e.target.closest('button');if(b)manual(Number(b.dataset.layer))};
 advance.onclick=()=>manual(target===8?0:target+1);
 back.onclick=()=>manual(target-1);
 addEventListener('scroll',check,{passive:true});
 addEventListener('resize',resize);
 addEventListener('hashchange',resize);
 motionPreference.addEventListener('change',()=>{if(inside){setAuto(false);animateTo(target,false)}});
 new ResizeObserver(resize).observe(atlas);
 check();
})();
