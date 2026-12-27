(()=>{
 const all=(selector,scope=document)=>[...scope.querySelectorAll(selector)];
 const on=courseLanguage.onChange;
 const root=document.documentElement;
 const key='insideV8Version10Language';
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
   document.title=localText(enTitle,'Inside V8 · V8 շարժիչի ներսը');
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.lang===root.lang)));
   locationLabel.textContent=document.body.classList.contains('coding')?'08 / Playground':
     previousChapter>=0?pad(previousChapter+1)+' / '+localText(names,hy.names)[previousChapter]:localText('Introduction','Ներածություն');
 });
 attr($('#rail'),'aria-label','Անցնել մեկ այլ գլխի');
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
    text(a.querySelector('small').firstChild,hy.subjects[i]);
    attr(railLinks[i],'aria-label','Գլուխ '+(i+1)+'․ '+hy.names[i]);
 });
 hy.chapters.forEach(({panel,sheet},i)=>{
   const number=pad(i+1);
   const section='#chapter'+(i+1);
   label(section+' .eyebrow',number+' / '+hy.names[i]);
   label(section+' aside a','Սկսել գլուխը');
   if(!panel)return;
   const plate=$('#field'+(i+1));
   text(plate.querySelector('small').firstChild,'Գլուխ '+number+'   /   Փորձիր');
   text(plate.querySelector('h3').firstChild,panel[0]);
   all(':scope > div:first-child > p',plate).forEach((el,n)=>paragraph(el,panel[n+1]));
   text(plate.querySelector('a').firstChild,'Շարունակել ↓');
   text(plate.querySelector('.sheet small').firstChild,sheet);
 });
 label('#rewind','Սկզբից');
 all('#slots i').forEach((el,i)=>text(el.firstChild,['Մուտք a0','Պահված r0','Accumulator'][i]));
 all('#memActs button').forEach((b,i)=>text(b.firstChild,['Սկզբից','Կիսել','Պատճենել','Փոխել կարմիրը','Հեռացնել տեսքը'][i]));
 all('#cycleActs button').forEach((b,i)=>text(b.firstChild,['Պահել պատմության մեջ','Կտրել կապը','Ազատել հիշողությունը'][i]));
 text($('#field4 .sheet .detail small').nextSibling,'Հրամանները գրանցվել են --print-bytecode դրոշակով։ Ստորև TurboFan-ի ստեղծած կոդից մի հատված է՝ ստացված առանձին գործարկմամբ՝ --print-opt-code դրոշակով։');
 text($('#field4 .sheet .detail pre').nextSibling,'Պրոցեսորը բեռնում է 255-ը, հանում մուտքային արժեքը և ստուգում՝ արդյունքը տեղավորվո՞ւմ է հատկացված բիթերում։ Այստեղ արդեն պրոցեսորի ռեգիստրներն են։ Նախապատրաստական քայլերը բաց ենք թողել։ V8-ի այլ տարբերակում հրամանները կարող են տարբերվել։');
 paragraph($('#field6 .sheet>p'),'Type specialization-ի դեպքում շարժիչը կոդ է պատրաստում որոշակի տիպի արժեքների համար։ [Guard|Guard]-ը ստուգում է ենթադրությունը։ Եթե ստուգումը ձախողվի, V8-ը կարող է վերադառնալ ավելի ընդհանուր կոդի։ Սա [Deoptimization|deoptimization] է։ Այստեղ տեսնում ես մոդել։ V8-ի իրական անցումները չենք չափում։');
 all('#study .pixelControls label').forEach(el=>{
   text(el.firstChild,'Կարմիր ');
   attr(el.querySelector('input'),'aria-label','Կարմիրի արժեքը');
 });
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
 label('#flip','Շրջել RGB-ն');label('#restore','Վերականգնել');
 all('#chapters .reading').forEach((block,i)=>{
    const c=Math.floor(i/4),name=hy.names[c];
    const [heading,a,b,note]=hy.chapters[c].scenes[i%4];
    const title=block.querySelector('h3');
    text(title.firstChild,heading);
    attr(title,'data-part',pad(c+1)+' / '+name);
    const ps=all(':scope > p',block);
    paragraph(ps[0],a);paragraph(ps[1],b);
    const small=block.querySelector('.detail small');
    text(small.firstChild,'Խորացված   /   '+name);
    text(small.nextSibling,note);
    const links=all('.detail a',block);
    text(links[0].firstChild,'V8-ի նյութերը ↗');text(links[1].firstChild,'Կոդը ↗');
 });
 all('.reading > a').forEach(el=>text(el.firstChild,'Ավելին՝ V8-ի թիմից'));
 // The editor and the filter experiment have independent image buffers.
 label('#studio h2','Playground');label('#studio .row a','Վերադառնալ դասին');
 label('#studio .workspace label','Օրինակ ');
 all('#preset option').forEach((el,i)=>text(el.firstChild,['Նեգատիվ','Սև ու սպիտակ','Ջերմային քարտեզ','Գունավոր շերտեր'][i]));
 attr($('#editor'),'aria-label','Փիքսելը մշակող JavaScript ֆունկցիա');
 label('#execute','▶ Գործարկել');label('#defaults','Սկզբից');
 paragraph($('#studio .workspace p'),'Փոխիր JavaScript կոդը և սեղմիր «Գործարկել» կամ Ctrl + Enter։ Ծրագիրը յուրաքանչյուր փիքսելի համար մեկ անգամ կանչում է քո ֆունկցիան։ Վերադարձրու երեք թիվ՝ կարմիրի, կանաչի ու կապույտի արժեքները։ Փորձիր <code>return [b, g, r];</code>՝ կարմիրի ու կապույտի տեղերը փոխելու համար։');
 label('#showPhoto','Լուսանկար');label('#showGrid','Փիքսելներ');
 attr($('#screen'),'aria-label','Մշակված պատկեր։ Սեղմիր փիքսելի վրա՝ գույնը դիտելու համար։');
 attr($('#displayMode'),'aria-label','Պատկերի տեսքը');
 text($('#position').parentNode.firstChild,'Ընտրիր փիքսելը ');
 label('#inspectLink','Ուսումնասիրել ծրագիրը ↓');
 label('#inspector small','08   /   Կոդի վերլուծություն');
 label('#inspector h3','Ի՞նչ է անում քո ֆունկցիան');
 label('#toEditor','Վերադառնալ խմբագրիչ ↑');
 attr($('#preview'),'aria-label','Նախադիտում։ Սահիչով ընտրիր փիքսելը։');
 text($('#pixel').parentNode.firstChild,'Ընտրիր փիքսելը ');
 text($('#strength').parentNode.firstChild,'Ֆիլտրի ուժգնությունը ');
 text($('#channels').parentNode.firstChild,'Ալիքներ ');
 all('#channels option').forEach((el,i)=>text(el.firstChild,['Բոլոր գույները','Միայն կարմիրը','Միայն կանաչը','Միայն կապույտը'][i]));
 all('.lab h3').forEach((el,i)=>text(el.firstChild,i?'Կարո՞ղ ես հետ բերել գույները':'Փորձիր ֆիլտրն առանձին'));
 const copy=[
  'Այստեղ աշխատում ես բնօրինակի առանձին պատճենի հետ։ Սեղմիր նկարի մի կետի վրա։ Ըստ քեզ՝ ո՞ր ալիքն ամենաշատը կփոխվի։ Տեղաշարժիր սահիչը։ 128-ին մոտ արժեքները գրեթե չեն փոխվում, իսկ սևն ու սպիտակը փոխում են իրենց տեղերը։',
  'Երկու անգամ կիրառիր նեգատիվը 100% ուժգնությամբ։ Երկրորդ անգամ կստանաս սկզբնական գույները։ Հիմա փորձիր 50% ուժգնությամբ բոլոր ալիքների վրա։ Ամեն արժեք դառնում է 127,5 և կլորացվում մինչև 128։ Պատկերը դառնում է միագույն։',
  'Երբ տարբեր գույները վերածվում են նույն թվի, ֆիլտրն այլևս չի կարող վերականգնել դրանք։ «Հետարկել» կոճակն աշխատում է, քանի որ խմբագրիչը պահել է առանձին պատճեն։ Ներքևում հաշվվում են միայն այդ պատճենների փիքսելների բայթերը։'
 ];
 all('.lab p').forEach((el,i)=>paragraph(el,copy[i]));
 label('#apply','Կիրառել');label('#undo','Հետարկել');label('#reset','Բնօրինակ');label('#clear','Մաքրել պատմությունը');
 label('footer a','Վերադառնալ սկզբին');label('footer small','Inside V8 / Անկախ ուսումնական մոդել');label('footer a:last-child','V8-ի փաստաթղթերը');
 courseLanguage.change(preferred&&!narrow.matches);
})();
