(()=>{
const definitions={
'Source code':'The human-readable instructions that a programmer writes in a language such as JavaScript.',
'Host':'The program that provides the engine with work and services. Chrome provides a screen and input events. Node.js provides access to files and other system services.',
'Parameter':'A name in a function declaration. In double(n), n is the parameter. When you call double(6), the supplied 6 is the argument.',
'Argument':'A value supplied when calling a function. The argument in invert(24) is the number 24.',
'Operator':'A symbol or word that performs an action on values. A minus sign between two numbers asks for subtraction.',
'Identifier':'A name that refers to something in the program, such as a function or a parameter.',
'Keyword':'A word with a special job in the language. For example, return sends a result to the caller.',
'Grammar':'The rules for arranging words and symbols into a valid program.',
'Syntax':'The written structure of a program, including its words, punctuation and order.',
'Opcode':'The part of an instruction that specifies the operation to perform.',
'Operand':'A piece of data used by an operation. In 255 minus 24, both numbers are operands.',
'RGBA':'Red, green, blue and alpha. The first three describe color. Alpha describes how opaque the pixel is.',
'Alpha':'The opacity of a pixel. In this example 0 is fully transparent and 255 is fully opaque.',
'Canvas':'A drawing surface that a browser gives JavaScript. Its pixel data can be read, edited and put back.',
'Event':'A notification that something happened, such as a mouse click. A program can register a function to handle it.',
'API':'An application programming interface is a set of operations one program exposes to another. The Canvas API lets a script draw on a web page.',
'Loop':'A part of a program that repeats. The filter loop moves four bytes at a time to reach the next pixel.',
'Property':'A named value on an object, such as the width of an image.',
'Closure':'A function together with access to bindings in the surrounding code where it was created.',
'Memory leak':'Memory stays occupied because the program accidentally keeps a path to something it no longer needs.',
'Generation':'A group of heap objects organized by age. Separating younger objects lets V8 focus frequent collections on recent allocations.',
'JavaScript':'A programming language used to describe actions, decisions and calculations. Browsers and other programs can run it.',
'V8':'Google’s open-source engine for JavaScript and WebAssembly. Chrome and Node.js embed it.',
'CPU':'Central processing unit. The hardware that executes instructions for a particular processor architecture.',
'Runtime':'The environment in which code runs, or the time when it runs. Node.js is a runtime that includes V8 and services such as file access.',
'Function':'A reusable block of code. Calling it supplies inputs and starts its work.',
'Compiler':'Software that translates a program from one representation into another, for example from bytecode to machine code.',
'Machine code':'Instructions encoded for a physical processor, such as x64 or ARM64.',
'Bytecode':'Compact instructions for a software engine. V8’s Ignition understands its own bytecode format.',
'Interpreter':'A program that reads instructions and performs the operation each one describes.',
'JIT':'Just-in-time compilation produces machine code while the program runs, sometimes using information from earlier calls.',
'AST':'Abstract syntax tree. A branching representation of how pieces of a program fit together.',
'Token':'One meaningful unit of source text, such as a number, a name or a minus sign.',
'Lexical scope':'The part of the written program where a particular name can be used. Nested code looks outward for names it does not define.',
'Binding':'An association between a name and its value or storage location within a scope.',
'Register':'A small place to hold a value. Ignition’s virtual registers are logical slots. A CPU has separate hardware registers.',
'Accumulator':'The implicit working register used by many Ignition instructions. Subtraction reads it and puts the answer back there.',
'Frame':'The workspace for one active function call, with the information needed to continue execution.',
'Stack':'The ordered set of active calls. Usually the most recent call returns first.',
'Heap':'The region of memory managed for objects whose lifetimes need not match the call that created them.',
'Reference':'A way to reach an object. Two references can point to the same object, so one edit is visible through both.',
'Pointer':'A low-level value representing a memory address. JavaScript does not expose raw addresses of ordinary objects.',
'Object':'A value that can hold named properties. For example, image.width reads the width property of image.',
'Hidden class':'An internal V8 description of an object’s shape, also called a Map. Similar objects can share one.',
'Inline cache':'Feedback kept at a particular operation, such as a property read, that can help a later access reuse a known lookup.',
'Inlining':'A compiler transformation that incorporates a called function’s work directly into the caller.',
'Optimization':'Changing the way a program executes to reduce work while preserving its observable behavior.',
'Deoptimization':'Leaving specialized code and reconstructing a more general execution state, for instance after a failed assumption.',
'Garbage collection':'Automatic recovery of memory occupied by unreachable objects. The timing is controlled by the runtime.',
'ArrayBuffer':'An object representing a block of bytes. A view gives you a way to read and write them.',
'Typed array':'A sequence of values backed by bytes, with a fixed element type such as Uint8ClampedArray.',
'Byte':'Eight bits. As an unsigned integer a byte holds a number from 0 to 255.',
'Pixel':'One sample in an image. The playground uses four bytes per pixel for red, green, blue and opacity.',
'Guard':'A check before specialized work. For example, does this argument have the expected type?',
'Root':'A starting point for finding live objects, such as a reference in an active frame.',
'Feedback':'Observations made as code runs, such as which types of values have reached one subtraction.',
'Scanner':'The part of V8 that recognizes tokens in source text.',
'Parser':'The part of V8 that checks grammatical structure and builds a representation of the program.',
'Ignition':'V8’s interpreter. It executes bytecode and can record feedback.',
'Sparkplug':'A baseline compiler that translates bytecode to machine code quickly.',
'Maglev':'A mid-tier optimizing compiler that uses feedback to specialize code.',
'TurboFan':'V8’s top optimizing compiler tier. It can spend more time analyzing code that runs often.'
};
const notes=[
['For the 640 × 400 canvas, 640 × 400 × 4 = 1,024,000 bytes of RGBA data before any object overhead.','The browser’s native bindings connect the JavaScript call to the Canvas API. V8 alone provides no document or canvas.','Uint8ClampedArray converts writes into the range 0–255. A half-integer tie goes to the even integer, so 127.5 becomes 128.','The 1080p count describes 6,220,800 source-level calls. An optimized loop can execute fewer actual call instructions.'],
['The engineering goal was low latency for interactive applications. Large programs also make parsing and code storage significant costs.','V8 calls the hidden class a Map. Adding the same named properties in different orders can lead to different Maps. Indexed elements are managed separately.','The original direct compiler and later Crankshaft pipeline predate today’s design. The 2017 transition replaced Full-codegen and Crankshaft.','Sparkplug compiles from bytecode. Maglev builds an intermediate graph using feedback. TurboFan can invest in more expensive transformations.'],
['Scanning is context sensitive. For example, a slash can start a regular expression or mean division depending on the grammar position.','V8 may preparse a nested function to validate syntax and collect scope information, building its full tree later.','A nested function can retain an outer binding in a context after the outer call returns. This is one way a closure preserves state.','The grammar restricts a line terminator after return. The expression that follows becomes a separate statement, unreachable in this example.'],
['The recorded function uses 11 bytecode bytes. Wide extends operand width so the literal 255 fits a signed immediate.','Star0 encodes the destination in the opcode. Ldar a0 reads the first explicit argument, distinct from the receiver.','Sub r0, [0] subtracts the accumulator from r0. The bracketed operand identifies a feedback slot, not a third number to subtract.','A back edge is a jump to an earlier point in the loop. On-stack replacement can transfer a running loop into compiled code without waiting for the next call.'],
['A physical optimized frame may correspond to several inlined JavaScript calls. Deoptimization metadata lets V8 recover their logical state.','Values may be tagged to distinguish small integers from heap references. The exact representation depends on build settings and architecture.','A typed array records its byte offset and length. Even a view with byteLength 4 can have a buffer with byteLength 1024000.','Returning removes a call’s active state. An escaped object or a captured binding may remain live through a completely different path.'],
['A feedback vector can record distinct observations for different operations within one function. The strip is an illustration of inputs.','Inlining exposes more operations to analysis but increases generated code size. Heuristics balance those costs against expected reuse.','A guard may check a tag or object Map. A compiler can eliminate a check when earlier operations already establish the required fact.','An eager deoptimization can transfer execution at a failed check. V8 uses recorded metadata to materialize values for the continuation.'],
['A retaining path can run from a global through an undo list to a typed array and its backing store. A heap snapshot can reveal that path.','Marking must account for changes while JavaScript runs. Write barriers record relevant pointer updates so the collector can preserve live objects.','Unreachable does not mean immediately reclaimed. Weak references and finalizers cannot provide a reliable cleanup deadline.','An old object can point to a young one. Remembered sets track such edges so a young collection need not rescan every old object.']
];
const sources=['api/api.cc','objects/map.h','parsing/parser.cc','interpreter/bytecode-generator.cc','objects/js-array-buffer.h','maglev/maglev-graph-builder.cc','heap/mark-compact.cc'];
const posts=['https://v8.dev/','https://v8.dev/blog/fast-properties','https://v8.dev/blog/preparser','https://v8.dev/blog/ignition-interpreter','https://v8.dev/blog/pointer-compression','https://v8.dev/blog/maglev','https://v8.dev/blog/trash-talk'];
document.querySelectorAll('.reading').forEach((el,i)=>{
 const n=Math.floor(i/4);
 el.insertAdjacentHTML('beforeend','<div class="detail"><small>Deep dive &nbsp; / &nbsp; '+names[n]+'</small>'+notes[n][i%4]+'<br><a target="_blank" rel="noopener" href="'+posts[n]+'">V8 notes ↗</a><a target="_blank" rel="noopener" href="https://github.com/v8/v8/blob/main/src/'+sources[n]+'">Source ↗</a></div>');
});
const level=$('#level');
const modePicker=$('#readingMode');
const deepMode=modePicker.querySelector('[value="Deep Dive"]');
// The initial preference needs no measurements. On a switch, reuse the
// reader's measured blocks and preserve the lesson after reflow.
try{if(localStorage.v8Level==='Deep Dive')deepMode.checked=true}catch{}
level.selectedIndex=Number(deepMode.checked);
document.body.classList.toggle('advanced',deepMode.checked);
function setReadingMode(e){
  level.value=e.target.value;
  modePicker.querySelector('[value="'+level.value+'"]').checked=true;
  if(geometry&&!geometry.coding){
    const mid=scrollY+(narrow.matches?innerHeight*.46:readingLine());
    const here=geometry.blocks.find(r=>r.top<=mid&&r.bottom>mid);
    if(here)levelAnchor={el:here.el,y:here.top-scrollY};
  }
  document.body.classList.toggle('advanced',deepMode.checked);
  try{localStorage.v8Level=e.target.value}catch{}
  invalidateLayout();
}
level.onchange=modePicker.onchange=setReadingMode;
document.body.insertAdjacentHTML('beforeend','<dialog id="dictionary" aria-labelledby="dictTitle"><div class="row"><h3 id="dictTitle">Glossary</h3><button id="endDict">Close</button></div><input id="searchTerms" type="search" aria-label="Search definitions" placeholder="Search words or meanings…" autofocus><div id="terms"></div></dialog>');
const dict=$('#dictionary'),query=$('#searchTerms'),words=Object.keys(definitions).sort((a,b)=>a.localeCompare(b));
function filter(){
 const key=query.value.trim().toLowerCase();
 $('#terms').innerHTML=words.filter(w=>(w+' '+definitions[w]+localText('',' '+hy.terms[w])).toLowerCase().includes(key)).sort((a,b)=>Number(b.toLowerCase()===key)-Number(a.toLowerCase()===key)).map(w=>'<div class="entry"><strong>'+w+'</strong>'+localText(definitions[w],hy.terms[w])+'</div>').join('')||localText('<p>No entry found. Try a shorter word.</p>','<p>Ոչինչ չգտնվեց։ Փորձիր ավելի կարճ բառ։</p>');
 dict.scrollTop=0;
}
function show(word,trigger){query.value=word;filter();glossarySheet.open(trigger)}
query.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();glossarySheet.close()}};
query.oninput=filter;$('#lookup').onclick=()=>show('');$('#endDict').onclick=()=>glossarySheet.close();
document.addEventListener('click',e=>{if(e.target.matches('.term'))show(e.target.dataset.word,e.target)});
const pattern=new RegExp('\\b('+words.slice().sort((a,b)=>b.length-a.length).join('|')+')(?:s|es)?\\b','gi');
document.querySelectorAll('.reading p,.plate>div:first-child>p,.sheet>p:not([id]),#studio p').forEach(p=>{
 const used=new Set();
 for(const node of [...p.childNodes]){
  if(node.nodeType!==3)continue;
  const str=node.textContent,fragment=document.createDocumentFragment();let last=0;
  for(const m of str.matchAll(pattern)){
   const word=words.find(w=>w.toLowerCase()===m[1].toLowerCase());
   if(used.has(word)||used.size>=3)continue;
   used.add(word);const b=document.createElement('button');b.className='term';b.dataset.word=word;b.title=definitions[word];b.textContent=m[0];
   fragment.append(str.slice(last,m.index),b);last=m.index+m[0].length;
  }
  fragment.append(str.slice(last));node.replaceWith(fragment);
 }
});
})();

// Parse source as data. Only the existing disposable worker runs the student's JavaScript.
(()=>{
$('#studio').insertAdjacentHTML('beforeend','<a href="#inspector" id="inspectLink">Inspect this program ↓</a>');
$('#studio').insertAdjacentHTML('afterend','<section id="inspector" class="sheet"><small>08 &nbsp; / &nbsp; Under the editor</small><h3>Look inside your function.</h3><div class="actions" id="lenses"></div><p id="description"></p><pre id="trace"></pre><p id="meaning"></p><a id="revisit"></a> &nbsp; · &nbsp; <button id="toEditor">Back to editor ↑</button></section>');
$('#inspectLink').onclick=e=>{e.preventDefault();$('#inspector').scrollIntoView()};
$('#toEditor').onclick=()=>{$('#editor').focus({preventScroll:true});window.scrollTo({top:0})};
const modes=['Tokens','AST','Bytecode','Memory','Optimization','Execution'];
const intro=['Acorn parser · real tokens from the editor. Select a token to locate it in the source.','Acorn parser · a compact tree of the actual source. V8’s internal tree can differ.','Teaching model · operations derived from your syntax. These are invented labels, not V8 output.','Measured array sizes · browser image data, excluding object and worker overhead.','Hypothetical optimization · a possible strategy, without access to the engine’s feedback or tier decisions.','Real pixel data · input and last successful result. The call sequence is illustrated.'];
const help=['Names, literals and punctuation are separate pieces. Whitespace usually separates them.','Indentation means “inside”. Follow a ReturnStatement down to its argument to find the value it sends back.','For a recorded Ignition listing of a different function, open the Chapter 4 experiment.','Each channel occupies one byte. The offset counts bytes from the beginning of this image.','Changing source creates a fresh worker on each run. No number of calls guarantees compilation.','Use Step through pixel above to follow one read, call and write. A real engine may inline that call.'];
let mode=0;
const trace=$('#trace'),editor=$('#editor');
const controls=modes.map((name,i)=>{
 const button=document.createElement('button');button.textContent=name;button.onclick=()=>{mode=i;render()};
 $('#lenses').append(button);return button
});
function render(){
 controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
 $('#description').textContent=localText(intro,hy.inspector.intro)[mode];$('#meaning').textContent=localText(help,hy.inspector.help)[mode];
 const section=[3,3,4,5,6,1][mode];
 $('#revisit').href='#field'+section;$('#revisit').textContent=localText('Revisit '+names[section-1],'Վերադառնալ դասին՝ '+hy.names[section-1])+' ↗';
 trace.replaceChildren();
 const src=editor.value,offset=+$('#position').value*4;
 if(mode===3||mode===5){
   const values=img=>'['+Array.from(img.data.slice(offset,offset+4)).join(', ')+']';
   trace.textContent=mode===3?'640 × 400 × 4 = '+original.data.byteLength.toLocaleString('en-US')+localText(' bytes per image\nInput buffer     ',' բայթ մեկ նկարի համար\nՄուտքի buffer    ')+original.data.buffer.byteLength+localText(' bytes\nResult buffer    ',' բայթ\nԵլքի buffer      ')+(processed?processed.data.buffer.byteLength+localText(' bytes',' բայթ'):localText('no result yet','դեռ արդյունք չկա'))+localText('\nByte offset      ','\nԲայթի դիրքը      ')+offset+'   →   '+values(original):
    'READ    '+values(original)+'  RGBA\nCALL    pixel('+[...original.data.slice(offset,offset+3),offset/4%640,Math.floor(offset/2560)].join(', ')+')\nWRITE   '+(processed?values(processed):localText('Run the function to see the output.','Գործարկիր ֆունկցիան՝ արդյունքը տեսնելու համար։'));
   return;
 }
 try{
  if(src.length>30000)throw Error(localText('Use fewer than 30,000 characters in the inspector.','Վերլուծության համար օգտագործիր 30 000-ից քիչ նիշ։'));
  const tokens=[],root=acorn.parse(src,{ecmaVersion:'latest',onToken:tokens});
  if(!mode){
    for(const t of tokens.slice(0,400)){
     if(t.type.label==='eof')continue;
     const b=document.createElement('button');b.textContent=src.slice(t.start,t.end);b.title=t.type.label;b.className=t.type.keyword?'keyword':t.type.label;
     b.onclick=()=>{editor.focus();editor.setSelectionRange(t.start,t.end);editor.scrollIntoView({block:'center'})};
     trace.append(b);
    }
    if(tokens.length>401)trace.append(localText(' … first 400 tokens',' … առաջին 400 token-ները'));
    return
  }
  const lines=[],operations=[],sites=[];
  let count=0;
  function walk(node,depth,edge){
    if(!node?.type||typeof node.type!=='string'||++count>400)return;
    const name=node.name||node.raw||node.operator||node.kind||'';
    lines.push('  '.repeat(Math.min(depth,30))+edge+node.type+'  '+name);
    if(node.type==='Identifier'&&edge!=='id: '&&!edge.startsWith('params'))operations.push('READ '+node.name);
    if(node.type==='Literal')operations.push('LOAD '+node.raw);
    if(node.type==='IfStatement')operations.push(localText('IF  (branches shown in source order)','IF  (ճյուղերը կոդի հերթականությամբ են)'));
    for(const [key,child] of Object.entries(node)){
      if(Array.isArray(child))child.forEach((x,j)=>walk(x,depth+1,key+'['+j+']: '));
      else if(child&&typeof child==='object')walk(child,depth+1,key+': ');
    }
    if(node.type==='BinaryExpression'){operations.push('APPLY '+node.operator);sites.push(src.slice(node.start,node.end).slice(0,90))}
    if(node.type==='VariableDeclarator')operations.push('BIND '+(node.id.name||'pattern'));
    if(node.type==='ArrayExpression')operations.push('BUILD ARRAY  '+node.elements.length);
    if(node.type==='ReturnStatement')operations.push('RETURN');
  }
  walk(root,0,'');
  if(mode===4){
    trace.textContent=localText('Arithmetic and comparison sites\n','Թվաբանական և համեմատման գործողություններ\n')+(sites.join('\n')||localText('None found. The function may still perform calls or allocate objects.','Այդպիսի գործողություններ չկան։ Ֆունկցիան կարող է կանչել այլ ֆունկցիաներ կամ ստեղծել օբյեկտներ։'))+'\n\n'+(sites.length?localText('Suppose both operands at the first site are always numbers.\nA compiler could specialize that operation and check its inputs.\nA different type could require a more general path.','Ենթադրենք՝ առաջին գործողության երկու արժեքներն էլ միշտ թվեր են։\nԿոմպիլյատորը կարող է պատրաստել հենց թվերի համար նախատեսված կոդ և ստուգել մուտքային արժեքները։\nԵթե տիպը փոխվի, գուցե անհրաժեշտ լինի ավելի ընդհանուր լուծում։'):localText('Look for repeated work, such as building the returned array. An optimizer may eliminate a temporary allocation if it can prove the result never escapes.','Տես՝ որ աշխատանքն է կրկնվում։ Օրինակ՝ ամեն կանչի ժամանակ նոր զանգված է ստեղծվում։ Եթե ժամանակավոր օբյեկտը երբեք դուրս չի գալիս ֆունկցիայից, կոմպիլյատորը կարող է խուսափել դրա համար հիշողություն հատկացնելուց։'));
  }else trace.textContent=(mode===1?lines:operations).join('\n')+(count>400?localText('\n… first 400 nodes','\n… առաջին 400 հանգույցները'):'')||localText('No supported operations yet.','Աջակցվող գործողություններ դեռ չկան։');
  if(mode===2)$('#meaning').textContent=localText('This sketch lists selected operations in tree order. It omits control flow and unsupported expressions. '+help[2],'Այստեղ գործողությունները ծառի հերթականությամբ են։ Ճյուղավորումները և չաջակցվող արտահայտությունները բաց ենք թողել։ '+hy.inspector.help[2]);
 }catch(error){trace.textContent=localText('Cannot inspect this source. ','Չհաջողվեց վերլուծել կոդը։ ')+error.message}
}
let timer;
function update(){clearTimeout(timer);timer=setTimeout(render,60)}
new MutationObserver(update).observe($('#readout'),{subtree:true,childList:true,characterData:true});
courseLanguage.onChange(render);
editor.addEventListener('input',update);
render();
})();
