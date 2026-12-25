// Register bilingual labels without destroying live experiment controls.
(()=>{
 const on=courseLanguage.onChange;
 const translateParagraph=(el,translation)=>paragraph(el,el.textContent,translation);
 function text(node,value){
   const en=node.nodeValue;
   on(()=>{node.nodeValue=localText(en,value)});
 }
 function label(selector,value){text($(selector).firstChild,value)}
 hy.chapters.forEach(({panel,sheet},i)=>{
   const number=pad(i+1);
   if(!panel)return;
   const plate=$('#field'+(i+1));
   text(plate.querySelector('small').firstChild,'Գլուխ '+number+'   /   Փորձիր');
   text(plate.querySelector('h3').firstChild,panel[0]);
   all(':scope > div:first-child > p',plate).forEach((el,n)=>translateParagraph(el,panel[n+1]));
   text(plate.querySelector('.sheet small').firstChild,sheet);
 });
 label('#rewind','Սկզբից');
 all('#slots i').forEach((el,i)=>text(el.firstChild,['Մուտք a0','Պահված r0','Accumulator'][i]));
 all('#memActs button').forEach((b,i)=>text(b.firstChild,['Սկզբից','Կիսել','Պատճենել','Փոխել կարմիրը','Հեռացնել տեսքը'][i]));
 all('#cycleActs button').forEach((b,i)=>text(b.firstChild,['Պահել պատմության մեջ','Կտրել կապը','Ազատել հիշողությունը'][i]));
 text($('#field4 .sheet .detail small').nextSibling,'Հրամանները գրանցվել են --print-bytecode դրոշակով։ Ստորև TurboFan-ի ստեղծած կոդից մի հատված է՝ ստացված առանձին գործարկմամբ՝ --print-opt-code դրոշակով։');
 text($('#field4 .sheet .detail pre').nextSibling,'Պրոցեսորը բեռնում է 255-ը, հանում մուտքային արժեքը և ստուգում՝ արդյունքը տեղավորվո՞ւմ է հատկացված բիթերում։ Այստեղ արդեն պրոցեսորի ռեգիստրներն են։ Նախապատրաստական քայլերը բաց ենք թողել։ V8-ի այլ տարբերակում հրամանները կարող են տարբերվել։');
 translateParagraph($('#field6 .sheet>p'),'Type specialization-ի դեպքում շարժիչը կոդ է պատրաստում որոշակի տիպի արժեքների համար։ [Guard|Guard]-ը ստուգում է ենթադրությունը։ Եթե ստուգումը ձախողվի, V8-ը կարող է վերադառնալ ավելի ընդհանուր կոդի։ Սա [Deoptimization|deoptimization] է։ Այստեղ տեսնում ես մոդել։ V8-ի իրական անցումները չենք չափում։');
 all('#chapter1 .plate').forEach((plate,i)=>{
    const [title,a,b,link]=hy.panels[i];
    text(plate.querySelector('small').firstChild,'Գլուխ 01   /   Փորձիր');
    text(plate.querySelector('h3').firstChild,title);
    const ps=all(':scope > div:first-child > p',plate);
    translateParagraph(ps[0],a);translateParagraph(ps[1],b);
 });
 label('#field1 .sheet small','01   /   Ընտրիր միջավայրը');
 all('#architecture .sheet small').forEach((s,i)=>text(s.firstChild,
  ['Ինչպես է V8-ը կարդում կոդը','Բայթկոդի ստեղծում և կատարում','V8-ն ընտրում է կոմպիլյատորը','Ինչ է կատարում պրոցեսորը','Հիշողության կառավարում'][i]));
 all('#architecture .route button').forEach(b=>{b.lang='en'});
 all('#sliders label').forEach((el,i)=>text(el.firstChild,['Կարմիր','Կանաչ','Կապույտ','Alpha'][i]));
 label('#flip','Շրջել RGB-ն');label('#restore','Վերականգնել');
 all('.plate .continue').forEach(el=>el.remove());
 $('#architecture .sheet').prepend($('#part'));
 all('.diagramLab').forEach(lab=>{
   const sheet=lab.closest('.sheet'),wrap=document.createElement('div');
   wrap.className='pan';lab.replaceWith(wrap);wrap.append(lab);
   const open=document.createElement('button');
   open.className='expand';open.onclick=()=>zoomFigure(sheet,sheet.closest('.plate').querySelector('h3').textContent);
   sheet.append(open);
   on(()=>open.innerHTML=icon('zoom')+localText('Expand diagram','Մեծացնել գծապատկերը'));
 });
})();

// Start motion only when the corresponding figure actually enters the viewport.
const watchFigure=new IntersectionObserver(entries=>{
 for(const item of entries){
   const art=item.target;
   if(item.isIntersecting&&!art.played){
     art.played=true;art.play();
   }else if(!item.isIntersecting&&art.played)art.finish();
 }
},{rootMargin:'0px 0px -7% 0px'});
function comparePhoto(art,changed){
 const canvas=art.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
 const control=document.createElement('input');
 control.type='range';control.min=0;control.max=100;control.value=43;
 control.className='wipe';art.append(control);
 const handle=document.createElement('div');handle.className='handle';
 handle.innerHTML='<span>'+icon('left')+icon('right')+'</span>';
 art.append(handle);
 let position=43;
 function draw(n){
  position=n;
  ctx.putImageData(original,0,0);
  if(n>0)ctx.putImageData(negative,0,0,0,0,Math.round(640*n/100),400);
  handle.style.left=n+'%';handle.hidden=n<=0||n>=100;control.value=n;
 }
 function slide(next){
  const from=position;
  bookMotion.tween(canvas,350,t=>draw(from+(next-from)*bookMotion.smooth(t)));
  changed(next===100);
 }
 control.oninput=()=>{bookMotion.cancel(canvas);draw(+control.value);changed(position===100)};
 // The transparent range provides keyboard access. Pointer taps flip the photo,
 // while horizontal drags track the dividing line and vertical swipes scroll.
 let drag;
 canvas.onpointerdown=e=>{
  if(!e.isPrimary)return;
  const box=canvas.getBoundingClientRect();
  drag={x:e.clientX,y:e.clientY,left:box.left,width:box.width,moved:false};
  canvas.setPointerCapture(e.pointerId);e.preventDefault();
 };
 canvas.onpointermove=e=>{
  if(!drag||!e.isPrimary)return;
  const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y);
  if(!drag.moved&&dy>6&&dy>dx){drag=null;return}
  if(dx>6&&dx>dy)drag.moved=true;
  if(drag.moved){
   bookMotion.cancel(canvas);draw(clamp((e.clientX-drag.left)/drag.width)*100);changed(position>=100);
  }
 };
 canvas.onpointerup=e=>{
  if(!drag||!e.isPrimary)return;
  if(!drag.moved&&Math.abs(e.clientY-drag.y)<8)slide(position>=99?0:100);
  drag=null;
 };
 canvas.onpointercancel=()=>drag=null;
 
 draw(43);
 courseLanguage.onChange(()=>control.setAttribute('aria-label',localText('Negative coverage','Նեգատիվի ծածկույթը')));
 return slide;
}
function makeFigure(c,k,heading){
 const key=c+'-'+k,isPhoto=key==='0-0',isCode=key==='0-2',isPixel=c===2&&k>=2;
 const frame=document.createElement('figure');
 frame.innerHTML=`<div class="pan"><div class="art"></div></div>
   <figcaption></figcaption><div class="controls"></div>`;
 const art=frame.querySelector('.art'),bar=frame.querySelector('.controls'),caption=frame.querySelector('figcaption');
 const action=document.createElement('button'),expand=document.createElement('button'),again=document.createElement('button');
 let toggle=false,pixel,slide,loaded=false;
 function labels(){
   if(switches[key])action.textContent=localText(switches,hy.actions)[key][Number(toggle)];
   caption.textContent=toggle&&alternate[key]?localText(alternate,hy.alternates)[key]:localText(captions[c][k],c?hy.chapters[c].scenes[k][4]:hy.captions[k]);
 }
 function refresh(){
   labels();
   iconButton(again,'replay',localText('Replay diagram','Կրկնել անիմացիան'));
   expand.innerHTML=icon('zoom')+localText('Expand','Մեծացնել');
   if(!loaded)return;
   if(pixel){
     frame.querySelector('.pixelControls label').firstChild.nodeValue=localText('Red input ','Կարմիր ');
     pixel.refreshLanguage();translatePicture(art.firstElementChild);
   }else translatePicture(art.firstElementChild);
 }
 function toggleAction(){
   if(isPhoto){slide(toggle?0:100);return}
   toggle=!toggle;
   if(pixel)pixel.setBreak(toggle);
   else{
     art.finish();
     bookMotion.replace(art,illustration(c,k,toggle));
     translatePicture(art.firstElementChild);art.play();
   }
   labels();bookMotion.appear(caption);
 }
 if(switches[key]){action.onclick=toggleAction;action.className='toggle';bar.append(action)}
 if(!isCode&&!isPhoto){
   again.className='replay';again.onclick=()=>{art.finish();art.play(true)};bar.append(again);
 }
 expand.className='expand';
 expand.onclick=()=>zoomFigure(frame,heading.textContent);
 if(!isPhoto)bar.append(expand);
 if(isCode)art.classList.add('snippet');
 if(isPhoto)art.classList.add('comparison');
 art.finish=()=>{bookMotion.finishWithin(art);pixel?.finish()};
 art.play=(repeat=false)=>{
   if(isPhoto||isCode)return;
   if(pixel){if(repeat)pixel.replay();else bookMotion.appear(art);return}
   const svg=art.firstElementChild,scan=key==='0-3';
   const draw=sceneMotion(art,c,k,-1,repeat);
   bookMotion.trace(svg,repeat);
   bookMotion.tween(svg,scan?4800:c===0?1500:850,t=>draw(scan?t:bookMotion.smooth(t)));
 };
 frame.load=()=>{
   if(loaded)return;
   loaded=true;
   if(c===0)preparePhoto();
   art.innerHTML=illustration(c,k,false);
   if(isPhoto)slide=comparePhoto(art,on=>{toggle=on;labels()});
   if(c===1)selectYear(art.firstElementChild,k);
   if(isPixel){
    art.parentElement.insertAdjacentHTML('afterend',`<div class="pixelControls"><div class="codeStrip"><code class="statement"><span>return<i>;</i></span><b>255 - value;</b></code><span class="outcome"></span></div><label>Red input <input type="range" min="0" max="255" value="24"><output>24</output></label></div>`);
    pixel=buildPixelStudy(art.firstElementChild,frame.querySelector('.pixelControls'),k===3,24);
   }
   refresh();
   if(isPhoto)art.querySelector('.wipe').setAttribute('aria-label',localText('Negative coverage','Նեգատիվի ծածկույթը'));
   if(!isCode&&!isPhoto)watchFigure.observe(art);
 };
 courseLanguage.onChange(refresh);
 return frame;
}
function reading(c,k){
 const [title,a,b]=story[c][3][k],translated=hy.chapters[c].scenes[k];
 const section=document.createElement('section');
 section.className='reading';section.id='scene'+(c+1)+'-'+(k+1);
 section.innerHTML='<h3></h3><div class="explain"><p></p><p></p></div><aside class="detail"><small></small><p></p><a target="_blank" rel="noopener noreferrer"></a></aside>';
 const heading=section.querySelector('h3');
 heading.after(makeFigure(c,k,heading));
 const ps=all('.explain p',section);
 paragraph(ps[0],a,translated[1]);paragraph(ps[1],b,translated[2]);
 const aside=section.querySelector('aside'),link=aside.querySelector('a');
 link.href=posts[c];
 courseLanguage.onChange(()=>{
   heading.textContent=localText(title,translated[0]);
   aside.querySelector('small').textContent=localText('Deep dive','Խորացված');
   aside.querySelector('p').textContent=localText(notes[c][k],translated[3]);
   link.textContent=localText('Read more on V8.dev ↗','Ավելին V8.dev-ում ↗');
 });
 return section;
}
chapters.forEach((article,c)=>{
 const entry=document.createElement('div');entry.className='opener';
 entry.innerHTML='<div class="eyeline"></div><h2 tabindex="-1"></h2><p></p>';
 const scenes=story[c][3].map((_,k)=>reading(c,k));
 const panel=$('#field'+(c+1));
 if(c===0)article.append(entry,scenes[0],$('#pixel-guide'),scenes[1],panel,$('#architecture'),scenes[2],scenes[3]);
 else article.append(entry,scenes[0],scenes[1],panel,scenes[2],scenes[3]);
 const end=document.createElement('footer');article.append(end);
 end.innerHTML='<div class="eyeline"></div><a class="primary"></a>';
 end.querySelector('a').href=c===6?'#home':'#chapter'+(c+2);
 courseLanguage.onChange(()=>{
   entry.querySelector('.eyeline').textContent=localText('Chapter ','Գլուխ ')+pad(c+1)+'   /   '+chapterName(c);
   entry.querySelector('h2').textContent=localText(story[c][1],hy.chapters[c].title.join(' '));
   entry.querySelector('p').textContent=chapterGoal(c);
   end.querySelector('.eyeline').textContent=c<6?localText('Next chapter','Հաջորդ գլուխ')+'   /   '+pad(c+2):localText('End of the guide','Ուղեցույցի ավարտը');
   end.querySelector('a').innerHTML=c<6?chapterName(c+1)+icon('arrow'):localText('Back to the cover','Վերադառնալ շապիկին')+icon('home');
 });
});
