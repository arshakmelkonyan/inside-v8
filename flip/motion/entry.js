// Both the departing board and the reader use the same scroll coordinate.
// Reverse scrolling or dragging the scrollbar retraces the same path.
const stackEntry=(()=>{
  let start=0,end=0,base=0,scale=0,last=0;
  const atlas=$('#atlas');
  function measure(boardStep,coverHeight,barHeight,benchHeight,boardWidth){
    start=Math.round(boardStep*8);
    end=coverHeight-barHeight;
    base=barHeight+benchHeight*.762;
    scale=Math.min(boardWidth*.375,benchHeight*.208);
  }
  function progress(y){
    return end>start?clamp((y-start)/(end-start)):0;
  }
  function scene(y,enabled){
    const p=enabled?progress(y):0;
    const active=p>0&&y<end-1;
    if(!active){
      if(last)document.body.classList.remove('joining');
      last=0;
      return false;
    }
    if(!last)document.body.classList.add('joining');
    if(p===last)return true;
    last=p;
    const lift=ease(p/.42),card=ease(p/.38);
    const set=(name,value)=>atlas.style.setProperty(name,value);
    set('--surface-out',1-ease((p-.22)/.35));
    set('--copy-out',1-lift);
    set('--copy-y',-8*lift+'vh');
    set('--card-x',card*21+'vw');
    set('--card-y',-card*22+'vh');
    set('--card-turn',card*15+'deg');
    set('--card-out',1-card);
    set('--base-out',1-ease(p/.23));
    return true;
  }
  function model(y,layout){
    const p=progress(y),t=ease((p-.05)/.95);
    const {width,height,anchor,rotorWidth}=layout;
    return {
      visible:ease(p/.22),
      x:.6976-.1976*t,
      y:(base+(height/2+anchor/2-base)*t)/height,
      size:scale/rotorWidth*(1-t)+.9*t,
      angle:-27+86*t,tilt:62-9*t,
      spread:3+11*t+6*Math.sin(Math.PI*t)
    };
  }
  return {measure,scene,model,get start(){return start},get end(){return end}};
})();
