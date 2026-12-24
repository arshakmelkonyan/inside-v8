// Limit the distance of one fast gesture, independently of chapter animation.
(()=>{
  const limit=()=>Math.round(innerHeight*.82);
  function inReader(e){
    if(document.body.classList.contains('touring'))return false;
    if(narrow.matches)return !document.body.classList.contains('coding')&&
      !e.target.closest?.('dialog,textarea,select,pre,#preferences,[contenteditable]');
    if(e.target.closest?.('dialog,[contenteditable],select')||document.querySelector('dialog[open]'))return false;
    const local=e.target.closest?.('pre,textarea');
    if(!local||!e.deltaY)return true;
    // Let code panels scroll internally, but catch overscroll at either end.
    return e.deltaY<0?local.scrollTop<=0:local.scrollTop+local.clientHeight>=local.scrollHeight-1;
  }

  // Count a trackpad's tail of decreasing deltas as part of the same gesture.
  let last=-Infinity,sign=0,used=0,returnDistance=0,lastStep=0,peak=0,falling=0;
  let touch=null,releaseTimer;
  const root=document.documentElement;
  let restore=null;
  function endFling(y){
    // A compositor fling can carry on after scrollTo. Stop its momentum
    // for a single paint instead of pulling the page back on every frame.
    if(!restore){
      const before=root.style.overflowY;
      root.style.overflowY='hidden';
      const release=()=>{
        if(restore!==release)return;
        if(root.style.overflowY==='hidden')root.style.overflowY=before;
        restore=null;
      };
      restore=release;
      requestAnimationFrame(()=>requestAnimationFrame(release));
    }
    scrollTo({top:y,behavior:'instant'});
  }
  function expireTouch(){
    clearTimeout(releaseTimer);
    releaseTimer=setTimeout(()=>{touch=null},180);
  }
  // Keep a single moving destination across wheel ticks. A critically damped
  // spring preserves the current speed when a new tick extends the glide.
  let frame=0,goal=0,y=0,speed=0,painted=0,stamp=0,rate=.035;
  function cancelGlide(){
    cancelAnimationFrame(frame);
    frame=0;
    speed=0;
  }
  function glide(now){
    // Give the scrollbar, focus changes and navigation priority.
    if(Math.abs(scrollY-painted)>1||narrow.matches||document.body.classList.contains('touring')){
      cancelGlide();
      return;
    }
    const dt=Math.max(0,Math.min(64,now-stamp));
    stamp=now;
    const decay=Math.exp(-rate*dt);
    const error=y-goal,drift=speed+rate*error;
    y=goal+(error+drift*dt)*decay;
    speed=(speed-drift*rate*dt)*decay;
    const done=frozen||Math.abs(goal-y)<.48;
    painted=done?goal:Math.round(y);
    positionReader(painted);
    if(done)cancelGlide();
    else frame=requestAnimationFrame(glide);
  }
  function moveReader(delta,lower){
    if(!frame){
      goal=y=painted=scrollY;
      stamp=performance.now();
    }
    const ceiling=geometry?.travel??(document.documentElement.scrollHeight-innerHeight);
    goal=Math.max(lower,Math.min(ceiling,goal+delta));
    if(frozen){
      cancelGlide();
      scrollTo({top:goal,behavior:'instant'});
    }else if(!frame)frame=requestAnimationFrame(glide);
  }
  function reset(){
    cancelGlide();
    clearTimeout(releaseTimer);
    restore?.();
    last=-Infinity;
    touch=null;
  }
  addEventListener('wheel',e=>{
    if(touch)reset();
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||
       !e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!inReader(e))return;
    const direction=Math.sign(e.deltaY);
    const unit=e.deltaMode===1?18:e.deltaMode===2?innerHeight:1;
    const distance=Math.abs(e.deltaY)*unit;
    const elapsed=e.timeStamp-last;
    if(direction!==sign)cancelGlide();
    const newGesture=elapsed>175||direction!==sign;
    if(newGesture)used=returnDistance=lastStep=peak=falling=0;
    last=e.timeStamp;
    sign=direction;
    if(!narrow.matches){
      if(!e.cancelable)return;
      const edge=document.body.classList.contains('coding')?0:stackEntry.end;
      e.preventDefault();
      if(direction<0&&edge>0&&scrollY<=edge+1){
        if(!newGesture&&distance<lastStep&&distance<peak*.7){lastStep=distance;return}
        cancelGlide();
        returnDistance+=distance;
        if(returnDistance>=26){returnDistance=0;chapterTurn.backToStack()}
        return;
      }
      // A wheel notch keeps its normal distance. A continuous trackpad
      // stream gets a shorter response and less travel as it coasts to rest.
      const h=innerHeight;
      const freshPush=falling>=3&&distance>Math.max(14,lastStep*1.8);
      if(freshPush){used=falling=peak=0}
      falling=distance<lastStep?falling+1:distance>lastStep?0:falling;
      peak=Math.max(peak,distance);
      const coasting=falling>=3&&distance<peak*.75;
      const notch=distance>=45&&Math.abs(lastStep-distance)<1&&elapsed>42;
      lastStep=distance;
      rate=elapsed<42&&distance<80 ? .056 : .035;
      const knee=Math.min(120,h*.17),max=h*.29;
      const step=distance<=knee?distance:
        knee+(max-knee)*(-Math.expm1(-(distance-knee)/(max-knee)));
      const refill=coasting ? .00025 : notch ? .00165 : .00095;
      used=Math.max(0,used-Math.max(0,elapsed)*h*refill);
      const free=Math.max(0,h*.35-used);
      const room=Math.max(0,h*.56-used-free);
      const pixels=step<=free?step:free+room*(-Math.expm1(-(step-free)/Math.max(.001,room)));
      used+=pixels;
      moveReader(direction*pixels,edge);
      return;
    }
    const room=Math.max(0,limit()-used);
    const move=Math.min(distance,room,e.deltaMode===2?limit():innerHeight*.32);
    used+=move;
    if(move===distance||!e.cancelable)return;
    e.preventDefault();
    if(move>0)scrollBy({top:direction*move,behavior:'instant'});
  },{passive:false});

  // Let the finger move the page directly. Only trim momentum after release.
  addEventListener('touchstart',e=>{
    reset();
    if(e.touches.length===1&&inReader(e)&&(window.visualViewport?.scale??1)===1){
      touch={start:scrollY,released:false};
    }
  },{passive:true});
  addEventListener('touchend',e=>{
    if(!touch||e.touches.length)return;
    const span=Math.max(limit(),Math.abs(scrollY-touch.start));
    touch.low=touch.start-span;
    touch.high=touch.start+span;
    touch.released=true;
    expireTouch();
  },{passive:true});
  addEventListener('scroll',()=>{
    if(!touch?.released)return;
    // A scroll correction itself can fire scrollend during a native fling.
    // Wait for quiet or new input before releasing the boundary.
    expireTouch();
    const y=scrollY;
    const stop=Math.min(touch.high,Math.max(touch.low,y));
    if(Math.abs(y-stop)>.5)endFling(stop);
  },{passive:true});
  addEventListener('blur',reset);
  addEventListener('resize',cancelGlide);
  motionPreference.addEventListener('change',cancelGlide);
  for(const type of ['click','keydown','pointerdown','touchcancel','hashchange','popstate','orientationchange']){
    addEventListener(type,reset,{capture:true,passive:true});
  }
})();
