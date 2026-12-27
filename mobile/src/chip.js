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
   const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="640" height="640" fill="none">
     <defs><linearGradient id="board" x2=".92" y2="1"><stop stop-color="#556167"/><stop offset=".22" stop-color="#20282e"/><stop offset=".66" stop-color="#10171d"/><stop offset="1" stop-color="#384349"/></linearGradient>
     <linearGradient id="die" x2=".9" y2=".8"><stop stop-color="#ffffff" stop-opacity=".27"/><stop offset=".6" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#141617" stop-opacity=".12"/></linearGradient></defs>
     <rect x="1.5" y="1.5" width="397" height="397" rx="19" fill="url(#board)" stroke="${tint}" stroke-width="3"/>
     <rect x="5" y="5" width="390" height="390" rx="16" stroke="#b5cdd8" opacity=".45"/>
     ${edge}
     <rect x="105" y="105" width="190" height="190" rx="9" fill="#16191a" stroke="${tint}" stroke-width="2.3"/>
     <rect x="111" y="111" width="178" height="178" rx="5" fill="${tint}"/>
     <rect x="111" y="111" width="178" height="178" rx="5" fill="url(#die)"/>
     <rect x="117" y="117" width="166" height="166" rx="3" stroke="#202127" opacity=".38"/>
     ${range(7,j=>`<rect x="${141+j*18}" y="270" width="10" height="4" fill="#191c20" opacity="${j<=index?.8:.16}"/>`)}
   </svg>`;
   return 'data:image/svg+xml,'+encodeURIComponent(svg);
 }

// Each layer stays mounted. A swipe only changes its position in the stack.
const pigments=['#ff9962','#8bcaff','#74dfc5','#ffce75','#baa9ff','#ff9191','#b8dc86'];
const dayPigments=['#a74012','#185b93','#156957','#854f0f','#6954a3','#a43649','#496522'];
let selected=0,active=-1;
function tint(i){
 const day=root.classList.contains('day');
 root.style.setProperty('--accent',(day?dayPigments:pigments)[i]);
 root.style.setProperty('--signal',pigments[i]);
 root.style.setProperty('--action',day?dayPigments[i]:pigments[i]);
}
const boards=story.map((s,i)=>{
 const el=document.createElement('div');
 el.className='board';el.style.setProperty('--tint',pigments[i]);
 const img=new Image();img.alt='';img.src=texture(pigments[i],i);
 const stamp=document.createElement('div');stamp.className='stamp';
 const tags=['V8','2008','AST','231','RAM','JIT','GC'];
 stamp.innerHTML='<strong>'+tags[i]+'</strong><small>'+['JAVASCRIPT','CHROME','PARSER','IGNITION','MEMORY','OPTIMIZE','COLLECT'][i]+'</small>';
 el.append(img,stamp);
 el.insertAdjacentHTML('beforeend','<svg class="traces" viewBox="0 0 400 400">'+range(4,n=>'<g transform="rotate('+90*n+' 200 200)"><path d="'+wire(4)+'"/><path d="'+wire(16)+'"/></g>')+'</svg>');
 $('#chip').append(el);
 return el;
});
// Project each board independently. WebKit can flatten a shared 3D parent.
const level=t=>'rotateX(54deg) rotateZ(-32deg) translateZ(calc(var(--size) * '+((3-t)*.047+(t===0?.037:0))+'))';
function showStack(index=selected,direction=0){
 // Read any in-flight poses before changing the stack. A quick second tap
 // carries on from the current position instead of skipping to the last frame.
 const interrupted=direction&&boards.some(el=>el.getAnimations().some(a=>a.playState==='running'));
 const poses=interrupted&&boards.map(el=>{
   const css=getComputedStyle(el);
   return {transform:css.transform,opacity:Number(css.opacity)};
 });
 const old=selected;selected=(index+7)%7;
 if(active<0)tint(selected);
 const title=chapterName(selected);
 for(const [i,el] of boards.entries()){
   const slot=(i-selected+7)%7,from=(i-old+7)%7;
   el.getAnimations().forEach(a=>a.cancel());
   el.style.zIndex=String(7-slot);
   el.style.transform=level(slot);el.classList.toggle('live',slot===0);
   if(!direction)continue;
   const flip=from===0&&slot===6||from===6&&slot===0;
   if(flip){
     const arc=[
       {transform:level(0),opacity:1},
       {transform:level(0)+' translate3d(-22%, -14%, calc(var(--size)*.14)) rotateY(-32deg)',opacity:.85,offset:.35},
       {transform:level(0)+' translate3d(-55%, -18%, calc(var(--size)*.16)) rotateY(-70deg)',opacity:0,offset:.56},
       {transform:level(6)+' translateX(22%)',opacity:0,offset:.64},
       {transform:level(6),opacity:1}
     ];
     if(direction<0){arc.reverse();arc.forEach(key=>{if(key.offset!=null)key.offset=1-key.offset})}
     arc.forEach((key,j)=>key.zIndex=String(direction>0?(j<3?8:1):(j<2?1:8)));
     if(poses)arc[0]={...poses[i],zIndex:arc[0].zIndex};
     bookMotion.animate(el,arc,1040,0,'cubic-bezier(.34,.36,.26,1)');
    }else bookMotion.animate(el,[poses?poses[i]:{transform:level(from),opacity:1},{transform:level(slot),opacity:1}],830,0,'cubic-bezier(.26,.54,.28,1)');
 }
 $('#chosen').innerHTML='<small>'+localText('Chapter ','Գլուխ ')+pad(selected+1)+' / 07</small><b>'+title+'</b>';
 $('#start').href='#chapter'+(selected+1);
 $('#start').innerHTML=localText('Start reading','Սկսել կարդալ')+icon('arrow');
 if(!$('#marks').childElementCount)$('#marks').innerHTML=range(7,()=>'<i></i>');
 all('#marks i').forEach((mark,i)=>mark.classList.toggle('on',i===selected));
 $('#touchChip').setAttribute('aria-label',localText('Next chapter. Swipe the stack to explore.','Հաջորդ գլուխ։ Սահեցրու շերտերը։'));
 $('#chosen').setAttribute('aria-label',localText('Read ','Կարդալ՝ ')+title);
 if(direction)bookMotion.animate($('#chosen'),[{opacity:.2,transform:'translateX('+direction*14+'px)'},{opacity:1,transform:'none'}],510);
}
const bearing=$('#bearing');
function welcomeStack(){
 const ease='cubic-bezier(.24,.55,.25,1)';
 const opening=[$('#intro .eyeline'),$('#intro h1'),$('#intro p'),$('#selection')];
 for(const el of [...opening,bearing,$('#dial')])el.getAnimations().forEach(a=>a.cancel());
 opening.forEach((el,i)=>bookMotion.animate(el,[
  {opacity:.08,transform:'translateY('+(9+3*i)+'px)'},
  {opacity:1,transform:'translateY(0)'}
 ],760+i*85,i*100,ease));
 bookMotion.animate($('#dial'),[{transform:'scale(.74) rotate(-48deg)',opacity:.06},{transform:'scale(1) rotate(0deg)',opacity:1}],1780,0,ease);
 bookMotion.animate(bearing,[
  {transform:'rotateX(19deg) rotateY(-10deg) rotateZ(-9deg) scale(.82)'},
  {transform:'rotateX(-3deg) rotateY(1.4deg) rotateZ(1deg) scale(1.014)',offset:.68},
  {transform:'rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1)'}
 ],2050,0,'cubic-bezier(.27,.48,.28,1)');
 boards.forEach((el,i)=>{
   const slot=(i-selected+7)%7;
   const depth=3-slot;
   bookMotion.animate(el,[
    {opacity:.18,transform:level(slot)+' translate3d(8%,-8%,calc(var(--size) * '+depth*.067+')) rotateZ('+(depth*3)+'deg)'},
    {opacity:1,offset:.45},
    {opacity:1,transform:level(slot)+' translate3d(0,0,0) rotateZ(0deg)'}
   ],1440,58*(6-slot),ease);
 });
}
function turn(dir){
 showStack(selected+dir,dir);
 const arrow=$(dir>0?'#next .icon':'#prev .icon');
 arrow.getAnimations().forEach(a=>a.cancel());
 bookMotion.animate(arrow,[
  {transform:'translateX(0)'},{transform:'translateX('+dir*7+'px)',opacity:0,offset:.35},
  {transform:'translateX('+dir*-7+'px)',opacity:0,offset:.36},{transform:'translateX(0)',opacity:1}
 ],525);
 bookMotion.animate($('#dial .scaleFace'),[{transform:'rotate('+dir*-30+'deg)'},{transform:'rotate(0deg)'}],1120);
}
$('#prev').onclick=()=>turn(-1);
$('#next').onclick=()=>turn(1);
$('#chosen').onclick=()=>$('#start').click();
const surface=$('#touchChip');
let touch=null,lastDrag=-Infinity;
surface.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 lastDrag=-Infinity;
 touch={x:e.clientX,y:e.clientY,tilt:0};
 surface.setPointerCapture(e.pointerId);
};
surface.onpointermove=e=>{
 if(!touch||!e.isPrimary||frozen)return;
 const dx=e.clientX-touch.x;
 if(Math.abs(dx)<6||Math.abs(dx)<Math.abs(e.clientY-touch.y))return;
 if(!touch.tilt)bearing.getAnimations().forEach(a=>a.cancel());
 touch.tilt=Math.max(-1,Math.min(1,dx/145));
 bearing.style.transform='rotateY('+touch.tilt*14+'deg) rotateZ('+touch.tilt*5+'deg)';
};
function centerStack(){
 const tilted=bearing.style.transform;
 if(tilted){
   bearing.style.transform='';
   bookMotion.animate(bearing,[{transform:tilted},{transform:'rotateY(0deg) rotateZ(0deg)'}],520);
 }
 touch=null;
}
surface.onpointercancel=centerStack;
surface.onpointerup=e=>{
 if(!touch||!e.isPrimary)return;
 const x=e.clientX-touch.x,y=e.clientY-touch.y;centerStack();
 if(Math.abs(x)>Math.max(36,Math.min(54,innerWidth*.11))&&Math.abs(x)>Math.abs(y)*1.2){
   lastDrag=performance.now();turn(x<0?1:-1);
 }else if(Math.hypot(x,y)>9)lastDrag=performance.now();
};
surface.onclick=e=>{if(performance.now()-lastDrag>400)turn(1)};
new IntersectionObserver(([entry])=>{
 entry.target.classList.toggle('rest',!entry.isIntersecting);
}).observe($('#bench'));
