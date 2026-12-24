// Join the two visible screens for a short scroll. No passing lesson has to render.
const chapterTurn=(()=>{
  const root=document.documentElement;
  let trip=null,spin=null,lastInput=-Infinity,lastDelta=0,landedAt=-Infinity;
  // The same flick that starts a transition must not move the destination.
  // Once the trackpad rests, the next gesture works normally.
  addEventListener('wheel',e=>{
    if(narrow.matches||e.ctrlKey||e.metaKey||e.shiftKey)return;
    const delta=Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX;
    if(!trip){
      // Only absorb an existing tail. A fresh swipe can start on arrival.
      // Use the event's original timestamp. A busy frame can deliver
      // a wheel event after the animation even though it began during it.
      const gap=e.timeStamp-lastInput;
      const fading=delta*lastDelta>0&&Math.abs(delta)<Math.abs(lastDelta);
      const renewed=Math.abs(delta)>Math.max(12,Math.abs(lastDelta)*1.65);
      const rolling=!fading&&Math.abs(delta)>=24&&e.timeStamp-landedAt>160;
      if(e.timeStamp>landedAt&&(gap>(fading?210:115)||delta*lastDelta<=0||renewed||rolling)){
        lastInput=-Infinity;
        return;
      }
    }
    if(document.querySelector('dialog[open]'))return;
    lastInput=e.timeStamp;
    lastDelta=delta;
    if(e.cancelable)e.preventDefault();
    e.stopImmediatePropagation();
  },{capture:true,passive:false});
  function stop(){
    const old=trip;
    trip=null;
    if(old?.frame)cancelAnimationFrame(old.frame);
    old?.view?.skipTransition();
    old?.slide?.cancel();
    spin?.cancel();
    spin=null;
    root.removeAttribute('data-glide');
  }
  function rotate(direction){
    if(frozen||stage.classList.contains('asleep')||!rotor.animate)return;
    spin?.cancel();
    // Add a local Z rotation to the live perspective and scroll pose.
    spin=rotor.animate([
      {transform:'rotateZ('+(-direction*(narrow.matches?148:68))+'deg) scale(.89)'},
      {transform:'rotateZ('+(direction*3)+'deg) scale(1.012)',offset:.79},
      {transform:'rotateZ(0deg) scale(1)'}
    ],{duration:narrow.matches?705:730,easing:'cubic-bezier(.22,.68,.28,1)',composite:'add'});
  }
  function land(run){
    if(trip!==run||run.landed)return;
    const {hash,dest,index}=run;
    run.landed=true;
    if(location.hash!==hash)history.pushState(null,'',hash);
    const editor=document.body.classList.contains('coding');
    if(index===7||editor)routeStudio(true);
    if(index!==7&&!editor)dest.scrollIntoView({block:'start',behavior:'instant'});
    const heading=[...dest.querySelectorAll('h2,h1,h3')].find(el=>el.offsetWidth)||dest;
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
    // Resolve the new pose before the browser paints the destination.
    if(!geometry||geometry.coding!==(index===7)||geometry.width!==innerWidth||geometry.mobile!==narrow.matches){
      geometry=measureBook(index===7);
    }
    geometry.height=innerHeight;
    if(index!==7){
      geometry.travel=Math.max(1,geometry.pageHeight-innerHeight);
      direct(geometry,scrollY);
      sync(geometry,scrollY);
    }
    schedule();
  }
  function slideStack(run){
    const start=performance.now(),from=scrollY;
    const to=run.reverse?stackEntry.start:stackEntry.end;
    // Save the departure position before the first animation frame.
    if(run.reverse)history.replaceState(null,'','#cover');
    else if(location.hash!==run.hash)history.pushState(null,'',run.hash);
    function step(now){
      if(trip!==run)return;
      const t=frozen||document.hidden?1:clamp((now-start)/1100);
      // The board already eases its own lift. Start moving immediately,
      // then bring the incoming chapter to rest with zero final velocity.
      const travel=t*(.75+t*(1.5-1.25*t));
      positionReader(from+(to-from)*travel);
      if(t<1){run.frame=requestAnimationFrame(step);return}
      landedAt=performance.now();
      if(!run.reverse)land(run);
      else $('#flipNext').focus({preventScroll:true});
      trip=null;
    }
    run.frame=requestAnimationFrame(step);
  }
  function backToStack(){
    stop();
    slideStack(trip={reverse:true});
  }
  function go(hash,fromStack=false){
    stop();
    const dest=document.getElementById(hash.slice(1));
    if(!dest)return;
    const lesson=hash.match(/^#scene([1-7])-[1-4]$/);
    const index=lesson?Number(lesson[1])-1:hash==='#cover'?-1:Number(hash.slice(8))-1;
    const inStudio=document.body.classList.contains('coding');
    const previous=inStudio?7:previousChapter??-1;
    const direction=index===previous?(dest.getBoundingClientRect().top>header.offsetHeight+10?1:-1):Math.sign(index-previous);
    const run=trip={hash,dest,index,landed:false};
    if(fromStack&&!narrow.matches){slideStack(run);return}
    if(frozen||document.hidden){land(run);trip=null;return}
    function arrive(){
      if(trip!==run)return;
      if(index!==7&&!lesson)rotate(direction);
    }
    if(document.startViewTransition){
      root.dataset.glide=direction===1?'down':'up';
      const view=run.view=document.startViewTransition(()=>land(run));
      view.ready.then(arrive,()=>{if(trip===run){land(run);arrive()}});
      view.finished.then(()=>{
        if(trip===run){root.removeAttribute('data-glide');landedAt=performance.now();trip=null}
      },()=>{if(trip===run){land(run);stop()}});
    }else{
      land(run);
      const screen=chapterFrames[index]||(index===7?$('#studio'):dest);
      if(screen.animate)run.slide=screen.animate([{translate:'0 '+direction*(narrow.matches?36:6)+'vh',opacity:narrow.matches?1:0},{translate:'0 0',opacity:1}],
        {duration:narrow.matches?270:480,easing:'cubic-bezier(.15,.8,.25,1)'});
      arrive();
      trip=null;
    }
  }
  for(const type of ['touchmove','popstate','hashchange','orientationchange']){
    addEventListener(type,stop,{passive:true});
  }
  addEventListener('wheel',()=>{if(narrow.matches)stop()},{passive:true});
  addEventListener('keydown',e=>{
    if(trip?.frame&&['ArrowDown','ArrowUp','PageDown','PageUp',' '].includes(e.key)){
      e.preventDefault();return;
    }
    if(['Escape','PageDown','PageUp','Home','End','Tab',' '].includes(e.key))stop();
  });
  function finish(){
    if(trip?.reverse)scrollTo({top:stackEntry.start,behavior:"instant"});
    else if(trip)land(trip);
    stop();
  }
  motionPreference.addEventListener('change',finish);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()});
  addEventListener('resize',()=>{if(trip?.frame)finish()});
  return {go,stop,backToStack,get entering(){return !!trip?.frame}};
})();
