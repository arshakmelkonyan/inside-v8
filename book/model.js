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
const windows=chapterFrames.map(frame=>frame.querySelector('.chipWindow'));
const coverSlot=$('#chipSlot'),intro=$('.intro'),header=$('header'),main=$('main');
const rotation=[110,65,140,80,35,165,90];

// The phone's chip travels in the text column. Native scrolling keeps it in
// place even between animation frames, including during momentum scrolling.
function direct(layout,scroll){
  const {anchor,width:w,height:h,mobile,rotorWidth,titles}=layout;
  const opening=titles[0].top-scroll;
  const arrival=ease(scroll/Math.max(1,titles[0].top-anchor));
  let x=.736-.236*arrival,y=.452+arrival*(.048+anchor/(2*h));
  let size=1-.1*arrival,angle=-31+arrival*90,tilt=53;
  let spread=14+(1-arrival)*burst*Math.min(h*.021,20);
  let visible=1,active=0,through=0,slot;
  const index=titles.findIndex(r=>r.bottom>scroll+anchor&&r.top<scroll+h);
  const title=titles[index];
  if(mobile){
    visible=0;
    if(opening>anchor+1 && layout.coverBottom>scroll+anchor){
      slot=coverSlot;
      angle=-31+arrival*75;
      spread=12+burst*19;
    }else if(title){
      slot=windows[index];
      active=index;
      through=ease((scroll+anchor-title.top)/(title.height-title.frameHeight||1));
      angle=-38+through*rotation[index];
      spread=13+Math.sin(through*Math.PI)*13;
    }
    if(slot){
      const rect=slot.getBoundingClientRect();
      const mid=rect.top+rect.height/2;
      visible=ease((mid-anchor+rect.height*.28)/(rect.height*.65))*ease((h-mid+rect.height*.25)/(rect.height*.5));
      x=rect.width*.5;
      y=rect.height*.508;
      size=Math.min(rect.width*.60,rect.height*.80)/rotorWidth;
    }
  }else{
    if(stage.parentElement!==document.body)main.before(stage);
    if(opening>anchor+1){
      intro.style.opacity=1-ease(arrival*1.8);
    }else if(title){
      active=index;
      const enter=ease((h*.65-title.top+scroll)/(h*.65-anchor));
      through=ease((anchor-title.top+scroll)/(title.height-h+anchor));
      const exit=ease((h-title.bottom+scroll)/(h*.58));
      visible=enter*(1-exit);
      x=.5;
      y=.5+anchor/(2*h)+.1*(1-enter)+.035*exit;
      angle=(index?-31:59)+(enter-1)*90+through*rotation[index]+exit*45;
      tilt=53+Math.sin(through*Math.PI)*8;
      spread=14+Math.sin(through*Math.PI)*Math.min(18,h*.019);
      size=.9-.21*(1-enter+exit);
    }else visible=0;
    x*=w;
    y*=h;
  }
  if(!visible){
    if(!stage.classList.contains('asleep'))stage.classList.add('asleep');
    return;
  }
  if(slot&&stage.parentElement!==slot)slot.append(stage);
  stage.classList.remove('asleep');
  stage.style.opacity=visible;
  if(lights.parentElement!==plates[active]){
    lights.parentElement?.classList.remove('front');
    plates[active].classList.add('front');
    plates[active].insertBefore(lights,plates[active].lastElementChild);
    lights.style.color=tones[active];
  }
  if(frozen){angle=-29;tilt=52;spread=14+burst*12;through=0}
  if(mobile){
    spread*=Math.min(1,rotorWidth/370);
    size*=1-Math.max(0,spread/rotorWidth-.04)*2.2;
  }
  rotor.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${size}) rotateX(${tilt}deg) rotateZ(${angle}deg)`;
  const pulse=Math.sin(through*Math.PI);
  plates.forEach((node,i)=>{
    const rank=(i-active+7)%7;
    const depth=(3-rank)*spread+(rank===0?spread*1.4:0);
    const fan=active===2?(rank-3)*6*pulse:0;
    const shift=active===4?(rank-3)*(mobile?8:14)*pulse:0;
    const shrink=active===6&&rank>3?1-.66*pulse:1;
    node.style.transform=`translate3d(${shift}px,0,${depth}px) rotateZ(${fan}deg) scale(${shrink})`;
    if(rank===0)node.lastElementChild.style.transform=`translateZ(2px) rotate(${-angle-fan}deg)`;
  });
}

// Keep document coordinates until a block actually changes size. One observer
// also handles expanded notes, a different reading level and font changes.
let geometry,readingMark,storyBlocks,labBlocks,levelAnchor;
function invalidateLayout(){
  geometry=null;
  schedule();
}
function measureBook(coding){
  if(!storyBlocks){
    storyBlocks=[...document.querySelectorAll('#cover,.chapter .title,.plate,article')];
    labBlocks=[...document.querySelectorAll('#studio,#inspector,.lab')];
    const observer=new ResizeObserver(invalidateLayout);
    for(const el of [...storyBlocks,...labBlocks,...chapterFrames,header,coverSlot,main])observer.observe(el);
  }
  const scroll=scrollY,anchor=header.offsetHeight;
  const mobile=narrow.matches;
  const box=el=>{
    const r=el.getBoundingClientRect();
    return {el,top:r.top+scroll,bottom:r.bottom+scroll,height:r.height};
  };
  const blocks=(coding?labBlocks:storyBlocks).map(box);
  const layout={coding,mobile,anchor,blocks,width:innerWidth,height:innerHeight};
  if(!coding){
    layout.titles=chapterFrames.map(frame=>({...box(frame.parentElement),frameHeight:frame.offsetHeight}));
    layout.scenes=new Map(blocks.map(r=>[r.el,r]));
    if(mobile)for(const fig of document.querySelectorAll('article figure'))layout.scenes.set(fig,box(fig));
    layout.coverBottom=box(coverSlot).bottom;
    layout.rotorWidth=rotor.offsetWidth;
    layout.pageHeight=document.documentElement.scrollHeight;
  }
  return layout;
}
function trackPosition(layout){
  const {blocks,anchor,width,mobile,coding}=layout;
  let top=scrollY+anchor+8;
  if(readingMark && (readingMark.width!==width||readingMark.mobile!==mobile)
     && readingMark.coding===coding && readingMark.el!==blocks[0].el){
    const block=blocks.find(r=>r.el===readingMark.el);
    if(block){
      window.scrollTo({top:block.top+block.height*readingMark.ratio-anchor-8,behavior:'instant'});
      top=scrollY+anchor+8;
    }
  }
  let low=0,high=blocks.length;
  while(low+1<high){
    const mid=(low+high)>>1;
    if(blocks[mid].top<=top+2)low=mid;
    else high=mid;
  }
  const r=blocks[low];
  readingMark={el:r.el,coding,width,mobile,ratio:(top-r.top)/(r.height||1)};
}
// Programmatic glides paint the same scroll sample as the document. Native
// scroll notifications for that sample must not start a second animation.
let pending=0,paintedAt=-1;
function paintBook(){
  pending=0;
  const coding=document.body.classList.contains('coding');
  if(narrow.matches && intro.style.opacity)intro.style.removeProperty('opacity');
  if(!geometry||geometry.coding!==coding||geometry.width!==innerWidth||geometry.mobile!==narrow.matches){
    geometry=measureBook(coding);
  }
  geometry.height=innerHeight;
  if(!coding)geometry.travel=Math.max(1,geometry.pageHeight-geometry.height);
  if(levelAnchor){
    const r=geometry.blocks.find(block=>block.el===levelAnchor.el);
    if(r)scrollTo({top:r.top-levelAnchor.y,behavior:'instant'});
    levelAnchor=null;
  }
  trackPosition(geometry);
  paintedAt=scrollY;
  if(coding)return;
  direct(geometry,paintedAt);
  sync(geometry,paintedAt);
}
function positionReader(y){
  scrollTo({top:y,behavior:'instant'});
  if(pending)cancelAnimationFrame(pending);
  paintBook();
}
function schedule(){
  if(!pending)pending=requestAnimationFrame(paintBook);
}
addEventListener('scroll',()=>{
  if(!geometry||scrollY!==paintedAt)schedule();
},{passive:true});
split.addEventListener('input',schedule);
motionPreference.addEventListener('change',schedule);
for(const event of ['hashchange','load'])addEventListener(event,schedule,{passive:true});
addEventListener('resize',schedule,{passive:true});
schedule();
