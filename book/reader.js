// Navigation, color preference and reading controls for the fourth edition.
const glossarySheet=(()=>{
  const doc=document.documentElement, theme=$('#theme');
  function setTheme(light){
    doc.dataset.theme=light?'light':'dark';
    theme.title=light?localText('Switch to dark mode','Մուգ թեմա'):localText('Switch to light mode','Բաց թեմա');
    theme.setAttribute('aria-label',theme.title);
    $('meta[name="theme-color"]').content=light?'#d6d1c7':'#101112';
  }
  setTheme(doc.dataset.theme==='light');
  courseLanguage.onChange(()=>setTheme(doc.dataset.theme==='light'));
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

  function follow(link){
    const hash=link.hash;
    if(/^#chapter[1-8]$/.test(hash)||hash==='#cover'){
      chapterTurn.go(hash);
      return;
    }
    const dest=document.getElementById(hash.slice(1));
    if(!dest)return;
    if(document.body.classList.contains('coding')){location.hash=hash;return}
    if(location.hash!==hash)history.pushState(null,'',hash);
    dest.scrollIntoView({block:'start',behavior:frozen?'instant':'smooth'});
  }
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href^="#chapter"],a[href="#cover"],.frame aside a,.plate .continue,.coverActions a');
    if(!a||event.defaultPrevented||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||a.closest('dialog'))return;
    event.preventDefault();
    follow(a);
  });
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
  // Keep the position of each sheet independently, so a close can reverse
  // a partly completed opening without jumping to the full-size panel.
  function makeMorph(dialog,content,path){
    let frame=0,progress=0;
    return function move(originButton,opening,finished){
      cancelAnimationFrame(frame);
      content.style.transform='';
      const start=performance.now(),from=progress,target=opening?1:0;
      const origin=originButton.getBoundingClientRect(),dest=content.getBoundingClientRect();
      const duration=(opening?(narrow.matches?420:570):(narrow.matches?205:300))*Math.abs(target-from);
      dialog.classList.add('flowing');
      function draw(now){
        const t=frozen||!duration?1:clamp((now-start)/duration);
        progress=from+(target-from)*t;
        const reveal=ease((progress-.58)/.39);
        dialog.style.setProperty('--shade',ease(progress/.7));
        content.style.opacity=reveal;
        content.style.transform='translateY('+((1-reveal)*-11)+'px) scale('+(0.97+reveal*.03)+')';
        path.style.fill='color-mix(in srgb, var(--fire) '+(100*(1-ease((progress-.27)/.44)))+'%, var(--panel))';
        path.setAttribute('d',stretch(origin,dest,progress));
        if(t<1){frame=requestAnimationFrame(draw);return}
        dialog.classList.remove('flowing');
        content.style.transform='';
        finished?.();
      }
      draw(start);
    };
  }
  let source=menu;
  const moveDirectory=makeMorph(directory,panel,skin);
  const morph=(opening,finished)=>moveDirectory(source,opening,finished);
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
  {
    const dialog=$('#study');
    dialog.addEventListener('click',e=>{
      const r=dialog.getBoundingClientRect();
      if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
    });
  }
  const dict=$('#dictionary'),lookup=$('#lookup'),terms=$('#terms');
  const search=$('#searchTerms'),done=$('#endDict');
  const holder=document.createElement('div');
  holder.id='glossaryPanel';
  const shape=$('#morph').cloneNode(true);
  shape.id='glossaryMorph';
  const moveGlossary=makeMorph(dict,holder,shape.querySelector('path'));
  const searchBox=document.createElement('div');
  searchBox.className='termSearch';
  searchBox.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6"/></svg>';
  const count=document.createElement('small');
  count.setAttribute('role','status');
  count.setAttribute('aria-live','polite');
  const heading=$('#dictionary .row');
  let opener=lookup;
  function updateResults(){
    const n=terms.querySelectorAll('.entry').length;
    count.textContent=n+' '+localText(n===1?'term':'terms','եզրույթ');
    terms.scrollTop=0;
  }
  function openGlossary(trigger){
    if(dict.open)return;
    if(narrow.matches){dict.showModal();search.select();return}
    opener=trigger||lookup;
    toolsOpen(false);
    dict.classList.add('asSheet');
    done.textContent='×';
    done.setAttribute('aria-label',localText('Close glossary','Փակել բառարանը'));
    searchBox.append(search);
    heading.insertBefore(count,done);
    holder.append(heading,searchBox,terms);
    dict.append(shape,holder);
    dict.showModal();
    lookup.setAttribute('aria-expanded','true');
    search.focus({preventScroll:true});
    search.select();
    updateResults();
    moveGlossary(opener,true);
    if(!frozen)Array.from(terms.children).slice(0,6).forEach((row,i)=>row.animate([
      {opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}
    ],{duration:205,delay:315+i*26,easing:'ease-out',fill:'backwards'}));
  }
  function closeGlossary(){
    if(!dict.open||dict.classList.contains('leaving'))return;
    if(!dict.classList.contains('asSheet')){dict.close();return}
    dict.classList.add('leaving');
    moveGlossary(opener,false,()=>{
      dict.close();
      dict.classList.remove('asSheet','leaving');
      lookup.setAttribute('aria-expanded','false');
      done.textContent='Close';
      done.removeAttribute('aria-label');
      count.remove();
      dict.replaceChildren(heading,search,terms);
      opener.focus({preventScroll:true});
    });
  }
  lookup.setAttribute('aria-haspopup','dialog');
  lookup.setAttribute('aria-controls','dictionary');
  search.addEventListener('input',updateResults);
  dict.addEventListener('cancel',e=>{
    if(dict.classList.contains('asSheet')){e.preventDefault();closeGlossary()}
  });
  dict.addEventListener('click',e=>{
    if(e.target!==dict)return;
    const r=dict.getBoundingClientRect();
    if(dict.classList.contains('asSheet')||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeGlossary();
  });
  return {open:openGlossary,close:closeGlossary};
})();
