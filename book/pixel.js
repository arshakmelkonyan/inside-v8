// The two working diagrams share a byte and always present its exact end state.
const buildPixelStudy=(()=>{
  let sequence=0;
  const ns='http://www.w3.org/2000/svg';

  const bound=n=>Math.max(0,Math.min(1,n));
  const ease=n=>{const t=bound(n);return t*t*(3-2*t)};
  const blend=(a,b,k)=>a+(b-a)*k;
  const tone=(a,k,b='var(--sheet)')=>'color-mix(in srgb,'+a+' '+k+'%,'+b+')';
  const ink='var(--ink)',sub='var(--copy)',quiet='var(--caption)',bg='var(--sheet)',edge='var(--rule)';
  const copper='var(--rust)',blue='var(--sky)',honey='var(--sun)',deep='var(--inset)';
  const colorByte=n=>'rgb('+Math.round(n)+' 0 0)';
  function set(el,attrs){
    for(const key in attrs)el.setAttribute(key,attrs[key]);
    return el;
  }
  function svgEl(parent,tag,attrs={}){
    const el=set(document.createElementNS(ns,tag),attrs);
    parent.append(el);
    return el;
  }
  function words(node,txt){
    const s=String(txt);
    if(node.textContent!==s)node.textContent=s;
  }
  function makeSheet(svg,key){
    const w=536,h=360;

    svg.replaceChildren();
    set(svg,{viewBox:'0 0 '+w+' '+h});
    const defs=svgEl(svg,'defs');
    const canvas=svgEl(svg,'g',{transform:'translate('+w/2+' '+h/2+') translate(-240 -180)'});
    const group=(parent=canvas,attrs)=>svgEl(parent,'g',attrs);
    const path=(parent,d,stroke,width=1.5,attrs)=>svgEl(parent,'path',{d,fill:'none',stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round',...attrs});
    const rect=(parent,x,y,width,height,rx,fill,stroke='none',thick=1)=>svgEl(parent,'rect',{x,y,width,height,rx,fill,stroke,'stroke-width':thick});
    const circle=(parent,cx,cy,r,fill,stroke='none',width=1)=>svgEl(parent,'circle',{cx,cy,r,fill,stroke,'stroke-width':width});
    const label=(parent,x,y,value,sz,fill=ink,cls='',align='middle')=>{
      const el=svgEl(parent,'text',{x,y,fill,'font-size':Math.max(narrow.matches?19:16,sz),'text-anchor':align,'class':cls});
      words(el,value);return el;
    };
    function gradient(id,colors,vertical=false){
      const el=svgEl(defs,'linearGradient',{id:key+id,x1:0,y1:0,x2:vertical?0:1,y2:vertical?1:0});
      colors.forEach((v,i)=>svgEl(el,'stop',{offset:i/(colors.length-1),'stop-color':v}));
      return 'url(#'+key+id+')';
    }
    const corners=group(canvas,{opacity:.6});
    for(const x of [18,462])for(const y of [18,342]){
      path(corners,'M'+(x-4)+' '+y+'h8M'+x+' '+(y-4)+'v8',quiet,1);
    }
    return {canvas,group,path,rect,circle,label,gradient,defs,key};
  }
  function spark(ctx,parent,d,color){
    const {group,path,circle}=ctx;
    const wire=path(parent,d,tone(color,50),2);
    const draw=path(parent,d,color,2.6,{pathLength:1,'stroke-dasharray':'0.15 1.2'});
    const ball=group(parent);
    circle(ball,0,0,10,tone(color,17,'transparent'));
    circle(ball,0,0,5,color);circle(ball,0,0,2.25,ink);
    const length=wire.getTotalLength();
    return (t,light)=>{
      const point=wire.getPointAtLength(bound(t)*length);
      set(draw,{'stroke-dashoffset':.15-t,opacity:light});
      set(ball,{opacity:light,transform:'translate('+point.x+' '+point.y+')'});
    };
  }
  function tree(ctx){
    const {canvas,group,path,rect,circle,label,gradient}=ctx;
    const branches=group();
    const left=spark(ctx,branches,'M117 102V120Q117 139 136 139H191Q210 139 210 158',honey);
    const right=spark(ctx,branches,'M363 102V120Q363 139 344 139H289Q270 139 270 158',blue);
    const exit=group();
    const tip=spark(ctx,exit,'M240 218V266',copper);
    path(exit,'M234 251L240 257L246 251',copper,2);
    const trace=group();
    path(trace,'M234 238L246 248M246 238L234 248',copper,2.5);
    function terminal(x,y,color){
      circle(canvas,x,y,5.5,bg,color,1.7);circle(canvas,x,y,2.15,color);
    }
    function socket(cx,name,color,value,id){
      const g=group();
      const fill=gradient(id,[tone(color,12),tone(color,3)],true);
      rect(g,cx-79,24,158,82,18,deep);
      rect(g,cx-79,20,158,82,18,fill,tone(color,62),1.5);
      label(g,cx,46,name,16,color);
      const number=label(g,cx,84,value,35,ink,'v8digits');
      terminal(cx,102,color);
      return number;
    }
    socket(117,'Byte limit',honey,255,'gold');
    const input=socket(363,'Red input',blue,24,'sky');
    const middle=group();
    rect(middle,137,158,206,60,17,deep,edge,1.6);
    const math=label(middle,240,197,'255 − 24',27,ink,'v8digits');
    terminal(210,158,honey);terminal(270,158,blue);terminal(240,218,copper);
    const output=group();
    rect(output,115,268,250,70,19,tone(copper,11),tone(copper,78),1.7);
    terminal(240,268,copper);
    rect(output,133,285,36,36,9,deep,edge,1);
    const swatch=rect(output,137,289,28,28,6,colorByte(231));
    label(output,177,309,'Stored red',17,sub,'','start');
    const result=label(output,351,315,231,32,copper,'v8digits','end');
    return ({v,n,cut,play,run,pulse})=>{
      words(input,v);words(math,cut>.52?localText('Skipped','Բաց թողնվեց'):'255 − '+v);words(result,n);
      set(swatch,{fill:colorByte(n)});
      set(branches,{opacity:1-cut*.78});set(middle,{opacity:1-cut*.5});
      set(trace,{opacity:cut});set(exit,{opacity:1-cut});set(math,{opacity:.35+.65*Math.abs(2*cut-1)});
      const progress=run?Math.min(1,play*2.2):.33+v/255*.52;
      const a=run?Math.sin(Math.PI*progress):.65+pulse*.35;
      left(progress,a);right(progress,a);
      const f=run?bound((play-.47)*2.4):.55;
      tip(f,(run?Math.sin(Math.PI*f):.75+pulse*.25)*(1-cut));
      const push=1+(run ? .045*Math.sin(Math.PI*bound((play-.74)*4)) : pulse*.012);
      output.setAttribute('transform','translate(240 303) scale('+push+') translate(-240 -303)');
    };
  }
  function press(ctx,live=false){
    const {canvas,group,path,rect,circle,label,gradient}=ctx;
    const W=19.2,H=10,top=85;
    const point=(i,j,z=0)=>[240+(i-j)*W,top+(i+j)*H+z].join(' ');
    const base=group();
    const slab=(height,fill,outline)=>{
      path(base,'M'+point(0,-.45,height)+'L'+point(9.45,0,height)+'L'+point(9.45,9.45,height)+'L'+point(0,9.45,height)+'Z',outline,1.3,{fill});
    };
    slab(34,tone(ink,7),tone(quiet,50));
    slab(29,deep,tone(blue,49));
    slab(20,tone(blue,8),tone(blue,48));
    for(let i=0;i<9;i++){
      const p=i+.3;
      path(base,'M'+point(p,9.43,21)+'v6M'+point(9.43,p,21)+'v6',tone(i%3?blue:copper,73),5.2);
    }
    const field=group();
    const cells=[];
    const faces=gradient('edge',[tone(copper,65),tone(copper,22)],true);
    for(let k=0;k<=16;k++)for(let i=0;i<=8;i++){
      const j=k-i;if(j<0||j>8)continue;
      const selected=i===4&&j===4;
      const x=240+(i-j)*W,y=top+(i+j)*H;
      const tile=group(field);
      const cap=group(tile);
      path(cap,'M-18.1 10L0 19.4 18.1 10V25L0 34.4 -18.1 25Z',tone(ink,14),.65,{fill:selected?faces:deep});
      path(cap,'M0 19.4V34.4L-18.1 25V10Z','none',0,{fill:tone(ink,10)});
      const face=path(cap,'M0 .55L18.1 10 0 19.45 -18.1 10Z',tone(ink,24),.75,{fill:deep});
      path(cap,'M-18 10 0 19.4 18 10',tone(ink,28,'transparent'),1);
      const offset=selected?0:Math.round(99+69*Math.sin(i*.84-j*.24)+47*Math.cos(j*1.12+i*.48));
      cells.push({x,y,i,j,tile,face,offset,selected,delay:k/16});
    }
    // Show the sampled pixel above its socket so its two faces stay legible.
    const lift=group();
    const pedestal=path(lift,'',tone(copper,63),1.3,{fill:deep});
    const side=path(lift,'',tone(ink,63),1.3,{fill:faces});
    const cap=path(lift,'',ink,2.2,{fill:colorByte(231)});
    const spot=group();
    const pointer=path(spot,'',blue,1.7);
    const pointLight=circle(spot,0,0,3.7,blue,deep,1);
    const cable=path(spot,'',copper,1.6);
    const dot=circle(spot,0,0,4,copper);
    const incoming=label(canvas,27,79,'24',32,blue,'v8digits','start');
    label(canvas,27,44,live?'Original red':'Red input',16,sub,'','start');
    label(canvas,453,281,live?'Shown red':'Stored red',16,sub,'','end');
    const stored=label(canvas,453,317,'231',34,copper,'v8digits','end');
    const equation=label(canvas,450,48,'255 − 24',20,ink,'v8digits','end');
    const byte=rect(canvas,29,303,15,15,3,colorByte(231),edge,1);
    label(canvas,53,316,live?'RGB':'Red only',15,sub,'','start');
    if(live){
      const rgb=arr=>'rgb('+arr.join(' ')+')';
      const mix=(a,b,k)=>a.map((s,i)=>Math.round(s+(b[i]-s)*k));
      const read=(image,x,y)=>{
        const pos=(Math.min(399,Math.max(0,y))*640+Math.min(639,Math.max(0,x)))*4;
        return Array.from(image.data.subarray(pos,pos+3));
      };
      let lastRed;
      return (x,y,image)=>{
        const first=read(original,x,y),chosen=read(image,x,y);
        words(incoming,first[0]);words(equation,'('+x+', '+y+')');
        set(pointer,{d:'M96 71H177L219 106'});set(pointLight,{cx:219,cy:106});
        set(cable,{d:'M264 122L318 150V275L348 292'});set(dot,{cx:264,cy:122});
        set(pedestal,{d:'M222 121L240 131L258 121V171L240 181L222 171Z'});
        set(side,{d:'M220 113L240 124L260 113v15L240 139L220 128Z'});
        set(cap,{d:'M240 103l20 10-20 11-20-11Z'});
        const start=lastRed??first[0];
        cells.forEach(item=>{
          item.start=item.color||read(original,x+item.i-4,y+item.j-4);
          item.end=read(image,x+item.i-4,y+item.j-4);
        });
        bookMotion.tween(canvas,480,t=>{
          const phase=ease(t);
          words(stored,lastRed=Math.round(blend(start,chosen[0],phase)));
          for(const item of cells){
            const {x,y,tile,face,delay}=item;
            const f=ease((t-delay*.22)/.78);
            item.color=mix(item.start,item.end,f);
            const tint=rgb(item.color);
            face.setAttribute('fill',tint);
            const rise=item.color[0]/255*9+Math.sin(f*Math.PI)*8;
            tile.setAttribute('transform','translate('+x+' '+(y-rise)+')');
            if(item.selected){cap.setAttribute('fill',tint);byte.setAttribute('fill',tint)}
          }
        });
      };
    }
    let last='';
    return ({v,n,run,play,cut,pulse,level})=>{
      words(incoming,v);words(stored,n);words(equation,cut>.52?localText('Skipped','Բաց թողնվեց'):'255 − '+v);
      set(byte,{fill:colorByte(n)});
      const frame=v+'-'+n+'-'+cut;
      if(last!==frame||run||pulse>0){
        for(const item of cells){
          const {x,y,tile,face,offset,selected,delay}=item;
          const raw=selected?v:Math.max(0,Math.min(255,offset*1.07+(v-60)*.56));
          const sweep=run?1-ease((play-delay*.16)/.27)+ease((play-.4-delay*.28)/.31):1;
          const crest=run?Math.sin(sweep*Math.PI):0;
          const dip=ease((cut-delay*.32)/.68);
          const red=Math.round(blend(raw,255-raw,sweep)*(1-dip));
          const z=red/255*10+crest*16;
          if(item.last!==red){face.setAttribute('fill',colorByte(red));item.last=red}
          const dz=Math.round(z*8)/8;
          if(item.z!==dz){tile.setAttribute('transform','translate('+x+' '+(y-dz)+')');item.z=dz}
        }
        last=frame;
      }
      const ty=103+cut*37-pulse*4-(run?8*Math.sin(Math.PI*play):0);
      set(pedestal,{d:'M222 '+(ty+18)+'L240 '+(ty+28)+'L258 '+(ty+18)+'V171L240 181L222 171Z'});
      set(side,{d:'M220 '+(ty+10)+'L240 '+(ty+21)+'L260 '+(ty+10)+'v15L240 '+(ty+36)+'L220 '+(ty+25)+'Z'});
      set(cap,{d:'M240 '+ty+'l20 10-20 11-20-11Z',fill:colorByte(n)});
      set(pointer,{d:'M96 71H177L219 '+(ty+3)});
      set(pointLight,{cx:219,cy:ty+3});
      set(cable,{d:'M264 '+(ty+19)+'L318 '+(ty+47)+'V275L348 292'});
      set(dot,{cx:264,cy:ty+19});
    };
  }

  return function build(svg,controls,isPress,initial,broken=false){
    if(isPress==='studio')return press(makeSheet(svg,'live-grid-'),true);
    const draw=(isPress?press:tree)(makeSheet(svg,'pixel'+(++sequence)+'-'));
    const input=controls.querySelector('input'),out=controls.querySelector('output');
    const code=controls.querySelector('.statement'),answer=controls.querySelector('.outcome');
    let target=initial,value=initial,cut=Number(broken),split=broken;
    let motionStart=0,frame=0,prevTime=0,splitStart=0,oldCut=0,pulse=0;
    function paint(play=1){
      const v=Math.round(value),n=cut===0?255-v:Math.round((255-value)*(1-cut));
      const run=motionStart>0;
      if(run)input.value=v;
      words(out,v);
      words(answer,cut>.5?'undefined':255-v);
      controls.style.setProperty('--level',input.value/2.55+'%');
      draw({v,n,run,play,pulse,cut});
    }
    function describe(){
      const result=split?localText('returns undefined and stores zero','վերադարձնում է undefined և պահում զրո'):localText('returns ','վերադարձնում է ')+(255-target);
      svg.setAttribute('aria-label',localText('Red input ','Կարմիր՝ ')+target+localText('. The function ','։ Ֆունկցիան ')+result+localText('.','։'));
      input.setAttribute('aria-valuetext',target+', '+result);
      code.classList.toggle('cut',split);
      code.setAttribute('aria-label',split?localText('return, then a line break before the subtraction','return-ից հետո տողադարձ է'):localText('return 255 minus value','վերադարձնել 255-ից value-ն հանելու արդյունքը'));
    }
    function finish(){
      cancelAnimationFrame(frame);frame=motionStart=splitStart=prevTime=pulse=0;
      input.value=value=target;cut=Number(split);paint();
    }
    function tick(now){
      frame=0;
      if(!svg.isConnected)return;
      if(frozen||document.hidden){finish();return}
      const dt=prevTime?Math.min(60,Math.max(1,now-prevTime)):16;
      prevTime=now;
      let play=1;
      if(motionStart){
        play=bound((now-motionStart)/2300);
        const example=target>130?32:206;
        value=blend(target,example,ease((play-.05)/.4)-ease((play-.52)/.42));
        if(play===1){motionStart=0;input.value=value=target}
      }else{
        value+=(target-value)*(1-Math.exp(-dt/55));
        if(Math.abs(value-target)<.06)value=target;
      }
      if(splitStart){
        const t=bound((now-splitStart)/540);
        cut=blend(oldCut,Number(split),ease(t));
        if(t===1){cut=Number(split);splitStart=0}
      }
      pulse*=Math.exp(-dt/125);
      if(pulse<.015)pulse=0;
      paint(play);
      if(motionStart||pulse||splitStart||value!==target)wake();
      else prevTime=0;
    }
    function wake(){
      if(frozen)finish();
      else if(!frame)frame=requestAnimationFrame(tick);
    }
    input.oninput=()=>{
      motionStart=0;target=input.valueAsNumber;pulse=1;describe();wake();
    };
    describe();finish();
    return {
      get value(){return target},
      refreshLanguage(){describe();if(!frame)paint()},
      setBreak(on){
        motionStart=0;input.value=target;split=on;oldCut=cut;
        splitStart=performance.now();pulse=1;describe();wake();
      },
      replay(){motionStart=performance.now();wake()},
      finish,
      destroy(){finish();input.oninput=null}
    };
  };
})();
