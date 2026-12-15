// Scale continuously relative to the initial two-finger distance. Once a
// gesture becomes multi-touch, consume it until all fingers have lifted.
export function createPreviewPinch({onStart=()=>{},onScale=()=>{}}={}) {
  const points=new Map();
  let multi=false,initial=0,blocked=false;
  const distance=()=>{const [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y);};
  function reset(){points.clear();multi=false;initial=0;blocked=false;}
  function down(id,x,y){
    points.set(id,{x,y});
    if(points.size===2&&!multi){multi=true;initial=Math.max(1,distance());onStart();}
    if(points.size>2)blocked=true;
    return multi;
  }
  function move(id,x,y){
    if(!points.has(id))return false;
    points.set(id,{x,y});
    if(multi&&!blocked&&points.size===2)onScale(distance()/initial);
    return multi;
  }
  function end(id){
    if(!points.has(id))return false;
    const consumed=multi;points.delete(id);
    if(!points.size)reset();else if(multi)blocked=true;
    return consumed;
  }
  return {down,move,end,reset};
}
// Camera y measures the bottom of the model's nominal height. Keep its
// nominal center (y - size/2) stationary while changing its scale.
export function scaleCamera(start,ratio){
  const size=Math.max(15,Math.min(140,Math.round(start.size*ratio)));
  return {size,y:Math.max(0,Math.min(170,start.y+(size-start.size)/2))};
}
export function mountCharacterPinch(stage,callbacks){
  const pinch=createPreviewPinch(callbacks);
  for(const [type,handle] of Object.entries({
    pointerdown:e=>pinch.down(e.pointerId,e.clientX,e.clientY),
    pointermove:e=>pinch.move(e.pointerId,e.clientX,e.clientY),
    pointerup:e=>pinch.end(e.pointerId),pointercancel:e=>pinch.end(e.pointerId),
    lostpointercapture:e=>pinch.end(e.pointerId)
  })) stage.addEventListener(type,e=>{
    if(e.pointerType!=='touch')return;
    if(handle(e)){if(e.cancelable)e.preventDefault();e.stopPropagation();}
  },{capture:true,passive:false});
  return pinch;
}
