// Short, optional checks replace typing with a single choice and an explanation.
const checks=[
 [1,
  ['A pixel starts at [24, 126, 210, 128]. Which values make its negative?',
   ['[231, 129, 45, 127]','[231, 129, 45, 128]','[24, 126, 210, 127]'],
   'Subtract each color from 255. Keep the last number, 128, because it controls opacity.',
   'Only the first three numbers describe color. What should happen to the fourth?'],
  ['Փիքսելի արժեքներն են [24, 126, 210, 128]։ Ո՞րն է դրա նեգատիվը։',
   ['[231, 129, 45, 127]','[231, 129, 45, 128]','[24, 126, 210, 127]'],
   'Յուրաքանչյուր գույնի արժեքը հանում ենք 255-ից։ Վերջին թիվը՝ 128-ը, չենք փոխում, քանի որ այն որոշում է անթափանցությունը։',
   'Գույնը նկարագրում են միայն առաջին երեք թվերը։ Ի՞նչ պետք է անել չորրորդի հետ։']],
 [0,
  ['A photo editor has twelve filters. You use only one. What can help the first photo appear sooner?',
   ['Delay work on unused filters','Optimize all twelve filters first'],
   'The editor can become usable sooner if the engine postpones work on functions it may never call.',
   'Think about how long you would wait for the eleven filters you never use.'],
  ['Խմբագրիչը տասներկու ֆիլտր ունի։ Օգտագործում ես միայն մեկը։ Ինչպե՞ս կարելի է ավելի շուտ ցուցադրել առաջին նկարը։',
   ['Հետաձգել մյուս ֆիլտրերի մշակումը','Նախ օպտիմալացնել բոլոր ֆիլտրերը'],
   'Ծրագիրն ավելի շուտ պատրաստ կլինի, եթե շարժիչը հետաձգի այն ֆունկցիաների մշակումը, որոնք գուցե երբեք չկանչվեն։',
   'Մտածիր՝ որքան ժամանակ կծախսվի մյուս տասնմեկ ֆիլտրերի վրա։']],
 [2,
  ['A line break comes right after return. What does the function give back?',
   ['231','0','undefined'],
   'The return statement ends at the line break. The value becomes zero only when the program stores it in the clamped byte array.',
   'Separate the function’s return value from what the image buffer eventually stores.'],
  ['return-ից անմիջապես հետո տողադարձ կա։ Ի՞նչ է վերադարձնում ֆունկցիան։',
   ['231','0','undefined'],
   'Տողադարձն ավարտում է return հրամանը։ Արժեքը զրո է դառնում միայն Uint8ClampedArray-ում գրանցվելիս։',
   'Տարբերիր ֆունկցիայի վերադարձրած արժեքն ու բուֆերում գրանցված թիվը։']],
 [1,
  ['Ignition loads 24 into the accumulator. Where did it put 255 in our example?',
   ['In a second pixel','In register r0','In the alpha channel'],
   'Star0 saved 255 in r0. The subtraction can now use both 255 and 24.',
   'The Star0 instruction saved a temporary number before the next load.'],
  ['Ignition-ը 24-ը բեռնում է accumulator-ի մեջ։ Մեր օրինակում որտե՞ղ է պահվել 255-ը։',
   ['Մեկ այլ փիքսելում','r0 ռեգիստրում','Alpha ալիքում'],
   'Star0 հրամանը 255-ը պահել է r0-ում։ Այժմ հանման համար հասանելի են թե՛ 255-ը, թե՛ 24-ը։',
   'Հաջորդ թիվը բեռնելուց առաջ Star0 հրամանը ժամանակավորապես պահել էր առաջին թիվը։']],
 [0,
  ['You change the original image. Which preview shows the new red value immediately?',
   ['A view made with subarray','A copy made with slice'],
   'The view reads the same bytes as the original. The copy has its own storage.',
   'Which operation shares the original buffer instead of allocating separate bytes?'],
  ['Փոխում ես սկզբնական նկարը։ Ո՞ր մանրապատկերում անմիջապես կերևա կարմիրի նոր արժեքը։',
   ['subarray-ով ստացված տեսքում','slice-ով ստացված պատճենում'],
   'Տեսքն ու բնօրինակը կարդում են նույն բայթերը։ Պատճենն ունի առանձին հիշողություն։',
   'Ո՞ր գործողությունն է օգտագործում նույն բուֆերը՝ առանց նոր բայթեր հատկացնելու։']],
 [1,
  ['The filter receives “24” as text. What is the result of subtracting it from 255?',
   ['NaN','231','The text “25524”'],
   'Subtraction converts “24” to a number. A shortcut for numbers can fail its check even when the final answer stays the same.',
   'Subtraction asks JavaScript for numeric values. Can the string “24” become a number?'],
  ['Ֆիլտրը «24»-ը ստանում է որպես տեքստ։ Ի՞նչ արդյունք կստանանք՝ այն 255-ից հանելով։',
   ['NaN','231','«25524» տեքստը'],
   'Հանման ժամանակ «24»-ը դառնում է թիվ։ Թվերի համար նախատեսված ստուգումը կարող է ձախողվել, թեև վերջնական պատասխանը նույնն է։',
   'Հանում կատարելու համար JavaScript-ին թվեր են պետք։ Հնարավո՞ր է «24»-ը դարձնել թիվ։']],
 [2,
  ['Two objects point to each other. No live root can reach either one. What happens now?',
   ['They must stay in memory forever','They disappear immediately','The collector can reclaim them later'],
   'A cycle alone cannot keep the objects alive. V8 decides when to reclaim their space.',
   'Look for a path from a live root. Losing the last path makes collection possible, but the timing can vary.'],
  ['Երկու օբյեկտ հղվում են միմյանց։ Ոչ մի գործող արմատից դրանց հասնել հնարավոր չէ։ Հիմա ի՞նչ կլինի։',
   ['Դրանք ընդմիշտ կմնան հիշողության մեջ','Դրանք անմիջապես կանհետանան','Հավաքիչը կարող է ավելի ուշ ազատել դրանց տեղը'],
   'Միայն շրջանաձև հղումները բավարար չեն օբյեկտները պահելու համար։ V8-ն է որոշում՝ երբ ազատել հիշողությունը։',
   'Փնտրիր գործող արմատից եկող ճանապարհ։ Երբ վերջին ճանապարհը կտրվում է, հիշողությունը կարելի է ազատել, բայց դա կարող է տեղի ունենալ ավելի ուշ։']]
];
checks.forEach(([right,en,arm],i)=>{
 const card=document.createElement('section');
 card.className='check';
 card.innerHTML='<div class="eyeline"></div><h3 id="q'+i+'"></h3><div role="group" aria-labelledby="q'+i+'"></div><p aria-live="polite"></p>';
 const choices=card.querySelector('[role=group]'),feedback=card.querySelector('p');
 const buttons=en[1].map((_,j)=>{
   const b=document.createElement('button');choices.append(b);
   b.onclick=()=>{
    chosen=j;render();
    bookMotion.appear(feedback);
   };
   return b;
 });
 let chosen=-1;
 function render(){
   const [question,answers,why,hint]=localText(en,arm);
   card.querySelector('.eyeline').textContent=localText('Quick check','Ստուգիր գիտելիքներդ');
   card.querySelector('h3').textContent=question;
   buttons.forEach((b,j)=>{
    b.setAttribute('aria-pressed',String(j===chosen));
    b.innerHTML='<span>'+(chosen===j&&j===right?icon('check'):'ABC'[j])+'</span>'+answers[j];
   });
   const solved=chosen===right;
   card.classList.toggle('correct',solved);
   feedback.textContent=chosen<0?'':solved?localText('Correct. ','Ճիշտ է։ ')+why:localText('Try again. ','Փորձիր նորից։ ')+hint;
 }
 courseLanguage.onChange(render);
 chapters[i].querySelector('footer').before(card);
});
