// Printed on the reverse face of each hinged board.
function plateDiagram(i){
 const ink=data[i][2];
 const word=(x,y,s,size=22,c='#f8f0df',weight=550)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${c}" font-weight="${weight}">${s}</text>`;
 const path=(d,c=ink,extra='')=>`<path fill="none" d="${d}" stroke="${c}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
 const box=(x,y,w,h,s,c=ink)=>`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="9" stroke="${c}" stroke-width="2" fill="#152025"/>`+word(x,y+8,s,25,c,630);
 const dot=(x,y,r=6,c=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const arrow=(x,y,end)=>path('M'+x+' '+y+'H'+end+'m-10 -7 10 7-10 7');
 const plots=[
  ()=>path('M200 120V272','#536165')+path('M200 120V272',ink,'class="flow"')+box(200,106,165,50,'Click')+box(200,197,218,55,'V8 runs invert')+box(200,288,170,50,'New pixel'),
  ()=>path('M70 200H330')+range(3,n=>dot(70+n*130,200,9)+word(70+n*130,170,[2008,2017,2023][n],28,ink,720)+word(70+n*130,244,['Launch','Ignition','Maglev'][n],23))+word(200,306,'Chrome milestones',20,'#bac6c9'),
  ()=>path('M200 113V207M200 212V228Q200 244 184 244H119Q103 244 103 260V283M200 212V228Q200 244 216 244H281Q297 244 297 260V283')+box(200,109,156,49,'return')+box(200,192,78,53,'−')+box(103,291,105,54,'255')+box(297,291,105,54,'value'),
  ()=>word(200,133,'Red channel',25)+word(200,200,'255 − 24',51,ink,600)+path('M92 222H308')+word(200,294,'231',65,'#fff6e4',700),
  ()=>box(105,129,141,62,'Image')+box(295,129,141,62,'Preview')+path('M105 162V187Q105 203 121 203H279Q295 203 295 187V162M200 203V248m-7 -10 7 10 7-10')+box(200,282,228,52,'Shared buffer'),
  ()=>word(200,109,'Input type',24)+box(102,198,124,60,'24')+arrow(172,198,217)+box(296,198,139,60,'Number')+box(102,284,124,60,'“24”','#ffdba2')+arrow(172,284,217)+box(296,284,139,60,'String','#ffdba2'),
  ()=>box(200,111,148,46,'History')+path('M200 135V162')+box(200,188,149,48,'Preview')+path('M200 212V277',ink,'stroke-dasharray="6 10"')+path('M190 236L210 256M210 236L190 256','#ff9567')+box(200,303,159,48,'Old photo','#a0a8a8'),
  ()=>word(200,119,'Swap channels',25)+range(3,j=>{const x=87+j*113,colors=['#ff826e','#94d488','#76bfff'];return path('M'+x+' 193L'+(400-x)+' 255',colors[j])+box(x,166,68,52,'RGB'[j],colors[j])+box(x,282,68,52,'BGR'[j],colors[2-j])})
 ];
 return `<div class="reverse" style="--lit:${ink}"><svg viewBox="0 0 400 400">
 <path d="M30 61H370M30 338H370" stroke="${ink}" stroke-opacity=".48"/>
 ${word(200,43,'0'+(i+1)+'   /   '+data[i][1],19,ink,650)}
 ${plots[i]()}
 ${range(4,n=>dot(n%2?374:26,n>1?374:26,8,'#647078')+dot(n%2?374:26,n>1?374:26,5,'#151a1d'))}
 ${range(8,n=>`<rect x="${117+n*21}" y="357" width="13" height="5" rx="1" fill="${n<=i?ink:'#47515a'}"/>`)}
 </svg></div>`;
}
