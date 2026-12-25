// Both dials share the same minute divisions. Only the visible chapter hosts a clock.
const minuteScale=(radius,major,minor)=>range(60,i=>{
 const hour=i%5===0;
 return `<path transform="rotate(${i*6})" d="M0 -${radius}v${hour?major:minor}" class="${hour?'hourMark':'minuteMark'}"/>`;
});
const coverDial=$('#dial');
coverDial.innerHTML=`<svg viewBox="-160 -160 320 320" class="scaleFace">
  <circle r="142" class="fineCircle"/><circle r="149" class="fineCircle" stroke-dasharray="1 7"/>
  <g class="engraving">${minuteScale(154,10,5)}</g>
  ${range(4,i=>'<path class="register" transform="rotate('+i*90+')" d="M-15-157.3A158 158 0 0 1 15-157.3 M0-157v-3"/>')}
 </svg>
 <svg viewBox="-160 -160 320 320" class="orbit">
  <defs><linearGradient id="orbitTail" gradientUnits="userSpaceOnUse" x1="-106" x2="0" y1="-106" y2="-149"><stop stop-color="currentColor" stop-opacity="0"/><stop offset="1" stop-color="currentColor"/></linearGradient></defs>
  ${range(2,i=>'<g transform="rotate('+180*i+')" opacity="'+(i?.58:1)+'"><path d="M-105.36 -105.36A149 149 0 0 1 0 -149" stroke="url(#orbitTail)" stroke-width="1.6" fill="none"/><circle cy="-149" r="7" fill="currentColor" opacity=".13"/><circle cy="-149" r="3" fill="currentColor"/><circle cy="-149" r="1.4" fill="var(--paper)"/></g>')}
 </svg>`;

const watch=document.createElement('div');
watch.className='watch';watch.setAttribute('aria-hidden','true');
watch.innerHTML=`<svg viewBox="0 0 160 160" class="movement" fill="none"><g transform="translate(80 80)">
 <defs>
  <radialGradient id="clockGlass" cx=".34" cy=".2" r=".86">
   <stop stop-color="var(--faceHigh)"/><stop offset=".72" stop-color="var(--face)"/><stop offset="1" stop-color="var(--faceLow)"/>
  </radialGradient>
  <linearGradient id="clockRim" x2=".7" y2="1">
   <stop stop-color="var(--accent)"/><stop offset=".27" stop-color="var(--paper)" stop-opacity=".52"/>
   <stop offset=".58" stop-color="var(--accent)" stop-opacity=".25"/><stop offset="1" stop-color="var(--accent)" stop-opacity=".92"/>
  </linearGradient>
 </defs>
 <circle r="75" fill="var(--faceLow)" stroke="url(#clockRim)" stroke-width="1.2"/>
 <circle r="71" stroke="var(--accent)" opacity=".22"/>
 <circle r="67" fill="url(#clockGlass)" stroke="var(--edge)" stroke-width="1.8"/>
 <circle class="winding" r="71" pathLength="100" stroke="var(--accent)" stroke-linecap="round" stroke-width="2.7" transform="rotate(-90)"/>
 <g class="engraving">${minuteScale(62,8,3.5)}</g>
 <circle r="32" stroke="var(--accent)" opacity=".19" stroke-dasharray="1 4"/>
 <path d="M-56 0H56M0-56V56" stroke="var(--accent)" opacity=".1"/>
 <g class="indices"><text y="-36">12</text><text x="44" y="5">3</text><text x="-44" y="5">9</text><text y="48">6</text></g>
 <g fill="var(--accent)" transform="translate(-7 -26) skewX(-24)">
  <path d="M0 0H18V3H0ZM0 4.5H18V7.5H0ZM0 9H18V12H0Z"/>
 </g>
 <text class="engraved" y="25"></text>
 <g class="pivot"><g class="hand hourHand"><path d="M-3.2 6V-25L0-32 3.2-25V6Z" fill="var(--paper)" stroke="var(--faceLow)" stroke-width=".8"/></g></g>
 <g class="pivot"><g class="hand minuteHand"><path d="M-2.4 8V-43L0-50 2.4-43V8Z" fill="var(--paper)" stroke="var(--faceLow)" stroke-width=".8"/></g></g>
 <g class="pivot seconds"><g class="hand secondHand">
  <path d="M0 15V-56" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round"/><circle cy="-54" r="3.2" fill="var(--accent)"/><circle cy="14" r="3" fill="var(--accent)"/>
 </g></g>
 <circle r="5" fill="var(--accent)" stroke="var(--faceLow)" stroke-width="1.3"/><circle r="1.7" fill="var(--faceLow)"/>
</g></svg>`;

const hands=all('.hand',watch);
const clockTurns=[43200000,3600000,60000];
let clockVisible=false,clockMinute;
function syncClock(){
 clearTimeout(clockMinute);
 const running=clockVisible&&!document.hidden&&active>=0;
 const now=new Date();
 const time=((now.getHours()%12*60+now.getMinutes())*60+now.getSeconds())*1000+now.getMilliseconds();
 hands.forEach((hand,i)=>{
   const angle=(time%clockTurns[i])/clockTurns[i]*360;
   hand.getAnimations().forEach(effect=>effect.cancel());
   hand.style.transform='rotate('+angle+'deg)';
   if(running&&!frozen&&hand.animate)hand.animate(
    [{transform:'rotate('+angle+'deg)'},{transform:'rotate('+(angle+360)+'deg)'}],
    {duration:clockTurns[i],iterations:Infinity,easing:'linear'}
   );
 });
 // Static minute display when the user prefers reduced motion.
 if(running&&frozen)clockMinute=setTimeout(syncClock,60010-time%60000);
}
new IntersectionObserver(entries=>{
 clockVisible=entries.at(-1).isIntersecting;
 syncClock();
}).observe(watch);
document.addEventListener('visibilitychange',syncClock);
motionPreference.addEventListener('change',syncClock);
window.addEventListener('pageshow',syncClock);

function presentChapter(section,i){
 const header=section.querySelector('.opener');
 header.append(watch);
 watch.querySelector('.engraved').textContent=pad(i+1)+' / 07';
 const track=watch.querySelector('.winding');
 const length=100*(i+1)/7;
 track.style.strokeDasharray=length+' 101';
 syncClock();
 for(const el of [header,watch,...all('.pivot,.winding',watch),...all('.eyeline,h2,p',header)]){
   el.getAnimations().forEach(a=>a.cancel());
 }
 const ease='cubic-bezier(.2,.76,.19,1)';
 bookMotion.animate(watch,[{opacity:0,transform:'scale(.72) rotate(-24deg)'},{opacity:1,transform:'scale(1.035) rotate(1deg)',offset:.69},{transform:'scale(1) rotate(0deg)'}],950,25,ease);
 bookMotion.animate(track,[{strokeDasharray:'0 101'},{strokeDasharray:length+' 101'}],1250,125,ease);
 all('.pivot',watch).forEach((g,j)=>{
   bookMotion.animate(g,[{transform:'rotate(-'+[32,87,168][j]+'deg)'},{transform:'rotate(0deg)'}],850+j*170,65,ease);
 });
 [header.querySelector('.eyeline'),header.querySelector('h2'),header.querySelector('p')].forEach((el,n)=>{
   bookMotion.animate(el,[{opacity:0,transform:'translateY('+(9+n*2)+'px)'},{opacity:1,transform:'translateY(0)'}],540+n*70,n*68,ease);
 });
}
const lift=$('#forward');
lift.innerHTML=`<svg class="gauge" viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="25"/><circle cx="27" cy="27" r="25" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>
 <span class="echo"></span><span class="rotateArrow"><span class="travel">${icon('down')}</span></span>`;
const gauge=lift.querySelector('.gauge circle:last-child');
function showDirection(up){
 lift.classList.toggle('up',up);
 lift.setAttribute('aria-label',up?localText('Chapter start','Գլխի սկիզբ'):localText('Next section','Հաջորդ բաժին'));
}
function pressArrow(){
 const trail=lift.querySelector('.travel'),echo=lift.querySelector('.echo');
 for(const el of [trail,echo])el.getAnimations().forEach(a=>a.cancel());
 bookMotion.animate(trail,[
   {transform:'translateY(0)',opacity:1},
   {transform:'translateY(12px)',opacity:0,offset:.36},
   {transform:'translateY(-12px)',opacity:0,offset:.37},
   {transform:'translateY(1.5px)',opacity:1,offset:.82},
   {transform:'translateY(0)',opacity:1}
 ],440,0,'cubic-bezier(.34,.58,.24,1)');
 bookMotion.animate(echo,[{opacity:.52,transform:'scale(.83)'},{opacity:0,transform:'scale(1.36)'}],570);
}
