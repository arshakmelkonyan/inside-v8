const all=(selector,scope=document)=>[...scope.querySelectorAll(selector)];
const pad=n=>String(n).padStart(2,'0');
const root=document.documentElement;
const prefs={
 get(name){try{return localStorage.getItem('insideV8.mobile.'+name)}catch{return null}},
 set(name,value){try{localStorage.setItem('insideV8.mobile.'+name,value)}catch{}}
};
const languageEvents=[];
const courseLanguage={
 get armenian(){return root.lang==='hy'},
 onChange:fn=>languageEvents.push(fn),
 change(arm){
   root.lang=arm?'hy':'en';
   prefs.set('lang',root.lang);
   languageEvents.forEach(fn=>fn(arm));
 }
};
const localText=(en,arm)=>courseLanguage.armenian?arm:en;
const chapterName=i=>localText(story[i][0],hy.names[i]);
const chapterGoal=i=>localText(goals[i],hy.chapters[i].goal||hy.goal);
const chapters=story.map((_,i)=>{
 const el=document.createElement('article');
 el.hidden=true;el.id='chapter'+(i+1);
 $('#chapters').append(el);
 return el;
});
const vectors={
 arrow:'M4 12h16m-7-7 7 7-7 7',left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',
 close:'m6 6 12 12M18 6 6 18',down:'M12 3v17m-7-7 7 7 7-7',up:'M12 21V4m-7 7 7-7 7 7',
 replay:'M4 4v6h6M4 10a8 8 0 1 1 .8 6',zoom:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 moon:'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z',
 menu:'M4 6h16M4 12h16M4 18h10',book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 layers:'m12 3 10 5-10 5L2 8ZM3 12l9 4.5 9-4.5M3 16l9 4.5 9-4.5',check:'m4 12 5 5L20 6',
 home:'M3 11l9-8 9 8M5 10v10h14V10'
};
const icon=name=>'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="'+vectors[name]+'"/></svg>';
function iconButton(btn,name,label){
 btn.setAttribute('aria-label',label);btn.innerHTML=icon(name);
}
const wordsByKey=new Map(Object.keys(definitions).map(t=>[t.toLowerCase(),t]));
const glossaryRegex=new RegExp('\\b('+[...wordsByKey.keys()].sort((a,b)=>b.length-a.length).map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\b','ig');
function annotate(str,arm=false){
 function term(key,label){
  if(!definitions[key])return label;
  const b=document.createElement('button');
  b.className='term';b.dataset.word=key;b.textContent=label;
  if(/^[A-Za-z ]+$/.test(label))b.lang='en';
  return b.outerHTML;
 }
 if(arm)return str.replace(/\[([^|]+)\|([^\]]+)\]/g,(_,key,label)=>term(key,label));
 const seen=new Set();
 return str.replace(glossaryRegex,label=>{
  const key=wordsByKey.get(label.toLowerCase());
  if(seen.has(key)||seen.size>=3)return label;
  seen.add(key);return term(key,label);
 });
}
function paragraph(el,en,arm){
 const left=annotate(en),right=annotate(arm,true);
 courseLanguage.onChange(()=>{el.innerHTML=localText(left,right)});
}
