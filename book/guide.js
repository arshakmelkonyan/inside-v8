(()=>{
const field=(n,id,title,copy,art,next,label)=> {
  const panel=document.createElement('section');
  panel.id=id; panel.className='plate';
  panel.innerHTML='<div><small>Chapter '+pad(n)+' &nbsp; / &nbsp; Try it</small><h3>'+title+'</h3><p>'+copy+'</p><a href="#'+next+'">'+label+' ↓</a></div><div class="sheet">'+art+'</div>';
  chapters[n-1].querySelector('.spread').before(panel);
};
function group(id,labels,change,start=0){
 const box=document.getElementById(id);
 const list=labels.map((label,i)=>{
  const b=document.createElement('button'); b.textContent=label;
  b.onclick=()=>{const animate=list.some(x=>x.hasAttribute('aria-pressed'));list.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));change(i);
    if(animate) {
      const note=box.parentElement.querySelector('#trade,#parseNote,#who,#memoryNote,#decision,#reach');
      if(note)bookMotion.appear(note);
    }
  };
  box.append(b);return b
 });
 list[start].click();
}
field(1,'field1','A language and its engine.',
 'JavaScript lets you describe a task in text. A function is a named recipe you can call with different inputs. Here, double(6) asks for twice six.</p><p>The CPU, the physical processor, only executes machine instructions. Google built V8 to run JavaScript quickly as web pages became interactive applications. The chip above represents software. Try changing the program that hosts V8.',
 '<small>01 &nbsp; / &nbsp; Choose a host</small><div class="actions" id="host"></div><pre><b>function</b> double(n) { <b>return</b> n * 2; }\ndouble(6)</pre><div class="route" id="journey"></div><p id="who" aria-live="polite"></p><button id="pass" style="margin-top:22px">Follow the call →</button>',
 'architecture','See inside V8');
let host=0,step=0;
function journey(){
 const place=host?'Node.js':'Chrome';
 const notes=[host?'Node.js runs JavaScript outside a browser. It can read a file and hand a number to your function.':'Chrome draws the page and handles clicks. A click can ask the function to double the number in an input.',
 'V8 checks the structure of the function and prepares compact instructions called bytecode. An interpreter follows these instructions. Frequently used code may get its own machine instructions.',
 'The CPU executes machine code. It may be running the interpreter itself or instructions compiled for this function. Either way, doubling 6 gives 12.',
 host?'The function returns 12. Node.js can print it in a terminal using console.log.':'The function returns 12. Your script can put that value on the page, and Chrome draws the result.'];
 function renderStep(){
   const note=hy.journey[step];
   $('#who').textContent=localText(notes[step],Array.isArray(note)?note[host]:note);
   $('#pass').textContent=step===3?localText('Start again ↺','Կրկնել ↺'):localText('Follow the call →','Հետևիր կանչին →');
 }
 $('#journey').refreshLanguage=renderStep;
 $('#journey').replaceChildren();
 group('journey',[place+' →','V8 →','CPU →','12'],i=>{step=i;renderStep()});
}
group('host',['Chrome','Node.js'],i=>{host=i;journey()});
$('#pass').onclick=()=>$('#journey').children[(step+1)%4].click();
const parts=[
 ['Source code','Text written by a programmer, such as return n * 2 inside a function. The processor cannot execute these characters directly.'],
 ['Scanner','Groups the characters into tokens. The two characters of 12 form one number, while * is an operator.'],
 ['Parser','Checks the language rules and works out which pieces belong together. Invalid syntax can stop the program here.'],
 ['AST','The abstract syntax tree records structure. A return statement contains a multiplication with n and 2 beneath it.'],
 ['Bytecode generator','Walks the tree to make compact operations. V8 can postpone much of this work for functions you never call.'],
 ['Bytecode','An instruction list for V8. An interpreter can read it, and compilers can use it to build machine code.'],
 ['Ignition','The interpreter runs bytecode by dispatching to machine-code handlers. It can collect information about values as the program runs.'],
 ['Sparkplug','A quick baseline compiler. It translates bytecode to machine code with little analysis to avoid repeated interpreter dispatch.'],
 ['Maglev','A mid-tier compiler. It uses observations about values to build specialized machine code at moderate compilation cost.'],
 ['TurboFan','The top optimizing tier can invest more time in analysis and transformation. Its internal pipeline evolves with V8 versions.'],
 ['Machine code','Instructions for a specific CPU architecture. These may belong to the interpreter or be compiled specifically for a JavaScript function.'],
 ['CPU','Physical hardware executes those instructions. A different processor family may need different machine code for exactly the same JavaScript.'],
 ['Call stack','Tracks active calls and where to resume. A nested call usually places its workspace above the waiting caller.'],
 ['Heap','Storage for managed objects, such as the view of an image. Multiple functions can share an object through references.'],
 ['Garbage collector','Finds objects no longer reachable from live starting points and reclaims space. It operates throughout the program’s life.']
];
let selectedPart=0;
function displayPart(){
 const [name,description]=localText(parts,hy.parts)[selectedPart];
 $('#part').innerHTML='<strong>'+name+'</strong><p>'+description+'</p>';
}
field(1,'architecture','Read the engine map.',
 'Select a name to see its job. Read the first two rows in order. The three compilers are alternatives V8 can use as it learns about a function. A function can stay interpreted or skip tiers.</p><div id="part" aria-live="polite"></div><p>Memory supports every route. The rows are a simplified map, not a mandatory sequence.',
 ['Read the program','Prepare and interpret','Optional compilers · selected by V8','What the hardware runs','Memory · used throughout'].map((t,i)=>'<small>'+t+'</small><div class="route" id="path'+i+'"></div>').join(''),
 'pixel-guide','Build a pixel');
[[0,1,2,3],[4,5,6],[7,8,9],[10,11],[12,13,14]].forEach((row,i)=>{
 const dest=$('#path'+i);
 row.forEach((n,j)=>{
  if(j)dest.append(i===2||i===4?' · ':' → ');
  const b=document.createElement('button');b.textContent=parts[n][0];
  b.onclick=()=>{document.querySelectorAll('#architecture .route button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));bookMotion.appear($('#part'));selectedPart=n;displayPart()};
  dest.append(b)
 })
});
$('#path0 button').click();
field(1,'pixel-guide','A picture in four numbers.',
 'A pixel is one dot in a picture. Its red, green and blue channels set the color. RGBA adds a fourth channel, alpha, for opacity. Each channel uses one byte, a value from 0 to 255.</p><p>Slide alpha toward zero to see through the pixel. Invert RGB subtracts each color from 255 and leaves alpha alone.',
 '<div id="swatch"><div></div></div><div id="sliders"></div><output id="rgba"></output><button id="flip">Invert RGB</button> <button id="restore">Reset</button>',
 'scene1-1','Try a photograph');
const base=[24,126,210,255];
$('#sliders').innerHTML=base.map((v,i)=>'<label class="channel">'+['Red','Green','Blue','Alpha'][i]+'<input type="range" min="0" max="255" value="'+v+'"><b></b></label>').join('');
const inputs=[...document.querySelectorAll('.channel input')];
let shown=base.slice();
function paint(duration=0){
 const from=shown.slice(),to=inputs.map(s=>Number(s.value));
 bookMotion.tween($('#swatch'),duration,t=>{
   const a=shown=to.map((v,i)=>Math.round(from[i]+(v-from[i])*bookMotion.smooth(t)));
   inputs.forEach((s,i)=>s.nextElementSibling.textContent=a[i]);
   $('#swatch div').style.background='rgba('+a.slice(0,3).join(',')+','+a[3]/255+')';
   $('#rgba').textContent='RGBA ['+a.join(', ')+']   ·   '+localText('Red in binary ','Կարմիրը երկուականով՝ ')+a[0].toString(2).padStart(8,'0');
 });
}
courseLanguage.onChange(()=>{$('#journey').refreshLanguage();displayPart();paint()});
$('#sliders').oninput=()=>paint();
$('#flip').onclick=()=>{inputs.slice(0,3).forEach(s=>s.value=255-s.value);paint(260)};
$('#restore').onclick=()=>{inputs.forEach((s,i)=>s.value=base[i]);paint(260)};paint();
// Keep the current step and the live buffers when the language changes.
const activeNotes=new Map();
function note(id,choices,i){
 const refresh=()=>document.getElementById(id).textContent=localText(choices,hy.examples[id])[i];
 activeNotes.set(id,refresh);
 refresh();
}
courseLanguage.onChange(()=>activeNotes.forEach(refresh=>refresh()));
const lesson=(n,title,copy,art)=>field(n,'field'+n,title,copy,art,'scene'+n+'-1','Continue the story');
lesson(2,'How much work up front?',
 'An interpreter can start quickly but may decode the same operation many times. Compiling everything first can delay the first click. Pick a year to see how V8 split the work.',
 '<small>Selected milestones · JavaScript execution</small><div class="actions" id="years"></div><div id="era"></div><p id="trade"></p>');
group('years',['2008','2017','2021','2023'],i=>{
 activity.era(i);
 note('trade',['Generate instructions for the processor directly. This avoids interpreting the same operations repeatedly.','Start with compact instructions. Save more expensive analysis for code that benefits from it.','Sparkplug adds a quick route to machine code when full optimization would cost too much.','Maglev bridges the gap with some optimization at a lower compilation cost. Branches show available choices.'],i)
});
lesson(3,'From words to a tree.',
 'Syntax describes how code is written. Grammar tells the parser which pieces fit together. In this example, return is a keyword, value is a name, and the minus sign tells V8 to subtract.',
 '<small>Inside function invert(value)</small><div class="actions" id="parseSteps"></div><div id="parseView"></div><p id="parseNote"></p>');
group('parseSteps',['Source','Tokens','Tree','Binding'],i=>{
 activity.parse(i);
 note('parseNote',['The source is a sequence of characters. Which part belongs to return?','A token is one meaningful piece. The scanner finds five here.','Read the abstract syntax tree (AST) from the bottom up. Subtract value from 255, then return the result.','The parameter is closer in the written nesting than the outer value. It binds to 24 for this call, so the outer 7 is ignored.'],i)
});
lesson(4,'Run five instructions.',
 'Source code is for the programmer. Bytecode is a compact recipe for an interpreter, a program that performs instructions one at a time. Machine code is what the physical CPU executes.</p><p>Step through invert(24). The saved slot r0 and the working slot called the accumulator belong to the interpreter’s model of a call.',
 '<small>Recorded instructions · simulated state</small><pre id="machine"></pre><div id="slots" class="bytes"></div><div class="actions"><button id="rewind">Reset</button><button id="advance">Execute next →</button></div><p id="effect" aria-live="polite"></p><div class="detail"><small>Node 24.24.0 · V8 13.6.233.17-node.66 · x64</small>Captured with --print-bytecode. A separate forced TurboFan compilation with --print-opt-code produced this excerpt.<pre>bfff000000  movl rdi,0xff\n2bf9        subl rdi,rcx\n0f8051000000 jo   +0x51</pre>Load 255, subtract the input, then branch on signed overflow. These are hardware registers. Setup and result tagging are omitted. Different builds may emit different instructions.</div>');
const ops=['00   LdaSmi.Wide [255]','04   Star0','05   Ldar a0','07   Sub r0, [0]','10   Return'];
let pc=0;
function instruction(){
 const machine=$('#machine');
 if(!machine.children.length)machine.innerHTML=ops.map(t=>'<span>'+t+'</span>').join('');
 Array.from(machine.children).forEach((el,i)=>el.classList.toggle('hotline',i===pc));
 activity.bytes($('#slots'),['Input a0','Saved r0','Accumulator'],[24,pc>=2?255:'—',['—',255,255,24,231,231][pc]],i=>pc>0&&(pc===2?i===1:i===2));
 if(pc)bookMotion.appear($('#effect'));
 note('effect',['The highlighted line runs next. The numbers on the left are byte offsets.','Load 255 into the accumulator.','Save a copy of 255 in r0.','Read the argument 24 into the accumulator.','Subtract 24 from 255. The result is ready, but the image is still unchanged.','Return 231 to the caller. These slots show the final snapshot before the frame disappears.'],pc);
 instructionButton();
}
courseLanguage.onChange(instructionButton);
function instructionButton(){
 $('#advance').textContent=pc===5?localText('Replay ↺','Կրկնել ↺'):localText('Execute next →','Հաջորդ հրամանը →');
}
$('#rewind').onclick=()=>{pc=0;instruction()};$('#advance').onclick=()=>{pc=(pc+1)%6;instruction()};instruction();
lesson(5,'One buffer, two views.',
 'Memory is a set of numbered storage locations. An address identifies a location. A pointer holds an address. JavaScript gives you references, ways to reach objects without managing raw addresses.</p><p>The stack tracks unfinished calls. The heap holds objects that can outlive a call. An ArrayBuffer supplies bytes. A typed array gives those bytes a type and a range you can read or change.',
 '<small>Live JavaScript · byte offsets 0–7</small><div class="bytes" id="storage"></div><output id="memory"></output><div class="actions" id="memActs"></div><p id="memoryNote"></p>');
let data,view,copy;
courseLanguage.onChange(memoryValues);
function memoryValues(){
 $('#memory').textContent=localText('Shared preview   ','Ընդհանուր տեսք   ')+(view?'['+view.join(', ')+']':'—')+localText('\nSeparate copy    ','\nԱռանձին պատճեն   ')+(copy?'['+copy.join(', ')+']':'—');
}
group('memActs',['Allocate','Share','Copy','Edit red','Release view'],i=>{
 if(i===0){data=new Uint8ClampedArray([...base,110,90,80,255]);view=copy=null}
 if(i===1)view=data.subarray(0,4);
 if(i===2)copy=data.slice(0,4);
 if(i===3)data[0]=255-data[0];
 if(i===4)view=null;
 activity.bytes($('#storage'),Array.from(data,(_,i)=>'+'+i),data,j=>view&&j<4);
 bookMotion.appear($('#memory'));
 memoryValues();
 note('memoryNote',['Eight bytes hold two pixels. Choose Share, then Copy, then Edit red.','subarray creates a view over the first four bytes. Its buffer still has eight bytes.','slice copies four bytes into new storage.','Watch the first byte. A shared preview follows the edit. A separate copy keeps its old value.','Only the preview reference was dropped. The main array still needs all eight bytes.'],i)
});
lesson(6,'When is a shortcut worth it?',
 'Optimization means doing the same job with less work. A just-in-time (JIT) compiler produces machine code while the program runs. It can use feedback, a record of the values seen so far. A function that runs frequently is called hot.',
 '<small>Hypothetical number guard · real JS subtraction</small><pre>function invert(value) {\n  return 255 - value;\n}</pre><div id="guard" class="actions"></div><div id="guardPath"></div><output id="decision"></output><p>Type specialization means preparing a path for a particular kind of value. A guard checks the assumption. A failed check may lead to deoptimization, a return to less specialized code. This demo measures no V8 tier changes.</p>');
let guardIndex=0;
function guardResult(){
 const i=guardIndex,x=[24,'24','red'][i];
 const result=i?localText('guard fails → convert to number','Guard-ը մերժում է արժեքը → փոխարկում ենք թվի'):localText('guard passes','Guard-ն ընդունում է արժեքը');
 $('#decision').textContent=localText('Type: ','Տիպը՝ ')+typeof x+' → '+result+'\n255 − '+JSON.stringify(x)+' = '+(255-x)+(i===2?localText(' (not a number)',' (թիվ չէ)'):'');
}
courseLanguage.onChange(guardResult);
group('guard',['24','"24"','"red"'],i=>{activity.guard(i);guardIndex=i;guardResult()});
lesson(7,'Can a circle keep itself alive?',
 'If every discarded picture stayed in memory, the editor would eventually run out of room. Garbage collection recovers space. A root is a starting point such as a live global. A path of references from a root makes an object reachable.',
 '<small>Reachability model · two linked objects</small><div id="cycle">Root <i>→</i> <span>A</span> ⇄ <span>B</span></div><div class="actions" id="cycleActs"></div><p id="reach"></p>');
group('cycleActs',['Keep in history','Remove root link','Collect unreachable'],i=>{
 activity.cycle(i);
 note('reach',['Marking follows the root to A and then B. If history keeps these objects forever by mistake, that is a memory leak.','The circle still exists, but no root reaches it. Both objects are eligible for collection. The timing is up to V8.','In this simulated collection the unreachable cycle is gone. The process may reuse the space without returning it to the operating system.'],i)
});
})();
