// Keep the reader, diagrams, form controls and board positions mounted on a switch.
const courseLanguage=(()=>{
 let active=false;
 const listeners=[];
 const pick=(english,armenian)=>active?armenian:english;
 function change(armenian){
   if(active===armenian)return;
   const line=scrollY+readingLine();
   const anchor=geometry?.blocks.find(r=>r.top<=line&&r.bottom>line);
   if(anchor&&anchor.el.id!=='cover')levelAnchor={el:anchor.el,y:anchor.top-scrollY};
   active=armenian;
   document.documentElement.lang=active?'hy':'en';
   for(const fn of listeners)fn(active);
   invalidateLayout();
 }
 return {pick,change,get armenian(){return active},onChange(fn){listeners.push(fn)}};
})();
const localText=courseLanguage.pick;
