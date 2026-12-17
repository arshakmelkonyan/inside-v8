// Seven illustrated cross-sections, arranged in a CSS perspective scene.
const rotor=$('#rotor');
const tones=['#ff8952','#9ecbff','#72dafa','#ffc991','#a7dbbb','#ffa17a','#92b8df'];
function circuit(n){
  const x=46+n*14, end=125+n*6.8, bend=46+Math.abs(n-11)*2.4;
  return {x,end,bend,join:bend+Math.abs(end-x)*.55};
}
function plate(index){
  const tint=tones[index];
  const tracks=range(4,side=>`<g transform="rotate(${90*side} 200 200)">
     ${range(23,n=>{
        const {x,end,bend,join}=circuit(n);
        const d='M'+x+' 23V'+bend+'L'+end+' '+join+'V128';
        return `<path d="${d}" fill="none" stroke="${n%3===0?tint:'#8399ab'}" stroke-width="1.4" opacity=".8"/>
        <rect x="${x-3}" y="8" width="6" height="14" fill="${tint}" opacity=".76"/>`;
     })}
     ${range(19,n=>`<rect x="${119+n*9}" y="105" width="5" height="12" fill="#f9e8cb"/>`)}
     <circle cx="26" cy="26" r="9" stroke="${tint}" stroke-width="2" fill="#17191b"/>
     <path d="M18 26h16" stroke="#8599c2"/>
  </g>`);
  const texture=`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 400 400">
    <defs><linearGradient id="alloy${index}" x2="1" y2="1"><stop stop-color="#49545c"/><stop offset=".46" stop-color="#14191e"/><stop offset="1" stop-color="#28343b"/></linearGradient></defs>
    <rect x="1" y="1" width="398" height="398" rx="20" fill="url(#alloy${index})" stroke="${tint}" stroke-width="3"/>
    ${tracks}
    <rect x="111" y="111" width="178" height="178" rx="9" stroke="${tint}" fill="#151718" stroke-width="2"/>
    <rect x="119" y="119" width="162" height="162" rx="5" fill="${tint}"/>
  </svg>`;
  return `<div class="wafer"><img alt="" src="data:image/svg+xml,${encodeURIComponent(texture)}"><div class="stamp">${marks[index]}<span>${subtitles[index]}</span></div></div>`;
}
const marks=['V8','2008','AST','24','RAM','JIT','GC'];
const subtitles=['JAVASCRIPT','CHROME','SYNTAX TREE','RED CHANNEL','MEMORY','OPTIMIZE','COLLECT'];
rotor.innerHTML=range(7,plate);
const plates=[...rotor.children];
const stage=$('#stage');
// Reuse one set of lights, aligned with the routes etched on the top layer.
const lights=document.createElement('div');
lights.className='lights';
lights.innerHTML=range(4,side=>`<div style="transform:rotate(${90*side}deg)">${range(2,j=>{
  const {x,end,bend,join}=circuit(3+side%3+j*12);
  return `<span style="--x:${x/4}cqw;--end:${end/4}cqw;--bend:${bend/4}cqw;--join:${join/4}cqw;animation-delay:-${side*.43+j*1.1}s"></span>`;
})}</div>`);
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const chapterFrames=[...document.querySelectorAll('.frame')];
function direct(){
  if(document.body.classList.contains('coding'))return;
  const h=innerHeight,w=innerWidth,anchor=56;
  const opening=chapters[0].getBoundingClientRect().top;
  const arrival=ease(scrollY/(scrollY+opening-anchor));
  let x=.736-.236*arrival,y=.452+arrival*(.048+anchor/(2*h));
  let size=1-.1*arrival,angle=-31+arrival*90,tilt=53;
  let spread=14+(1-arrival)*burst*Math.min(h*.021,20);
  let visible=1,active=0,through=0;
  if(opening>anchor){
    $('.intro').style.opacity=1-ease(arrival*1.8);
  }else{
    visible=0;
    for(const [i,frame] of chapterFrames.entries()){
      const r=frame.parentElement.getBoundingClientRect();
      if(r.bottom<=anchor||r.top>=h)continue;
      active=i;
      const enter=ease((h*.65-r.top)/(h*.65-anchor));
      through=ease((anchor-r.top)/(r.height-h+anchor));
      const exit=ease((h-r.bottom)/(h*.58));
      visible=enter*(1-exit);
      x=.5;
      y=.5+anchor/(2*h)+.1*(1-enter)+.035*exit;
      angle=(i?-31:59)+(enter-1)*90+through*[110,65,140,80,35,165,90][i]+exit*45;
      tilt=53+Math.sin(through*Math.PI)*8;
      spread=14+Math.sin(through*Math.PI)*Math.min(18,h*.019);
      size=.9-.21*(1-enter+exit);
      break;
    }
  }
  stage.style.opacity=visible;
  lights.hidden=!visible;
  if(!visible)return;
  if(lights.parentElement!==plates[active]){
    plates[active].insertBefore(lights,plates[active].lastElementChild);
    lights.style.color=tones[active];
  }
  if(frozen){angle=-29;tilt=52;spread=14+burst*12;through=0}
  rotor.style.transform=`translate3d(${x*w}px,${y*h}px,0) translate(-50%,-50%) scale(${size}) rotateX(${tilt}deg) rotateZ(${angle}deg)`;
  const pulse=Math.sin(through*Math.PI);
  plates.forEach((node,i)=>{
    const rank=(i-active+7)%7;
    const depth=(3-rank)*spread+(rank===0?spread*1.4:0);
    const fan=active===2?(rank-3)*6*pulse:0;
    const shift=active===4?(rank-3)*14*pulse:0;
    const shrink=active===6&&rank>3?1-.66*pulse:1;
    node.style.transform=`translate3d(${shift}px,0,${depth}px) rotateZ(${fan}deg) scale(${shrink})`;
    if(rank===0)node.lastElementChild.style.transform=`translateZ(2px) rotate(${-angle-fan}deg)`;
  });
}
let pending=false;
function schedule(){
  if(pending)return;
  pending=true;
  requestAnimationFrame(()=>{
    pending=false;
    direct();
    sync();
  });
}
split.addEventListener('input',schedule);
$('#motion').addEventListener('click',schedule);
for(const event of ['scroll','resize','hashchange','load'])addEventListener(event,schedule,{passive:true});
schedule();
