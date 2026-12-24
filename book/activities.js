// Reusable lesson diagrams. The instructions and storage examples keep their
// existing DOM nodes, so values and active states can change independently.
const activity=(()=>{
  function translateActivity(svg){
    translatePicture(svg);
    if(svg.dataset.description)svg.setAttribute('aria-label',localText(svg.dataset.description,svg.dataset.armenian));
  }
  courseLanguage.onChange(()=>document.querySelectorAll('#chapters .sheet svg').forEach(translateActivity));
  function diagram(id,height,body,description,armenian){
    const host=document.getElementById(id);
    host.classList.add('diagramLab');
    const svg=bookMotion.replace(host,'<svg viewBox="0 0 640 '+height+'" role="img">'+body+'</svg>');
    svg.dataset.description=description;
    svg.dataset.armenian=armenian;
    translateActivity(svg);
    if(host.dataset.started)bookMotion.trace(svg);
    host.dataset.started='true';
  }
  function era(index){
    const choices=[
      ['Native code'],['Ignition','TurboFan'],
      ['Ignition','Sparkplug','TurboFan'],['Ignition','Sparkplug','Maglev','TurboFan']
    ][index];
    const source=index?'Bytecode':'Source';
    let g=node(145,174,226,source,index?'Compact instructions':'JavaScript',violet);
    choices.forEach((label,i)=>{
      const y=174+(i-(choices.length-1)/2)*78;
      g+=arrow(265,174,386,y,i===0?accent:gold)+node(505,y,224,label,'',i===0?accent:gold);
    });
    diagram('era',348,g,source+' to '+choices.join(' or '),source+' → '+choices.join(' կամ '));
  }
  function parse(i){
    const box=$('#parseView');
    let g='';
    if(i===0)g=text(320,180,'return 255 - value;',38,white,'math');
    if(i===1){
      ['return','255','-','value',';'].forEach((token,n)=>{
        const x=72+n*124;
        g+=node(x,133,109,token,'',[accent,gold,white,violet,gray][n]);
        g+=text(x,207,['Keyword','Number','Operator','Name','End'][n],22,gray);
      });
    }
    if(i===2)g=arrow(152,258,244,186,gold,'vertical')+arrow(488,258,396,186,violet,'vertical')+arrow(320,115,320,84)
      +node(320,47,280,'Return statement','',accent)+node(320,149,283,'Subtract','',white)
      +node(152,292,226,'255','',gold)+node(488,292,226,'value','',violet);
    if(i===3)g=text(320,51,'const value = 7;',26,gray,'math')
      +node(158,135,237,'invert(24)','Function call',violet)+arrow(278,135,360,135)
      +node(485,135,231,'value = 24','Local parameter',gold)+arrow(485,177,485,224)
      +node(485,268,231,'Return 231','255 − 24',accent)+text(157,275,'Outer 7 is unused',23,gray);
    diagram(box.id,338,g,['Return 255 minus value','Five tokens in source order','Return the subtraction of value from 255','The input 24 binds to the local parameter. The outer 7 is ignored.'][i],hy.examples.parseNote[i]);
  }
  function guard(i){
    const label=['24','"24"','"red"'][i],result=i===2?'NaN':'231';
    let g=node(141,66,216,label,i?'String':'Number',i?gold:violet)+arrow(254,66,362,66);
    g+=node(490,66,239,'Number check',i?'Convert the text':'Already a number',i?gold:violet);
    g+=arrow(490,109,490,170,i?gold:violet)+node(490,218,239,i===2?'255 − NaN':'255 − 24',i?'General path':'Fast path',white);
    g+=arrow(365,218,259,218)+node(141,218,216,result,i===2?'Not a number':'Result',accent);
    diagram('guardPath',290,g,label+' follows the '+(i?'general':'fast')+' path and gives '+result,label+(i?'․ ընդհանուր ուղի, արդյունքը՝ ':'․ արագ ուղի, արդյունքը՝ ')+result);
  }
  function cycle(i){
    let g=node(106,94,150,'Root','',white);
    if(i===0)g+=arrow(183,94,268,94);
    if(i===1)g+=text(225,105,'×',40,accent);
    if(i<2){
      g+='<g class="reachable" opacity="'+(i ? .43 : 1)+'">'+node(333,94,118,'A','',violet)+node(542,94,118,'B','',gold)
        +arrow(396,83,478,83,accent)+arrow(478,107,396,107,accent)+'</g>';
    }else{
      g+=range(10,j=>'<rect class="freeBlock" x="'+(263+35*j)+'" y="63" width="27" height="62" rx="7" fill="var(--node)" stroke="var(--edge)"/>');
    }
    const sentence=['History keeps both objects alive','The cycle is unreachable','Space is available again'][i];
    diagram('cycle',224,g+text(320,189,sentence,25,i===0?violet:accent),sentence,hy.diagram[sentence]);
    $('#cycle').firstElementChild.querySelectorAll('.freeBlock').forEach((el,j)=>{
      bookMotion.animate(el,[{fill:'var(--ice)',opacity:0},{opacity:1,offset:.25},{fill:'var(--node)',opacity:1}],530,90+35*j)
    });
  }
  function bytes(box,labels,values,hot){
    const first=!box.children.length;
    if(first)box.innerHTML=labels.map(s=>'<span><i>'+s+'</i><em></em></span>').join('');
    values.forEach((v,i)=>{
      const cell=box.children[i],number=cell.lastElementChild;
      cell.classList.toggle('hot',hot(i));
      if(number.dataset.value===String(v))return;
      number.dataset.value=String(v);
      if(!first&&Number.isFinite(v)&&Number.isFinite(+number.textContent))bookMotion.count(number,+number.textContent,v,380);
      else{
        bookMotion.cancel(number);
        number.textContent=v;
      }
      if(!first)bookMotion.animate(number,[{opacity:.3,translate:'0 -5px'},{opacity:1,translate:'0 0'}],340);
    });
  }
  return {era,parse,guard,cycle,bytes};
})();

