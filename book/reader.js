// Navigation, color preference and reading controls for the fourth edition.
(()=>{
  const doc=document.documentElement, theme=$('#theme');
  function setTheme(light){
    doc.dataset.theme=light?'light':'dark';
    theme.title=light?'Switch to dark mode':'Switch to light mode';
    theme.setAttribute('aria-label',theme.title);
    $('meta[name="theme-color"]').content=light?'#d6d1c7':'#101112';
  }
  setTheme(doc.dataset.theme==='light');
  theme.onclick=()=>{
    setTheme(doc.dataset.theme!=='light');
    try{localStorage.setItem('insideV8Theme',doc.dataset.theme)}catch{}
  };
  // Keep the action after the activity in the phone's single reading column.
  const fields=[...document.querySelectorAll('.plate')];
  function readingOrder(){
    for(const field of fields){
      const next=field.querySelector('a');
      next.classList.add('continue');
      (narrow.matches?field:field.firstElementChild).append(next);
    }
    const workspace=$('.workspace');
    const help=workspace.querySelector('p');
    (narrow.matches?workspace:workspace.firstElementChild).append(help);
    const map=$('#architecture');
    if(narrow.matches)map.querySelector('.sheet').prepend($('#part'));
    else map.firstElementChild.querySelector('p').after($('#part'));
  }
  readingOrder();
  narrow.addEventListener('change',readingOrder);

  const options=$('#options'),prefs=$('#preferences');
  function toolsOpen(open){
    prefs.classList.toggle('open',open);
    options.setAttribute('aria-expanded',String(open));
  }
  options.onclick=()=>toolsOpen(!prefs.classList.contains('open'));
  document.addEventListener('click',e=>{
    if(!options.contains(e.target)&&(!prefs.contains(e.target)||e.target.matches('a, button')))toolsOpen(false);
  });
  document.addEventListener('focusin',e=>{
    if(!prefs.contains(e.target)&&!options.contains(e.target))toolsOpen(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&prefs.classList.contains('open')){toolsOpen(false);options.focus()}
  });
  $('#zoomDiagram').onclick=()=>{
    const on=$('#study .art').classList.toggle('zoomed');
    $('#zoomDiagram').setAttribute('aria-pressed',String(on));
    $('#study .art').scrollLeft=on?$('#study .art').clientWidth*.33:0;
  };

  // Keep desktop fragment scrolling. Phones can have 40,000 px between
  // shortcuts, so cap travel time and let a new gesture take over immediately.
  let trip=0;
  function cancelTrip(){
    if(trip)cancelAnimationFrame(trip);
    trip=0;
  }
  for(const type of ['pointerdown','touchstart','wheel','keydown','popstate','hashchange','orientationchange']){
    addEventListener(type,cancelTrip,{passive:true});
  }
  function follow(link){
    const dest=document.getElementById(link.hash.slice(1));
    if(!dest)return;
    cancelTrip();
    const editor=dest.id==='chapter8'||document.body.classList.contains('coding');
    if(editor||!narrow.matches||frozen){
      if(location.hash!==link.hash)location.hash=link.hash;
      else dest.scrollIntoView({block:'start',behavior:frozen?'instant':'smooth'});
      return;
    }
    const from=scrollY;
    const padding=parseFloat(getComputedStyle(doc).scrollPaddingTop)||header.offsetHeight;
    const to=Math.max(0,from+dest.getBoundingClientRect().top-padding);
    if(location.hash!==link.hash)history.pushState(null,'',link.hash);
    const distance=to-from;
    const duration=Math.min(560,290+85*Math.log1p(Math.abs(distance)/innerHeight));
    const start=performance.now();
    function glide(now){
      const t=clamp((now-start)/duration);
      const progress=t<.5?4*t*t*t:1-4*(1-t)**3;
      window.scrollTo({top:from+distance*progress,behavior:'instant'});
      trip=t<1?requestAnimationFrame(glide):0;
    }
    if(Math.abs(distance)>1)trip=requestAnimationFrame(glide);
  }
  for(const nav of [rail,$('#contents')]){
    nav.addEventListener('click',event=>{
      const a=event.target.closest('a');
      if(!a||event.defaultPrevented||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
      event.preventDefault();
      follow(a);
    });
  }
  const menu=$('#menu'), directory=$('#directory'), panel=$('#directoryPanel');
  const skin=$('#morph path'), close=$('#close');
  const rows=[...directory.querySelectorAll('nav a')];
  const captions=['From a click to a pixel','Why Google built V8','From text to a tree','Run one instruction at a time','Follow the image bytes','Learn from repeated calls','Find unreachable objects','Edit a live image filter'];
  rows.forEach((a,i)=>{
    const title=document.createElement('span');
    title.textContent=names[i];
    const detail=document.createElement('small');detail.textContent=captions[i];
    title.append(detail);
    a.lastChild.replaceWith(title);
    a.insertAdjacentHTML('beforeend','<i aria-hidden="true">↗</i>');
  });

  // Two rounded shapes share a tapering bridge during the first half of the motion.
  // Then the moving circle stretches to the measured bounds of the chapter sheet.
  function rounded(x,y,w,h,r){
    r=Math.max(0,Math.min(w/2,h/2,r));
    const l=x-w/2,t=y-h/2;
    return `M${l+r} ${t}h${w-2*r}a${r} ${r} 0 0 1 ${r} ${r}v${h-2*r}a${r} ${r} 0 0 1 ${-r} ${r}h${2*r-w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2*r-h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
  }
  function stretch(a,b,t){
    const sx=a.left+a.width/2,sy=a.top+a.height/2;
    const dx=b.left+b.width/2-sx,dy=b.top+b.height/2-sy;
    const len=Math.max(1,Math.hypot(dx,dy)),u=dx/len,v=dy/len;
    const flight=ease(t/.71),x=sx+dx*flight,y=sy+dy*flight;
    const expand=ease((t-.30)/.67);
    const swell=Math.sin(Math.PI*clamp((t-.65)/.35))*Math.sin(2*Math.PI*clamp((t-.65)/.35));
    const d=a.height+(Math.min(155,b.width*.34)-a.height)*ease(t/.47);
    const w=d+(b.width-d)*expand+12*swell, h=d+(b.height-d)*expand-9*swell;
    let path=rounded(x,y,w,h,(1-expand)*Math.min(w,h)*.5+expand*23);
    if(t<.59){
      const left=1-ease(t/.59),r=a.height*.5*left;
      path+=rounded(sx,sy,a.width*left,r*2,r);
      const k=flight*len;
      if(k>1 && r>.1){
        const p=(along,across)=>[sx+u*along-v*across,sy+v*along+u*across].join(' ');
        const neck=r*.15,reach=Math.min(w,h)*.42;
        path+=`M${p(0,-r)}C${p(k*.36,-neck)} ${p(k*.64,-neck)} ${p(k,-reach)}L${p(k,reach)}C${p(k*.64,neck)} ${p(k*.36,neck)} ${p(0,r)}Z`;
      }
    }
    return path;
  }
  let frame=0,source=menu,progress=0;
  function morph(opening,finished){
    cancelAnimationFrame(frame);
    panel.style.transform='';
    const start=performance.now(),from=progress,target=opening?1:0;
    const origin=source.getBoundingClientRect(),dest=panel.getBoundingClientRect();
    const duration=(opening?(narrow.matches?420:570):(narrow.matches?205:300))*Math.abs(target-from);
    directory.classList.add('flowing');
    function draw(now){
      const t=frozen||!duration?1:clamp((now-start)/duration);
      progress=from+(target-from)*t;
      const reveal=ease((progress-.58)/.39);
      directory.style.setProperty('--shade',ease(progress/.7));
      panel.style.opacity=reveal;
      panel.style.transform='translateY('+((1-reveal)*-11)+'px) scale('+(0.97+reveal*.03)+')';
      skin.style.fill='color-mix(in srgb, var(--fire) '+(100*(1-ease((progress-.27)/.44)))+'%, var(--panel))';
      skin.setAttribute('d',stretch(origin,dest,progress));
      if(t<1){frame=requestAnimationFrame(draw);return}
      directory.classList.remove('flowing');
      panel.style.transform='';
      finished?.();
    }
    draw(start);
  }
  function openDirectory(e){
    if(directory.open)return;
    source=e.currentTarget;
    const active=document.body.classList.contains('coding')?7:previousChapter;
    rows.forEach((a,i)=>{
      if(i===active)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    toolsOpen(false);
    directory.showModal();
    panel.scrollTop=0;
    menu.setAttribute('aria-expanded','true');
    morph(true);
    if(!frozen)rows.forEach((a,i)=>a.animate([
      {opacity:0,transform:'translate(8px, -4px)'},
      {opacity:1,transform:'translate(0, 0)'}
    ],{duration:145,delay:narrow.matches?220+i*11:310+i*17,easing:'ease-out',fill:'backwards'}));
  }
  function dismiss(link){
    if(!directory.open||directory.classList.contains('leaving'))return;
    directory.classList.add('leaving');
    rows.forEach(a=>a.getAnimations().forEach(animation=>animation.cancel()));
    morph(false,()=>{
      directory.close();
      directory.classList.remove('leaving');
      menu.setAttribute('aria-expanded','false');
      if(!link){source.focus({preventScroll:true});return}
      follow(link);
    });
  }
  menu.onclick=$('#railLabel').onclick=openDirectory;
  close.onclick=()=>dismiss();
  directory.oncancel=e=>{e.preventDefault();dismiss()};
  directory.onclick=e=>{
    const a=e.target.closest('a');
    if(a){e.preventDefault();dismiss(a)}
    else if(e.target===directory) dismiss();
  };
  for(const id of ['study','dictionary']){
    const dialog=document.getElementById(id);
    dialog.addEventListener('click',e=>{
      const r=dialog.getBoundingClientRect();
      if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
    });
  }
})();
