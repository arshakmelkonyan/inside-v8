// Each plate is a chapter, not a physical part of V8. The reader stays unchanged.
(()=>{
 const atlas=$('#atlas'),strip=$('#tourStrip'),stack=$('#planes'),cover=$('#cover');
 const title=$('#tourText'),read=$('#readLayer'),advance=$('#advanceLayer'),ruler=$('#ruler');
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
   const faces=[['V8','INSIDE','#ff915e'],...data];
   stack.innerHTML=faces.map(([mark,subtitle,tint],i)=>`<div class="circuitBoard" style="--metal:${tint}">
      <img draggable="false" class="surface" alt="" src="${texture(tint,Math.max(0,i-1))}">
      <div class="die ${mark.length>2?'wide':''}"><strong>${mark}</strong><span>${subtitle}</span></div>
      ${i<8?plateDiagram(i):''}
    </div>`).join('');
   boards=[...stack.children].map(el=>({el,die:el.querySelector('.die')}));
   stack.insertAdjacentHTML('beforeend','<div class="hinges"><i></i><i></i></div>');
   lights=document.createElementNS('http://www.w3.org/2000/svg','svg');
   lights.setAttribute('viewBox','0 0 400 400');lights.setAttribute('class','tracers');
   lights.innerHTML=range(4,i=>`<g transform="rotate(${90*i} 200 200)"><path d="${wire(4)}"/><path d="${wire(16)}"/></g>`);
   ruler.innerHTML=range(8,()=>'<i></i>');
   strip.innerHTML=names.map((name,i)=>`<button type="button" data-layer="${i+1}" aria-label="Preview chapter ${i+1}, ${name}"><span>${pad(i+1)}</span>${name}</button>`).join('');
 }
 let current=-1,step=0,boardSize=0;
 const courseIntro='<h1>Inside the<br><span>V8 engine.</span></h1><p>How does a click turn a photograph into a negative? Swipe up or scroll to unfold the eight layers of this story.</p>';
 function describe(k){
   const n=Math.max(0,k-1),[,,tint,copy,sample]=data[n];
   const initial=current===-1;
   for(const el of title.children)el.getAnimations().forEach(a=>a.cancel());
   current=k;
   atlas.style.setProperty('--accent',tint);
   $('#editionLine').textContent=k?'Chapter '+pad(k)+'  /  08':'JavaScript in motion';
   title.innerHTML=k?'<h2 class="'+(names[n].length>=12?'long':'')+'">'+names[n]+'</h2><p>'+copy+'</p>':courseIntro;
   $('#sample').textContent=k?sample:'Scroll or drag to unfold';
   read.href='#chapter'+(n+1);
   read.textContent=k===8?'Open playground':'Open chapter '+pad(n+1);
   advance.textContent=k===8?'Close all ↑':k?'Unfold next ↓':'Unfold ↓';
   $('#foldBack').disabled=k===0;
   [...strip.children].forEach((button,i)=>{
      if(i===k-1)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
      ruler.children[i].classList.toggle('at',i===k-1);
   });
   if(!initial&&!frozen){
     bookMotion.appear(title.querySelector('p'),300,45);
     bookMotion.animate(title.firstElementChild,[{clipPath:'inset(0 0 100% 0)',translate:'0 12px'},{clipPath:'inset(0 0 -12% 0)',translate:'0 0'}],340);
   }
 }
 // The cover and the eight diagrams share the same physical hinge.
 // Opening a leaf exposes its printed back and the next chip face together.
 let position=0,target=0,raf=0,inside=false,drag=null;
 const bench=$('#workbench'),back=$('#foldBack');
 function pose(v,caption=null){
   position=Math.min(8,Math.max(0,v));
   const chapter=caption??Math.round(position);
   if(current!==chapter){
     describe(chapter);
     if(chapter>0&&!frozen){
        const labels=boards[chapter-1].el.querySelectorAll('.reverse svg text');
        labels.forEach((label,i)=>{
          label.getAnimations().forEach(animation=>animation.cancel());
          bookMotion.animate(label,[{opacity:.2},{opacity:1}],255,Math.min(5,i)*37);
        });
     }
   }
   const opened=ease(position);
   const face=Math.min(8,Math.floor(position+.46));
   if(!frozen&&lights.parentElement!==boards[face].el)boards[face].el.append(lights);
   if(frozen)lights.remove();
   const fraction=position%1;
   const tilt=53+opened*4;
   const yaw=-33+opened*29+Math.sin(fraction*Math.PI)*3.2;
   const zoom=1-.2*opened;
   const offset=opened*boardSize*.235;
   stack.style.transform=`translate(-50%,-50%) translateY(${offset}px) scale3d(${zoom*(1+.07*opened)},${zoom},${zoom}) rotateX(${tilt}deg) rotateZ(${yaw}deg)`;
   const spacing=Math.max(7,boardSize*.038);
   boards.forEach(({el,die},i)=>{
     const part=clamp(position-i);
     // Rest opened boards behind the current diagram like pages of a bound book.
     const degrees=part*111+Math.max(0,position-i-1)*3.3;
     const depth=spacing*(4*(1-opened)-Math.max(0,i-position));
     el.style.transform=`translateZ(${depth}px) rotateX(${degrees}deg)`;
     die.style.transform='translateZ(2.4px) rotateZ('+(-yaw)+'deg)';
   });
   stack.lastElementChild.style.transform='translateZ('+(spacing*4*(1-opened)+7)+'px)';
 }
 function animateTo(k,save=true){
   if(!inside||!boards.length)return;
   cancelAnimationFrame(raf);raf=0;
   target=Math.min(8,Math.max(0,k));
   if(save)window.scrollTo({top:Math.round(target*step),behavior:'instant'});
   const from=position,distance=target-from,previous=current;
   if(frozen||Math.abs(distance)<.002){pose(target);return}
   const duration=Math.min(1060,590+100*Math.abs(distance));
   const start=performance.now();
   function move(now){
     const t=clamp((now-start)/duration);
     // Accelerate off the hinge and ease into the reading position.
     const phase=t*t*(3-2*t);
     pose(from+distance*phase, Math.abs(distance)>1.05?(t<.42?previous:target):null);
     raf=t<1?requestAnimationFrame(move):0;
   }
   raf=requestAnimationFrame(move);
 }
 function check(){
   const desktop=!narrow.matches&&!document.body.classList.contains('coding');
   if(desktop&&!step){
     step=(cover.offsetHeight-atlas.offsetHeight)/8.45;
     boardSize=stack.offsetWidth;
   }
   const on=desktop&&scrollY<cover.offsetHeight-header.offsetHeight-1;
   document.body.classList.toggle('touring',on);
   if(!on){
     if(inside){cancelAnimationFrame(raf);raf=0;drag=null;lights?.remove()}
     inside=false;return;
   }
   if(!boards.length)construct();
   const next=Math.min(8,Math.round(scrollY/step));
   if(!inside){inside=true;target=next;pose(next)}
   else if(!drag&&next!==target)animateTo(next,false);
 }
 function resize(){
   step=0;check();
   if(inside)pose(position);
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
   if(dir!==direction||(!raf&&gap>(travel>=28?225:490))){
     amount=0;
     used=false;
   }
   lastWheel=event.timeStamp;direction=dir;
   if(!used&&((target===8&&dir>0)||(target===0&&dir<0)))return;
   event.preventDefault();
   if(used)return;
   amount+=travel;
   if(amount<20)return;
   used=true;amount=0;
   animateTo(target+dir);
 },{passive:false});
 bench.addEventListener('pointerdown',event=>{
   if(!acceptsInput()||event.button!==0||!event.isPrimary)return;
   cancelAnimationFrame(raf);raf=0;
   drag={x:event.clientX,y:event.clientY,at:Math.round(position),v:position,id:event.pointerId};
   bench.setPointerCapture(event.pointerId);bench.classList.add('dragging');
 });
 function deltaOf(e){
   const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
   return Math.abs(dx)>Math.abs(dy)?dx:dy;
 }
 bench.addEventListener('pointermove',event=>{
   if(!drag||drag.id!==event.pointerId||frozen)return;
   const d=deltaOf(event)/Math.max(125,boardSize*.68);
   pose(Math.max(drag.at-1,Math.min(drag.at+1,drag.v+d)));
 });
 function release(event){
   if(!drag||drag.id!==event.pointerId)return;
   const d=event.type==='pointerup'?deltaOf(event):0;
   const goal=drag.at+(Math.abs(d)>26?Math.sign(d):0);
   drag=null;bench.classList.remove('dragging');
   animateTo(goal);
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])bench.addEventListener(name,release);
 addEventListener('keydown',e=>{
   if(!acceptsInput()||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||e.target.closest('input,select,textarea,[contenteditable]'))return;
   const d=({ArrowUp:-1,ArrowLeft:-1,PageUp:-1,ArrowDown:1,ArrowRight:1,PageDown:1})[e.key];
   if(!d||target===8&&d>0||target===0&&d<0)return;
   e.preventDefault();if(!e.repeat)animateTo(target+d);
 });
 strip.onclick=e=>{const b=e.target.closest('button');if(b)animateTo(Number(b.dataset.layer))};
 advance.onclick=()=>animateTo(target===8?0:target+1);
 back.onclick=()=>animateTo(target-1);
 addEventListener('scroll',check,{passive:true});
 addEventListener('resize',resize);
 addEventListener('hashchange',resize);
 motionPreference.addEventListener('change',()=>{if(inside)animateTo(target,false)});
 new ResizeObserver(resize).observe(atlas);
 check();
})();
