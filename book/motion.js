// A single scheduler for finite transitions. No frames are requested while idle.
const bookMotion=(()=>{
  const jobs=new Map(), effects=new Set();
  const curve='cubic-bezier(.2,.72,.2,1)';
  let raf=0;
  const smooth=t=>t*t*(3-2*t);
  function frame(now){
    raf=0;
    for(const [el,task] of jobs){
      if(!el.isConnected){jobs.delete(el);continue}
      const t=frozen||document.hidden?1:clamp((now-task.start)/task.duration);
      if(t===1)jobs.delete(el);
      task.draw(t);
    }
    if(jobs.size&&!raf)raf=requestAnimationFrame(frame);
  }
  function tween(el,duration,draw){
    jobs.delete(el);
    if(frozen||document.hidden||!duration){draw(1);return}
    jobs.set(el,{draw,duration,start:performance.now()});
    draw(0);
    if(!raf)raf=requestAnimationFrame(frame);
  }
  function animate(el,keys,duration=390,delay=0,easing=curve){
    if(frozen||document.hidden||!el.animate)return;
    const effect=el.animate(keys,{duration,delay,easing,fill:'backwards'});
    effects.add(effect);
    effect.oncancel=effect.onfinish=()=>effects.delete(effect);
    return effect;
  }
  function count(el,from,to,ms=430,format=String){
    const put=n=>{const value=format(n);if(el.textContent!==value)el.textContent=value};
    if(from===to||!Number.isFinite(from)){jobs.delete(el);put(to);return}
    tween(el,ms,t=>put(Math.round(from+(to-from)*smooth(t))));
  }
  function appear(el,ms=360,delay=0){
    animate(el,[{opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0'}],ms,delay);
  }
  function dismiss(old){
    if(!old)return;
    jobs.delete(old);
    if(frozen||document.hidden){old.remove();return}
    old.classList.add('retiring');
    old.setAttribute('aria-hidden','true');
    old.inert=true;
    const last=animate(old,[{opacity:1},{opacity:0,translate:'0 -5px'}],235);
    if(!last){old.remove();return}
    last.finished.then(()=>old.remove(),()=>old.remove());
  }
  // Mount the incoming plate at its final size. The outgoing layer never
  // participates in layout, and only one retiring layer can exist at a time.
  function replace(host,markup,allow=true){
    host.querySelector(':scope > .retiring')?.remove();
    const old=host.firstElementChild;
    if(!old||!allow||frozen){host.innerHTML=markup;return host.firstElementChild}
    host.insertAdjacentHTML('afterbegin',markup);
    const fresh=host.firstElementChild;
    const same=old.localName==='svg'&&fresh.localName==='svg';
    if(same){
      old.querySelectorAll('.accumulator,.yearNumber,.instruction,.history-progress').forEach(el=>el.style.visibility='hidden');
      const survivors=new Map([...old.querySelectorAll('[data-node]')].map(el=>[el.dataset.node,el]));
      for(const item of fresh.querySelectorAll('[data-node]')){
        const before=survivors.get(item.dataset.node);
        if(!before)continue;
        const a=before.transform.baseVal[0].matrix,b=item.transform.baseVal[0].matrix;
        const x=a.e-b.e,y=a.f-b.f;
        before.style.visibility='hidden';
        item.dataset.retain='yes';
        if(x||y)animate(item,[{translate:x+'px '+y+'px'},{translate:'0 0'}],480);
        const shape=item.querySelector('.nodeInner rect:nth-child(2)');
        const prevShape=before.querySelector('.nodeInner rect:nth-child(2)');
        if(shape.getAttribute('stroke')!==prevShape.getAttribute('stroke')){
          animate(shape,[{stroke:prevShape.getAttribute('stroke'),fill:prevShape.getAttribute('fill')},{stroke:shape.getAttribute('stroke'),fill:shape.getAttribute('fill')}],390);
          const label=item.querySelector('text');
          animate(label,[{fill:before.querySelector('text').getAttribute('fill')},{fill:label.getAttribute('fill')}],390);
        }
      }
      const nextGroup=fresh.querySelector('.reachable'),prevGroup=old.querySelector('.reachable');
      if(nextGroup&&prevGroup)animate(nextGroup,[{opacity:prevGroup.getAttribute('opacity')},{opacity:nextGroup.getAttribute('opacity')}],450);
      for(const node of old.querySelectorAll('.graphNode .nodeInner')){
        if(node.parentElement.style.visibility==='hidden')continue;
        animate(node,[{scale:'1',opacity:1},{scale:'.91',opacity:0,translate:'0 -8px'}],235);
      }
      for(const el of old.querySelectorAll('.connector')){
        const d=el.querySelector('path');
        animate(d,[{strokeDashoffset:0},{strokeDashoffset:1}],220);
      }
    }
    dismiss(old);
    if(!same||fresh.classList.contains('pixelStudy'))appear(fresh,370,35);
    return fresh;
  }
  // Draw wires along their own geometry, then seat the arrowhead at the port.
  function trace(root,replay=false){
    if(frozen)return;
    const links=root.querySelectorAll('.connector');
    links.forEach((link,i)=>{
      const [wire,head,signal]=link.children;
      const delay=90+Math.min(i,5)*85;
      animate(wire,[{strokeDashoffset:1},{strokeDashoffset:0}],470,delay);
      animate(head,[{opacity:0},{opacity:1}],200,delay+245);
      animate(signal,[{strokeDashoffset:.18,opacity:0},{opacity:1,offset:.24},{strokeDashoffset:-1,opacity:0}],760,delay,'ease-in-out');
    });
    root.querySelectorAll('.graphNode').forEach((el,i)=>{
      if(el.dataset.retain&&!replay)return;
      const delay=Math.min(i,6)*58;
      animate(el.querySelector('.nodeInner'),[
        {opacity:replay ? .55 : 0,scale:'.93',translate:'0 6px'},
        {opacity:1,scale:'1.012',translate:'0 0',offset:.78},
        {opacity:1,scale:'1',translate:'0 0'}],440,delay);
    });
    root.querySelectorAll(':scope > text:not([data-counter])').forEach((el,i)=>appear(el,390,Math.min(i,6)*42));
  }
  // A fast swipe can cross several diagrams. Finish their short transitions
  // as soon as they leave the viewport so hidden SVGs consume no more frames.
  function finishWithin(el){
    for(const [target,task] of jobs){
      if(el.contains(target)){jobs.delete(target);task.draw(1)}
    }
    for(const effect of effects){
      if(el.contains(effect.effect?.target)){
        try{effect.finish()}catch{effect.cancel()}
      }
    }
  }
  function settle(){
    for(const effect of effects){try{effect.finish()}catch{effect.cancel()}}
    for(const [el,task] of jobs){jobs.delete(el);if(el.isConnected)task.draw(1)}
    document.querySelectorAll('.retiring').forEach(el=>el.remove());
  }
  motionPreference.addEventListener('change',()=>{if(frozen)settle()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)settle()});
  return {animate,tween,count,appear,replace,trace,smooth,finishWithin,cancel:el=>jobs.delete(el)};
})();
