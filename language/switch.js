(()=>{
 const all=(selector,scope=document)=>[...scope.querySelectorAll(selector)];
 const on=courseLanguage.onChange;
 const root=document.documentElement;
 const key='insideV8Version7Language';
 const getLanguage=()=>{try{return localStorage.getItem(key)==='hy'}catch{return false}};
 let preferred=getLanguage();
 const buttons=all('#languages button');
 buttons.forEach(b=>b.onclick=()=>{
    preferred=b.lang==='hy';
    try{localStorage.setItem(key,b.lang)}catch{}
    courseLanguage.change(preferred);
 });
 narrow.addEventListener('change',()=>courseLanguage.change(!narrow.matches&&preferred));
 // Translate text nodes rather than replacing controls with attached listeners.
 function text(node,value){
   const en=node.nodeValue;
   on(()=>{node.nodeValue=localText(en,value)});
 }
 function attr(el,key,value){
   const en=el.getAttribute(key);
   on(()=>el.setAttribute(key,localText(en,value)));
 }
 function label(selector,value){text($(selector).firstChild,value)}
 function paragraph(el,value){
   const en=el.innerHTML;
   const translated=value.replace(/\[([^|]+)\|([^\]]+)\]/g,(_,word,name)=>{
     const button=document.createElement('button');
     button.className='term';button.dataset.word=word;
     if(/^[A-Za-z ]+$/.test(name))button.lang='en';
     button.title=hy.terms[word];button.textContent=name;
     return button.outerHTML;
   });
   on(()=>{el.innerHTML=localText(en,translated)});
 }
 const enTitle=document.title;
 on(arm=>{
   document.title=localText(enTitle,'V8 շարժիչի ներսը');
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.lang===root.lang)));
   locationLabel.textContent=document.body.classList.contains('coding')?'08 / Playground':
     previousChapter>=0?pad(previousChapter+1)+' / '+localText(names,hy.names)[previousChapter]:localText('Introduction','Ներածություն');
   for(const el of all('#chapter2,#chapter3,#chapter4,#chapter5,#chapter6,#chapter7,#studio,#inspector,footer'))el.lang='en';
 });
 attr($('#languages'),'aria-label','Լեզու');
 attr($('.logo'),'aria-label','V8 շարժիչի ներսը · Գլխավոր էջ');
 attr($('#readingMode'),'aria-label','Ընթերցման մակարդակ');
 all('#readingMode label').forEach((el,i)=>text(el.lastChild,i?'Խորացված':'Սկսնակ'));
 label('#lookup','Բառարան');label('#launch','Playground');label('#menu','Գլուխներ');
 label('#railLabel','Գլուխներ');label('#directory-title','Գլուխներ');
 label('#dictTitle','Բառարան');label('#zoomDiagram','Մեծացնել');label('#dismiss','Փակել');
 label('.menuFoot a','↑  Ներածություն');label('.menuFoot a:last-child','Շարժիչի քարտեզը ↗');
 attr($('#close'),'aria-label','Փակել գլուխների ցանկը');
 attr($('#searchTerms'),'placeholder','Փնտրիր բառ կամ բացատրություն…');
 attr($('#searchTerms'),'aria-label','Որոնում բառարանում');
 attr($('#atlas'),'aria-label','Գլուխների նախադիտում');
 attr($('#tourStrip'),'aria-label','Ընտրիր գլուխը');
 attr($('#prevPlate'),'aria-label','Նախորդ շերտը');
 attr($('#wipeControl'),'aria-label','Զտիչի ծածկույթը');
 attr($('#directory nav'),'aria-label','Գլուխներ');
 all('#directory nav a').forEach((a,i)=>{
    text(a.querySelector('span').firstChild,hy.names[i]);
    text(a.querySelector('small').firstChild,hy.subjects[i]+(i?' · EN':''));
    attr(railLinks[i],'aria-label','Գլուխ '+(i+1)+'․ '+hy.names[i]);
 });
 label('#chapter1 .eyebrow','01 / Շարժիչը');
 label('#chapter1 aside a','Սկսել գլուխը');
 all('#chapter1 .plate').forEach((plate,i)=>{
    const [title,a,b,link]=hy.panels[i];
    text(plate.querySelector('small').firstChild,'Գլուխ 01   /   Փորձիր');
    text(plate.querySelector('h3').firstChild,title);
    const ps=all(':scope > div:first-child > p',plate);
    paragraph(ps[0],a);paragraph(ps[1],b);
    text(plate.querySelector('a').firstChild,link);
 });
 label('#field1 .sheet small','01   /   Ընտրիր միջավայրը');
 all('#architecture .sheet small').forEach((s,i)=>text(s.firstChild,
  ['Ինչպես է V8-ը կարդում կոդը','Բայթկոդի ստեղծում և կատարում','V8-ն ընտրում է կոմպիլյատորը','Ինչ է կատարում պրոցեսորը','Հիշողության կառավարում'][i]));
 all('#architecture .route button').forEach(b=>{b.lang='en'});
 all('#sliders label').forEach((el,i)=>text(el.firstChild,['Կարմիր','Կանաչ','Կապույտ','Alpha'][i]));
 label('#flip','Invert RGB');label('#restore','Վերականգնել');
 all('#chapter1 .reading').forEach((block,i)=>{
    const [heading,a,b,note]=hy.scenes[i];
    const title=block.querySelector('h3');
    text(title.firstChild,heading);
    attr(title,'data-part','01 / Շարժիչը');
    const ps=all(':scope > p',block);
    paragraph(ps[0],a);paragraph(ps[1],b);
    const small=block.querySelector('.detail small');
    text(small.firstChild,'Խորացված   /   Շարժիչը');
    text(small.nextSibling,note);
    const links=all('.detail a',block);
    text(links[0].firstChild,'V8-ի նյութերը ↗');text(links[1].firstChild,'Կոդը ↗');
 });
 label('#scene1-4 .reading > a','Ավելին՝ V8-ի թիմից');
 courseLanguage.change(preferred&&!narrow.matches);
})();
