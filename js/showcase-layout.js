// Four fixed panels, proportional to the final square output.
export const DEFAULT_CUTS = Object.freeze([
  {view:'viewDiagonal',pose:'stand'},
  {view:'viewFront',pose:'stand'},
  {view:'viewBack',pose:'stand'},
  {view:'viewRight',pose:'stand'}
].map(Object.freeze));
export const freshCuts = () => DEFAULT_CUTS.map(c=>({...c}));
export function layout(n,count=4){
  if(![2,3,4].includes(count))throw new RangeError('Invalid cut count');
  const margin=Math.round(n*.018), gap=margin, height=n-margin*2;
  const mainWidth=Math.round((n-margin*2-gap)*(count===2?.5:.65)), rightX=margin+mainWidth+gap;
  const rightWidth=n-margin-rightX, rows=count-1,rowHeight=Math.floor((height-(rows-1)*gap)/rows);
  return [{x:margin,y:margin,w:mainWidth,h:height},...Array.from({length:rows},(_,i)=>({x:rightX,y:margin+i*(rowHeight+gap),w:rightWidth,h:i===rows-1?height-i*(rowHeight+gap):rowHeight}))];
}
// Fit the entire alpha bounds, including shadow, without stretching or cropping.
export function fit(bounds,box,padding=.06){
  const pad=Math.min(box.w,box.h)*padding;
  const scale=Math.min((box.w-2*pad)/bounds.width,(box.h-2*pad)/bounds.height);
  const w=bounds.width*scale,h=bounds.height*scale;
  return {x:box.x+(box.w-w)/2,y:box.y+(box.h-h)/2,w,h};
}
