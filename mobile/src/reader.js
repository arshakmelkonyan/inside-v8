const contents=$('#contents'),dictionary=$('#dictionary'),zoom=$('#zoom');
const search=$('#search'),terms=$('#terms');
const entries=Object.keys(definitions).sort((a,b)=>a.localeCompare(b,'en'));
function fillTerms(query=''){
 const filter=query.trim().toLowerCase();
 const matches=entries.filter(word=>[word,definitions[word],hy.terms[word]].join(' ').toLowerCase().includes(filter));
 terms.replaceChildren();
 $('#count').textContent=matches.length+' / '+entries.length;
 for(const word of matches){
  const entry=document.createElement('div');
  entry.dataset.entry=word;
  const name=document.createElement('strong');name.textContent=word;name.lang='en';
  const p=document.createElement('p');p.textContent=localText(definitions,hy.terms)[word];
  entry.append(name,p);terms.append(entry);
 }
 if(!matches.length)terms.textContent=localText('No matches. Try another term.','Ոչինչ չգտնվեց։ Փորձիր այլ բառ։');
 terms.scrollTop=0;
}
function openGlossary(word){
 if(contents.open)contents.close();
 search.value=word||'';
 fillTerms(search.value);
 dictionary.showModal();
 if(word){
  const match=all('[data-entry]',terms).find(el=>el.dataset.entry===word);
  if(match){terms.prepend(match);match.classList.add('match')}
 }
}
search.oninput=()=>fillTerms(search.value);
$('#glossary').onclick=()=>openGlossary();
all('.glossaryLink').forEach(el=>el.onclick=()=>openGlossary());
document.addEventListener('click',event=>{
 const target=event.target.closest('.term');
 if(target)openGlossary(target.dataset.word);
});
$('#menu').onclick=()=>{
 contents.showModal();$('#menu').setAttribute('aria-expanded','true');
 const current=contents.querySelector('[aria-current]');
 if(current)contents.scrollTop=Math.max(0,current.offsetTop-100);
};
contents.onclose=()=>$('#menu').setAttribute('aria-expanded','false');
all('dialog').forEach(dialog=>{
 dialog.querySelector('.close').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
});
function magnify(on){
 zoom.classList.toggle('magnified',on);$('#magnify').setAttribute('aria-pressed',String(on));
 $('#magnify').textContent=on?localText('Fit to screen','Տեղավորել էկրանին'):localText('Zoom in  +','Խոշորացնել  +');
 const pan=$('#zoomBody .pan');
 if(pan)pan.scrollLeft=(pan.scrollWidth-pan.clientWidth)/2;
}
$('#magnify').onclick=()=>magnify(!zoom.classList.contains('magnified'));
function zoomFigure(figure,title){
 const place=document.createElement('div');
 place.style.height=figure.getBoundingClientRect().height+'px';
 figure.replaceWith(place);
 $('#diagramTitle').textContent=title;
 $('#zoomBody').append(figure);
 zoom.onclose=()=>{place.replaceWith(figure);figure.querySelector('.expand').focus({preventScroll:true})};
 zoom.showModal();magnify(false);
}
function setTheme(day){
 root.classList.toggle('day',day);
 iconButton($('#theme'),day?'moon':'sun',day?localText('Use dark mode','Մուգ ռեժիմ'):localText('Use light mode','Բաց ռեժիմ'));
 $('meta[name="theme-color"]').content=day?'#f2ede4':'#101213';
 tint(active<0?selected:active);
}
$('#theme').onclick=()=>{
 const day=!root.classList.contains('day');setTheme(day);prefs.set('theme',day?'day':'dark');
};
function keepPlace(action){
 const el=active<0?null:all('section,.opener,footer',chapters[active]).find(s=>s.getBoundingClientRect().bottom>80);
 const before=el?.getBoundingClientRect().top;
 action();
 if(el)window.scrollBy(0,el.getBoundingClientRect().top-before);
}
function setDepth(on){
 root.classList.toggle('deep',on);
 $('#deep').setAttribute('aria-pressed',String(on));
 $('#deep').innerHTML=icon(on?'check':'layers')+localText('Deep dive','Խորացված');
}
$('#deep').onclick=()=>keepPlace(()=>{
 const on=!root.classList.contains('deep');setDepth(on);prefs.set('depth',on?'deep':'beginner');
});
$('#lang').onclick=()=>keepPlace(()=>courseLanguage.change(!courseLanguage.armenian));
function directory(){
 const html=story.map((s,i)=>`<a href="#chapter${i+1}" ${i===active?'aria-current="location"':''} style="--stripe:${pigments[i]}"><i>${pad(i+1)}</i><span>${chapterName(i)}</span>${icon(i===active?'check':'arrow')}</a>`).join('');
 all('.directory').forEach(d=>d.innerHTML=html);
}
function pageTitle(){
 document.title='Inside V8 · '+(active<0?localText('Explore the JavaScript Engine','V8 շարժիչի ներսը'):chapterName(active));
}
courseLanguage.onChange(arm=>{
 pageTitle();directory();
 $('#lang').textContent=arm?'EN':'ՀԱՅ';$('#lang').lang=arm?'en':'hy';
 $('#lang').setAttribute('aria-label',arm?'Read in English':'Կարդալ հայերեն');
 $('#menu').innerHTML=localText('Chapters','Գլուխներ')+icon('menu');
 $('#intro .eyeline').textContent=localText('JavaScript in motion','JavaScript-ը շարժման մեջ');
 $('#intro h1').innerHTML=localText('Inside the<br><span>V8 engine.</span>','V8 շարժիչի<br><span>ներսը</span>');
 $('#intro p').textContent=localText('How does one tap turn a photo into a negative? Follow JavaScript down to a single pixel.','Ինչպե՞ս է մեկ հպումով լուսանկարը դառնում նեգատիվ։ Հետևիր JavaScript-ին մինչև վերջին փիքսելը։');
 $('#index .eyeline').textContent=localText('The full guide','Ամբողջ ուղեցույցը');
 $('#index h2').textContent=$('#tocTitle').textContent=localText('Chapters','Գլուխներ');
 $('#dictTitle').textContent=localText('Glossary','Բառարան');
 $('#glossary').innerHTML=icon('book')+localText('Glossary','Բառարան');
 all('.glossaryLink').forEach(b=>b.innerHTML=icon('book')+localText('Glossary','Բառարան')+'<small>'+entries.length+localText(' terms',' եզրույթ')+'</small>');
 $('.homeLink').innerHTML=icon('home')+localText('Back to the cover','Վերադառնալ շապիկին');
 $('#panHint').textContent=localText('Swipe sideways to see the rest of the diagram.','Սահեցրու աջ կամ ձախ՝ ամբողջ գծապատկերը տեսնելու համար։');
 search.placeholder=localText('Search terms and definitions','Որոնել բառ կամ բացատրություն');
 search.setAttribute('aria-label',search.placeholder);
 iconButton($('#prev'),'left',localText('Previous chapter','Նախորդ գլուխ'));
 iconButton($('#next'),'right',localText('Next chapter','Հաջորդ գլուխ'));
 pointedUp=null;track();
 all('.close').forEach(b=>iconButton(b,'close',localText('Close','Փակել')));
 setTheme(prefs.get('theme')==='day');
 setDepth(prefs.get('depth')==='deep');
 showStack();
});
let queued=false,stops=[],pointedUp;
function progress(){
 queued=false;
 const distance=document.documentElement.scrollHeight-innerHeight;
 const n=distance>0?clamp(scrollY/distance):0;
 const last=active>=0&&stops.at(-1).getBoundingClientRect().top<innerHeight-70;
 $('#meter').style.transform='scaleX('+(active<0?0:n)+')';
 if(active<0)return;
 gauge.setAttribute('stroke-dashoffset',1-n);
 if(pointedUp===last)return;
 pointedUp=last;
 showDirection(last);
}
function track(){if(!queued){queued=true;requestAnimationFrame(progress)}}
window.addEventListener('scroll',track,{passive:true});
window.addEventListener('resize',track);
$('#forward').onclick=()=>{
 const atEnd=stops.at(-1).getBoundingClientRect().top<innerHeight-70;
 const next=atEnd?chapters[active]:stops.find(el=>el.getBoundingClientRect().top>95)||chapters[active];
 pressArrow();
 next.scrollIntoView({block:'start',behavior:frozen?'instant':'smooth'});
};
function display(hash,focus=true){
 if(contents.open)contents.close();
 if(dictionary.open)dictionary.close();
 if(zoom.open)zoom.close();
 const match=/^#chapter([1-7])$/.exec(hash);
 const index=match?Number(match[1])-1:-1;
 if(active>=0&&active!==index){
   const last=chapters[active];
   all('.art',last).forEach(el=>el.finish());
   bookMotion.finishWithin(last);
   last.hidden=true;
 }
 active=index;
 $('#home').hidden=index>=0;$('#tools').hidden=index<0;
 root.classList.toggle('inside',index>=0);
 if(index>=0){
   const section=chapters[index];
   section.hidden=false;
   all('figure',section).forEach(f=>f.load());
   stops=all('section,footer',section);
   tint(index);selected=index;
   presentChapter(section,index);
   if(focus)section.querySelector('h2').focus({preventScroll:true});
 }else{
   showStack();
   welcomeStack();
   if(focus)$('.brand').focus({preventScroll:true});
 }
 directory();pageTitle();
 window.scrollTo({top:0,behavior:'instant'});progress();
}
// Native page scrolling is never intercepted. Only real chapter links switch views.
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 if(location.hash!==a.hash){
   try{
     history.replaceState({y:scrollY},'',location.href);
     history.pushState({y:0},'',a.hash);
   }catch{
     location.hash=a.hash;
     return;
   }
 }
 display(a.hash);
});
if('scrollRestoration'in history)history.scrollRestoration='manual';
window.addEventListener('hashchange',()=>{
 display(location.hash);
 if(history.state?.y)window.scrollTo(0,history.state.y);
});
courseLanguage.change(prefs.get('lang')==='hy');
display(location.hash,false);
