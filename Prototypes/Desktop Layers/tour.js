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
 let boards=[],lights;
 function construct(){
   $('#calibration').innerHTML=`<svg viewBox="0 0 600 600" fill="none" stroke="currentColor">
    <circle cx="300" cy="300" r="269" stroke-width=".7" stroke-dasharray="4 8"/>
    <circle cx="300" cy="300" r="285" stroke-width=".7" opacity=".48"/>
    ${range(120,j=>`<path transform="rotate(${j*3} 300 300)" d="M300 15v${j%5?4:11}" stroke-width="${j%5?1:1.6}"/>`)}
    <path d="M12 300h36m504 0h36M300 9v24m0 534v24M70 65h16m-8-8v16m436-8h16m-8-8v16M70 535h16m-8-8v16m436-8h16m-8-8v16"/>
   </svg>`;
   stack.innerHTML=data.map(([mark,subtitle,tint],i)=>`<div class="circuitBoard" style="--metal:${tint}"><img draggable="false" class="surface" alt="" src="${texture(tint,i)}"><div class="die ${mark.length>2?'wide':''}"><strong>${mark}</strong><span>${subtitle}</span></div></div>`).join('');
   boards=[...stack.children].map(el=>({el,die:el.lastElementChild}));
   lights=document.createElementNS('http://www.w3.org/2000/svg','svg');
   lights.setAttribute('viewBox','0 0 400 400');lights.setAttribute('class','tracers');
   lights.innerHTML=range(4,i=>`<g transform="rotate(${90*i} 200 200)"><path d="${wire(4)}"/><path d="${wire(16)}"/></g>`);
   ruler.innerHTML=range(8,()=>'<i></i>');
   strip.innerHTML=names.map((name,i)=>`<button type="button" data-layer="${i+1}" aria-label="Preview chapter ${i+1}, ${name}"><span>${pad(i+1)}</span>${name}</button>`).join('');
 }
 let current=-1,step=0,boardSize=0,pending=false;
 const courseIntro='<h1>Inside the<br><span>V8 engine.</span></h1><p>How does a click turn a photograph into a negative? Follow the code through eight chapters, one layer at a time.</p>';
 function describe(k){
   const n=Math.max(0,k-1),[,,tint,copy,sample]=data[n];
   const initial=current===-1;
   current=k;
   atlas.style.setProperty('--accent',tint);
   $('#editionLine').textContent=k?'Chapter '+pad(k)+'  /  08':'JavaScript in motion';
   title.innerHTML=k?'<h2 class="'+(names[n].length>=12?'long':'')+'">'+names[n]+'</h2><p>'+copy+'</p>':courseIntro;
   $('#sample').textContent=k?sample:'Scroll to separate the layers';
   read.href='#chapter'+(n+1);
   read.textContent=k===8?'Open playground':'Open chapter '+pad(n+1);
   advance.textContent=k===8?'Back to top ↑':k?'Next layer ↓':'Explore layers ↓';
   [...strip.children].forEach((button,i)=>{
      if(i===k-1)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
      ruler.children[i].classList.toggle('at',i===k-1);
   });
   if(!initial&&!frozen){
     bookMotion.appear(title.querySelector('p'),300,45);
     bookMotion.animate(title.firstElementChild,[{clipPath:'inset(0 0 100% 0)',translate:'0 12px'},{clipPath:'inset(0 0 -12% 0)',translate:'0 0'}],340);
   }
 }
 function draw(){
   pending=false;
   const on=!narrow.matches&&!document.body.classList.contains('coding')&&scrollY<cover.offsetHeight-header.offsetHeight;
   document.body.classList.toggle('touring',on);
   if(!on){lights?.remove();return}
   if(!boards.length)construct();
   if(!step){step=(cover.offsetHeight-atlas.offsetHeight)/8.45;boardSize=stack.offsetWidth}
   // Each layer has a still interval so the text stays readable during a short scroll.
   const pos=Math.min(8,Math.max(0,scrollY/step)),base=Math.floor(pos);
   const frac=ease((pos-base-.20)/.70);
   const k=base+(frac>.45?1:0);
   if(k!==current)describe(k);
   const state=frozen?k:base+frac;
   const lift=Math.min(1,state),gone=Math.max(0,state-1);
   const active=Math.min(7,Math.floor(gone+.46));
   if(!frozen&&lights.parentElement!==boards[active].el)boards[active].el.append(lights);
   if(frozen)lights.remove();
   const spin=frozen?0:Math.sin(Math.PI*frac);
   const tilt=53-4*lift+6*spin;
   const angle=-33+state*90-9*lift;
   const spacing=boardSize*(.042+.010*lift);
   const rest=(7-gone)*spacing*.5;
   const gap=boardSize*.19*lift;
   const retreat=ease((scrollY-8.45*step)/atlas.offsetHeight);
   stack.style.transform='translate(-50%,-50%) rotateX('+tilt+'deg) rotateZ('+angle+'deg) scale('+(1-.085*lift-.15*retreat)+')';
   boards.forEach(({el,die},i)=>{
     const progress=clamp(gone-i);
     const behind=clamp(i-gone);
     el.hidden=progress===1;
     if(el.hidden)return;
     // The selected board lifts from the stack. Its predecessor keeps rising out of frame.
     const raised=1-ease(behind);
     const rise=rest+(gone-i)*spacing+gap*(raised-.5)+boardSize*progress*1.68;
     const sweep=progress*29*(i%2?1:-1);
     el.style.transform='translateZ('+rise+'px) rotateZ('+sweep+'deg)';
     die.style.transform='translateZ(2.4px) rotateZ('+(-angle-sweep)+'deg)';
   });
 }
 function scheduleTour(){if(!pending){pending=true;requestAnimationFrame(draw)}}
 function resizeTour(){step=0;scheduleTour()}
 function moveTo(k){
   const top=step*k;
   if(frozen||Math.abs(k-scrollY/step)>1.5){
     const direction=k>current?1:-1;
     window.scrollTo({top,behavior:'instant'});
     draw();
     if(!frozen)boards.forEach(({el},i)=>{
       if(el.hidden)return;
       el.getAnimations().forEach(a=>a.cancel());
       const offset=i-Math.max(0,k-1);
       const height=boardSize*(.25-offset*.035);
       bookMotion.animate(el,[{translate:'0 0 '+height+'px',rotate:'z '+(direction*-32)+'deg'},
         {translate:'0 0 0',rotate:'z 0deg'}],480+Math.max(0,6-offset)*21);
     });
   }
   else window.scrollTo({top,behavior:'smooth'});
 }
 strip.onclick=e=>{const button=e.target.closest('button');if(button)moveTo(Number(button.dataset.layer))};
 advance.onclick=()=>moveTo(current===8?0:current+1);
 addEventListener('scroll',scheduleTour,{passive:true});
 addEventListener('resize',resizeTour);
 addEventListener('hashchange',resizeTour);
 motionPreference.addEventListener('change',scheduleTour);
 new ResizeObserver(resizeTour).observe(atlas);
 draw();
})();
