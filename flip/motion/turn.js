// Join the two visible screens for a short scroll. No passing lesson has to render.
const chapterTurn=(()=>{
  const root=document.documentElement;
  let trip=null,spin=null;
  function stop(){
    const old=trip;
    trip=null;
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
      {transform:'rotateZ('+(-direction*148)+'deg) scale(.89)'},
      {transform:'rotateZ('+(direction*3)+'deg) scale(1.012)',offset:.79},
      {transform:'rotateZ(0deg) scale(1)'}
    ],{duration:705,easing:'cubic-bezier(.22,.68,.28,1)',composite:'add'});
  }
  function land(run){
    if(trip!==run||run.landed)return;
    const {hash,dest,index}=run;
    run.landed=true;
    if(location.hash!==hash)history.pushState(null,'',hash);
    const editor=document.body.classList.contains('coding');
    if(index===7||editor)routeStudio(true);
    if(index!==7&&!editor)dest.scrollIntoView({block:'start',behavior:'instant'});
    const heading=[...dest.querySelectorAll('h2,h1')].find(el=>el.offsetWidth)||dest;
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
  function go(hash){
    stop();
    const dest=document.getElementById(hash.slice(1));
    if(!dest)return;
    const index=hash==='#cover'?-1:Number(hash.slice(8))-1;
    const inStudio=document.body.classList.contains('coding');
    const previous=inStudio?7:previousChapter??-1;
    const direction=index===previous?(dest.getBoundingClientRect().top>header.offsetHeight+10?1:-1):Math.sign(index-previous);
    const run=trip={hash,dest,index,landed:false};
    if(frozen||document.hidden){land(run);trip=null;return}
    function arrive(){
      if(trip!==run)return;
      if(index!==7)rotate(direction);
    }
    if(document.startViewTransition){
      root.dataset.glide=direction===1?'down':'up';
      const view=run.view=document.startViewTransition(()=>land(run));
      view.ready.then(arrive,()=>{if(trip===run){land(run);arrive()}});
      view.finished.then(()=>{
        if(trip===run){root.removeAttribute('data-glide');trip=null}
      },()=>{if(trip===run){land(run);stop()}});
    }else{
      land(run);
      const screen=chapterFrames[index]||(index===7?$('#studio'):dest);
      if(screen.animate)run.slide=screen.animate([{translate:'0 '+direction*36+'vh'},{translate:'0 0'}],
        {duration:270,easing:'cubic-bezier(.15,.8,.25,1)'});
      arrive();
    }
  }
  for(const type of ['touchmove','wheel','popstate','hashchange','orientationchange']){
    addEventListener(type,stop,{passive:true});
  }
  addEventListener('keydown',e=>{
    if(['Escape','PageDown','PageUp','Home','End','Tab',' '].includes(e.key))stop();
  });
  function finish(){
    if(trip)land(trip);
    stop();
  }
  motionPreference.addEventListener('change',finish);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()});
  return {go,stop};
})();
