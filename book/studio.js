// Keep the editor accessible as a standalone screen with browser back/forward.
function routeStudio(covered=false){
  const active=location.hash==='#chapter8';
  const wasActive=document.body.classList.contains('coding');
  document.body.classList.toggle('coding',active);
  if(active)$('#rail').classList.add('readingNow');
  if(active){
    window.scrollTo({top:0,behavior:'instant'});
    $('#location').textContent='08 / Playground';
    document.querySelectorAll('#rail a').forEach((a,i)=>i===7?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  }else if(wasActive){
    const target=document.getElementById(location.hash.slice(1))||$('#cover');
    target.scrollIntoView({behavior:'instant'});
    schedule();
  }
  // The playground is a separate screen, so it has no scroll distance to animate.
  if(active!==wasActive && !frozen && covered!==true){
    const screen=active?$('#studio'):document.getElementById(location.hash.slice(1))||$('#cover');
    const start=screen.querySelector('.frame,.workspace,h1,.sheet')||screen;
    start.animate([{opacity:.28,transform:'translateY('+(active?28:-28)+'px)'},{opacity:1,transform:'none'}],
      {duration:370,easing:'cubic-bezier(.18,.68,.23,1)'});
  }
}
addEventListener('hashchange',routeStudio);
routeStudio();

const presets=[
  'return [255 - r, 255 - g, 255 - b];',
  'const light = r * .299 + g * .587 + b * .114;\n  return [light, light, light];',
  'const heat = (r + g + b) / 3;\n  return [heat * 2, heat / 2, 255 - heat];',
  'if (y % 24 < 12) return [b, r, g];\n  return [255 - b, g, r];'
];
const screenContext=$('#screen').getContext('2d');
let processed=null, before=true, step=0, running=null;
let pixelGrid;
function switchPhoto(grid){
  $('#screen').hidden=grid;
  $('#pixelStage').hidden=!grid;
  $('#showPhoto').setAttribute('aria-pressed',String(!grid));
  $('#showGrid').setAttribute('aria-pressed',String(grid));
  drawPixel();
  bookMotion.appear(grid?$('#pixelStage'):$('#screen'));
}
$('#showPhoto').onclick=()=>switchPhoto(false);
$('#showGrid').onclick=()=>switchPhoto(true);
function drawPixel(){
  const i=Number($('#position').value),x=i%640,y=Math.floor(i/640);
  const rgb=image=>Array.from(image.data.slice(i*4,i*4+3)).join(', ');
  const displayed=before?original:processed;
  if(!$('#pixelStage').hidden){
    const svg=$('#pixelStage svg');
    pixelGrid??=buildPixelStudy(svg,null,'studio');
    pixelGrid(x,y,displayed);
    translatePicture(svg);
    svg.setAttribute('aria-label',localText('Pixel at ','Փիքսելը՝ ')+x+', '+y+localText('. Original RGB ','։ Սկզբնական RGB՝ ')+rgb(original)+localText('. Displayed RGB ','։ Ցուցադրված RGB՝ ')+rgb(displayed));
  }
  screenContext.putImageData(displayed,0,0);
  screenContext.strokeStyle='#101124';screenContext.lineWidth=4;screenContext.strokeRect(x-5,y-5,11,11);
  screenContext.strokeStyle='white';screenContext.lineWidth=2;screenContext.strokeRect(x-5,y-5,11,11);
  $('#stageLabel').textContent=before?localText('Original image','Բնօրինակ'):localText('Your result','Քո արդյունքը');
  $('#compare').disabled=!processed;
  $('#compare').textContent=before?localText('Show result','Ցույց տալ արդյունքը'):localText('Show original','Ցույց տալ բնօրինակը');
  const notes=[localText('Pixel (','Փիքսել (')+x+', '+y+')   ·   RGB ['+rgb(original)+']'+(processed?' → ['+rgb(processed)+']':''),
    localText('1 / 3   Read input bytes at offset ','1 / 3   Կարդալ բայթերը՝ սկսած դիրքից ')+i*4+'   ·   ['+rgb(original)+']',
    localText('2 / 3   Call pixel(','2 / 3   Կանչել pixel(')+rgb(original)+', '+x+', '+y+')',
    processed?localText('3 / 3   Write RGB [','3 / 3   Գրել RGB [')+rgb(processed)+localText(']   ·   Alpha stays 255',']   ·   Alpha-ն մնում է 255'):''];
  $('#readout').textContent=notes[step];
  $('#stepPixel').textContent=localText(['Step through pixel','Call function','Write result','End trace'],['Քայլ առ քայլ','Կանչել ֆունկցիան','Գրել արդյունքը','Ավարտել'])[step];
}
let lastReport='';
function showReport(){
  const message=hy.messages[lastReport]??lastReport
    .replace('Define a function named pixel.','Սահմանիր pixel անունով ֆունկցիա։')
    .replace('Return three finite numbers, e.g. [r, g, b].','Վերադարձրու երեք վերջավոր թիվ, օրինակ՝ [r, g, b]։')
    .replace('Worker unavailable. Open this HTML in Chrome.','Worker-ը հասանելի չէ։ Բացիր այս ֆայլը Chrome-ով։')
    .replace(' · pixel ',' · փիքսել ');
  $('#log').textContent=localText(lastReport,message);
}
courseLanguage.onChange(()=>{showReport();drawPixel()});
function report(message,error=false){
  lastReport=message;
  showReport();
  $('#log').classList.toggle('error',error);
}
function stopRun(){
  if(running){running.terminate();running=null}
  $('#execute').disabled=false;
}
function invalidate(){
  stopRun();processed=null;before=true;step=0;
  drawPixel();report('Ready · Run code to transform 256,000 pixels.');
}
function loadExample(){
  $('#editor').value='function pixel(r, g, b, x, y) {\n  '+presets[$('#preset').selectedIndex]+'\n}';
  invalidate();
}
// A disposable worker allows a runaway loop to be stopped without locking the page.
function calculate(event){
  const {pixels,program}=event.data;
  let i=0;
  try{
    const pixel=new Function('"use strict";\n'+program+'\nreturn pixel;')();
    if(typeof pixel!=='function')throw Error('Define a function named pixel.');
    for(;i<pixels.length;i+=4){
      const value=pixel(pixels[i],pixels[i+1],pixels[i+2],i/4%640,Math.floor(i/2560));
      if(!Array.isArray(value)||value.length!==3||!value.every(Number.isFinite)){
        throw Error('Return three finite numbers, e.g. [r, g, b].');
      }
      pixels[i]=value[0];pixels[i+1]=value[1];pixels[i+2]=value[2];
    }
    postMessage({pixels},[pixels.buffer]);
  }catch(error){postMessage({error:String(error)+' · pixel '+i/4})}
}
function execute(trace=false){
  invalidate();
  report('Running…');
  const url=URL.createObjectURL(new Blob(['onmessage = '+calculate.toString()],{type:'text/javascript'}));
  try{running=new Worker(url)}catch(err){report('Worker unavailable. Open this HTML in Chrome. '+err,true);return}
  finally{URL.revokeObjectURL(url)}
  const worker=running;
  $('#execute').disabled=true;
  function finish(error,pixels){
    if(worker!==running)return;
    stopRun();
    if(error){report(error,true);return}
    processed=new ImageData(pixels,640,400);
    before=trace;step=trace?1:0;
    report('Ran pixel() 256,000 times. Choose Pixel press to study the surrounding colors.');
    drawPixel();
    if(narrow.matches && document.body.classList.contains('coding')){
      const actions=$('#studio .tools');
      const bottom=($('#screen').hidden?$('#pixelStage'):$('#screen')).getBoundingClientRect().bottom;
      if(bottom>innerHeight-54 && actions.getBoundingClientRect().bottom>0){
        actions.scrollIntoView({block:'start',behavior:frozen?'instant':'smooth'});
      }
    }
  }
  worker.onmessage=e=>finish(e.data.error,e.data.pixels);
  worker.onerror=e=>finish(e.message||'Could not run the pixel function.');
  setTimeout(()=>finish('Stopped after 3 seconds. Check for an endless loop.'),3000);
  worker.postMessage({pixels:original.data,program:$('#editor').value});
}
$('#editor').oninput=invalidate;
$('#editor').onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();execute()}};
$('#execute').onclick=()=>execute();
$('#preset').onchange=()=>{loadExample();execute()};
$('#defaults').onclick=loadExample;
$('#compare').onclick=()=>{step=0;before=!before;drawPixel();bookMotion.appear($('#readout'))};
$('#position').oninput=()=>{step=0;drawPixel()};
$('#screen').onclick=e=>{
  const rect=e.currentTarget.getBoundingClientRect();
  $('#position').value=Math.floor((e.clientY-rect.top)*400/rect.height)*640+Math.floor((e.clientX-rect.left)*640/rect.width);
  step=0;drawPixel();
};
$('#stepPixel').onclick=()=>{
  if(!processed){execute(true);return}
  step=(step+1)%4;before=step===1||step===2;drawPixel();bookMotion.appear($('#readout'));
};
loadExample();
