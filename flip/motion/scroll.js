// Limit the distance of one fast gesture, independently of chapter animation.
(()=>{
  const limit=()=>Math.round(innerHeight*.82);
  const inReader=e=>!document.body.matches('.coding,.touring') &&
    !e.target.closest?.('dialog,textarea,select,pre,#preferences,[contenteditable]');

  // Keep ordinary wheel ticks native. A touchpad also sends a tail of
  // decreasing wheel deltas after the fingers lift. Count them together.
  let last=-Infinity,sign=0,used=0;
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
  function reset(){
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
    if(e.timeStamp-last>190||direction!==sign)used=0;
    last=e.timeStamp;
    sign=direction;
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
  for(const type of ['click','keydown','pointerdown','touchcancel','hashchange','popstate','orientationchange']){
    addEventListener(type,reset,{capture:true,passive:true});
  }
})();
