// Travel through the reader. The playground is a separate screen.
const chapterTurn=(()=>{
  const root=document.documentElement;
  let trip=null,spin=null,lift=null,stamp=null;
  function stop(){
    const old=trip;
    trip=null;
    if(old?.frame){
      cancelAnimationFrame(old.frame);
      endTravel(old,true);
      // A manual interruption keeps the section actually on screen.
      if(location.hash===old.hash){
        const at=document.body.classList.contains('coding')?7:previousChapter;
        const here=at>=0?'#chapter'+(at+1):'#cover';
        if(here!==location.hash)history.replaceState(null,'',here);
      }
    }
    old?.view?.skipTransition();
    old?.slide?.cancel();
    spin?.cancel();
    spin=null;
    lift?.cancel();
    lift=null;
    stamp?.cancel();
    stamp=null;
    root.removeAttribute('data-glide');
  }
  function rotate(direction){
    if(frozen||stage.classList.contains('asleep')||!rotor.animate)return;
    spin?.cancel();
    if(narrow.matches){
      spin=rotor.animate([
        {transform:'rotateZ('+(-direction*148)+'deg) scale(.89)'},
        {transform:'rotateZ('+(direction*3)+'deg) scale(1.012)',offset:.79},
        {transform:'rotateZ(0deg) scale(1)'}
      ],{duration:705,easing:'cubic-bezier(.22,.68,.28,1)',composite:'add'});
      return;
    }
    // Start from the pose reached by scrolling, then turn and settle.
    const timing={duration:1750,composite:'add'};
    const turn=(sign,scale)=>[
      {transform:'rotateZ(0deg) scale(1)',easing:'cubic-bezier(.36,.04,.36,1)'},
      {transform:'rotateZ('+(sign*364)+'deg) scale('+scale+')',offset:.9,easing:'ease-in-out'},
      {transform:'rotateZ('+(sign*360)+'deg) scale(1)'}
    ];
    spin=rotor.animate(turn(direction,1.014),timing);
    const front=rotor.querySelector('.front');
    // Keep the label facing the reader as the board turns underneath it.
    stamp=front?.querySelector('.stamp')?.animate(turn(-direction,1),timing);
    lift=front?.animate([
      {transform:'translateZ(0px)'},
      {transform:'translateZ(32px)',offset:.54},
      {transform:'translateZ(0px)'}
    ],{...timing,easing:'ease-in-out'});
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
  // During the journey only, place the playground after the last lesson.
  // Map its local scroll offset to the same point in the joined document.
  function endTravel(run,interrupted){
    root.removeAttribute('data-travelling');
    if(!run.bridge)return;
    const offset=scrollY-run.studioTop;
    root.removeAttribute('data-studio-path');
    if(interrupted&&!run.landed&&offset>=-1){
      document.body.classList.add('coding');
      scrollTo({top:Math.max(0,offset),behavior:'instant'});
    }
    invalidateLayout();
  }
  function travel(run){
    let from=scrollY;
    const isStudio=document.body.classList.contains('coding');
    run.bridge=isStudio||run.index===7;
    if(location.hash!==run.hash)history.pushState(null,'',run.hash);
    root.dataset.travelling='';
    if(run.bridge){
      root.dataset.studioPath='';
      document.body.classList.remove('coding');
      run.studioTop=scrollY+$('#chapter8').getBoundingClientRect().top-header.offsetHeight;
      if(isStudio){
        from+=run.studioTop;
        scrollTo({top:from,behavior:'instant'});
      }
      invalidateLayout();
    }
    const to=Math.max(0,from+run.dest.getBoundingClientRect().top-header.offsetHeight);
    const delta=to-from;
    const distance=Math.abs(delta)/innerHeight;
    const direction=Math.sign(delta)||1;
    // A single continuous pass, with longer journeys moving faster in
    // the middle. Never create history entries for passing chapters.
    const duration=Math.min(1150,400+155*Math.sqrt(distance));
    const start=performance.now();
    function step(now){
      if(trip!==run)return;
      const t=distance<.04?1:clamp((now-start)/duration);
      if(t<1){
        const progress=t*t*t*(10+t*(6*t-15));
        scrollTo({top:from+delta*progress,behavior:'instant'});
        run.frame=requestAnimationFrame(step);
        return;
      }
      endTravel(run,false);
      land(run);
      trip=null;
      if(run.index!==7)rotate(direction);
    }
    run.frame=requestAnimationFrame(step);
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
    if(!narrow.matches){
      travel(run);
      return;
    }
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
  // Let a second choice, a drag or a manual scroll take over immediately.
  addEventListener('pointerdown',()=>{if(trip?.frame)stop()},{passive:true});
  addEventListener('resize',()=>{if(trip?.frame)finish()},{passive:true});
  for(const type of ['touchmove','wheel','popstate','hashchange','orientationchange']){
    addEventListener(type,()=>{
      if(type==='wheel'&&!narrow.matches&&!trip)return;
      stop();
    },{passive:true});
  }
  addEventListener('keydown',e=>{
    if((trip?.frame&&['ArrowDown','ArrowUp'].includes(e.key))||['Escape','PageDown','PageUp','Home','End','Tab',' '].includes(e.key))stop();
  });
  function finish(){
    if(trip?.frame){
      cancelAnimationFrame(trip.frame);
      trip.frame=0;
      endTravel(trip,false);
    }
    if(trip)land(trip);
    stop();
  }
  motionPreference.addEventListener('change',finish);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()});
  return {go,stop};
})();
