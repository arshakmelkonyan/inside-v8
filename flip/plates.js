// The back of every physical board contains a small working illustration.
const previews=new Map();
function landscapeURL(mode){
 if(previews.has(mode))return previews.get(mode);
 const canvas=document.createElement('canvas');
 canvas.width=640;canvas.height=400;
 const ctx=canvas.getContext('2d');
 const picture=new ImageData(original.data.slice(),640,400),d=picture.data;
 if(mode)for(let j=0;j<d.length;j+=4){
    if(mode===1){for(let c=0;c<3;c++)d[j+c]=255-d[j+c]}
    else [d[j],d[j+2]]=[d[j+2],d[j]];
 }
 ctx.putImageData(picture,0,0);
 const url=canvas.toDataURL('image/jpeg',.90);
 previews.set(mode,url);
 return url;
}
function plateDiagram(n){
 const ink='var(--face-key,'+data[n][2]+')';
 const paper='var(--face-ink,#f5f0e4)',muted='var(--face-muted,#bfccd3)';
 const text=(x,y,value,sz=20,color=paper,weight=540,anchor='middle')=>
   `<text x="${x}" y="${y}" fill="${color}" font-size="${sz}" font-weight="${weight}" text-anchor="${anchor}">${value}</text>`;
 const line=(d,color=ink,thick=2.6,draw=false)=>`<path d="${d}" stroke="${color}" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="${thick}" ${draw?'class="drawPath" pathLength="1" stroke-dasharray="1"':''}/>`;
 const disk=(x,y,r,color=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
 const reveal=(inner,delay)=>`<g class="revealPart" style="--wait:${delay}s">${inner}</g>`;
 const node=(x,y,w,label,c=ink)=>`<rect x="${x-w/2}" y="${y-21}" width="${w}" height="42" rx="7" fill="var(--face-node,#131c21)" stroke="${c}" stroke-width="1.7"/>`+text(x,y+7,label,21,c,630);
 const imageCompare=(mode)=>{
   const id='mask-'+n;
   return `<clipPath id="${id}"><rect x="49" y="100" width="302" height="187" rx="9"/></clipPath>
     <g clip-path="url(#${id})">
       <image href="${landscapeURL(0)}" x="49" y="99" width="302" height="189"/>
       <clipPath id="sweep-${n}"><rect class="filterCut" x="49" y="99" width="151" height="189"/></clipPath>
       <image clip-path="url(#sweep-${n})" href="${landscapeURL(mode)}" x="49" y="99" width="302" height="189"/>
       <g class="filterCut">${line('M200 99V288','#f5f0e4',2)}${disk(200,194,14,'#f5f0e4')}
       ${line('M197 190l-4 4 4 4m6-8 4 4-4 4','#202b30',2)}</g>
     </g>`+text(124,315,mode===1?'Negative':'Blue ↔ red',18,ink)+text(276,315,'Original',18,muted);
 };
 const diagrams=[
  ()=>imageCompare(1),
  ()=>line('M83 119V297','#485a68',3)+line('M83 119V297',ink,3,true)+range(4,i=>{
    const y=119+58*i;
    return reveal(disk(83,y,9,ink)+disk(83,y,4,'var(--face-node,#11171c)')+text(111,y+8,['2008','2017','2021','2023'][i],24,ink,670,'start')+text(182,y+7,['Chrome launch','Ignition','Sparkplug','Maglev'][i],20,paper,510,'start'),.12+i*.14);
  }),
  ()=>line('M200 147V182M200 224V234Q200 248 186 248H124Q110 248 110 262V271M200 224V234Q200 248 214 248H276Q290 248 290 262V271',ink,2.6,true)
    +reveal(node(200,125,145,'return'),.11)+reveal(node(200,203,63,'−',paper),.32)+reveal(node(110,292,108,'255','var(--face-warm,#ffcb89)')+node(290,292,108,'value','var(--face-cool,#92ccff)'),.59),
  ()=>text(200,123,'Red channel',20,muted)+text(200,182,'255 − 24',48,ink,670)+line('M86 204H314',ink,2,true)+reveal(text(200,278,'231',74,paper,680),.49)
    +range(16,i=>`<rect x="${72+16*i}" y="304" width="12" height="10" rx="2" class="revealPart" style="--wait:${.22+i*.028}s" fill="${i<14?ink:'var(--face-off,#47535b)'}"/>`),
  ()=>node(122,124,119,'Photo')+node(278,124,119,'Preview')+line('M122 147V170Q122 185 137 185H263Q278 185 278 170V147M200 185V214m-7-10 7 10 7-10',ink,2.5,true)
    +reveal(range(4,y=>range(15,x=>`<rect x="${65+x*18}" y="${225+y*15}" width="15" height="12" rx="2" fill="${!y&&x<4?ink:'var(--face-off,#42525f)'}"/>`))+text(200,312,'One shared buffer',20),.5),
  ()=>text(200,112,'Input type',19,muted)+reveal(node(111,163,102,'24')+line('M224 163H171m41-7 12 7-12 7',ink,2.6,true)+node(292,163,120,'Number'),.12)
    +reveal(node(111,235,102,'“24”','var(--face-warm,#fed294)')+line('M224 235H171m41-7 12 7-12 7','var(--face-warm,#fed294)',2.6,true)+node(292,235,120,'String','var(--face-warm,#fed294)'),.5)+text(200,304,'Can V8 reuse the shortcut?',19),
  ()=>node(200,119,154,'History')+line('M200 142V171',ink,2.7,true)+node(200,194,154,'Preview')+line('M200 219V226M200 249V256','#809098',2)+reveal(line('M192 230l16 16m0-16-16 16','var(--face-alert,#ff9165)',3.2),.33)+reveal(node(200,284,164,'Old photo','var(--face-muted,#9aabb1)'),.45),
  ()=>imageCompare(2)
 ];
 const labels=['Invert a pixel','V8 milestones','Syntax tree','Run the math','Shared memory','Check the input','Release a photo','Swap channels'];
 const screws=range(4,i=>{
    const x=i%2?379:21,y=i>1?379:21;
    return disk(x,y,10,'#090f11')+disk(x,y,7,'#738187')+disk(x,y,5,'#303a3e')+line(`M${x-3} ${y+3}l6-6`,'#99a7aa',1.6);
 });
 const pins=range(22,i=>`<rect x="${60+i*13}" y="378" width="7.5" height="19" rx="1" fill="url(#pin${n})"/>`);
 return `<div class="lessonFace"><svg viewBox="0 0 400 400">
   <defs>
    <linearGradient id="pin${n}" x2="0" y2="1"><stop stop-color="#87572d"/><stop offset=".45" stop-color="#f7d69c"/><stop offset="1" stop-color="#b48353"/></linearGradient>
    <linearGradient id="alloy-${n}" x2=".7" y2=".95"><stop stop-color="var(--case-top,#48565b)"/><stop offset=".42" stop-color="var(--case-mid,#19232a)"/><stop offset="1" stop-color="var(--case-base,#2e3a3f)"/></linearGradient>
    <linearGradient id="sheet-${n}" x2=".9" y2=".9"><stop stop-color="var(--face-start,#11191e)"/><stop offset=".65" stop-color="var(--face-mid,#11191e)"/><stop offset="1" stop-color="var(--face-end,#11191e)"/></linearGradient>
    <pattern id="perfs${n}" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="1" fill="var(--face-dot,#8fb4c3)" opacity=".14"/></pattern>
   </defs>
   <rect x="1.5" y="1.5" width="397" height="397" rx="19" fill="url(#alloy-${n})" stroke="${ink}" stroke-width="2"/>
   ${range(2,i=>`<g transform="translate(${i*400} 0) scale(${i?-1:1} 1)">`+range(19,j=>line('M4 '+(69+j*14)+'h9l12 '+(j<9?10:-10)+'h9',j%4===0?ink:'#68818c',1.3)+disk(8,69+j*14,2.3,j%4===0?ink:'#91a2a9'))+'</g>')}
   <rect x="28" y="28" width="344" height="314" rx="14" fill="url(#sheet-${n})" stroke="var(--face-line,#63737b)" stroke-width="1.5"/>
   <rect x="28" y="28" width="344" height="314" rx="14" fill="url(#perfs${n})"/>
   ${text(51,65,pad(n+1),23,ink,700,'start')}${line('M91 47v22','var(--face-line,#52646d)',1.8)}
   ${text(109,65,labels[n],23,paper,600,'start')}${line('M50 82H350','var(--face-line,#47555c)',1)}
   ${diagrams[n]()}
   ${range(8,j=>`<rect x="${48+j*18}" y="358" width="12" height="5" rx="1.5" fill="${j<=n?ink:'var(--face-off,#516167)'}"/>`)}
   ${text(351,365,'V8   /   '+data[n][1],13,ink,600,'end')}${screws}${pins}
 </svg></div>`;
}
