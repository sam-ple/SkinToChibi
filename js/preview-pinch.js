// Detect one deliberate pinch per gesture. A multi-touch session stays consumed
// until all fingers lift, so a remaining finger cannot move/rotate the model.
export function createPreviewPinch({onStart=()=>{},onExpand=()=>{}}={}) {
  const points=new Map();
  let multi=false,initial=0,decided=false;
  const distance=()=>{const [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y);};
  function reset(){points.clear();multi=false;initial=0;decided=false;}
  function down(id,x,y){
    points.set(id,{x,y});
    if(points.size===2&&!multi){multi=true;initial=distance();onStart();}
    if(points.size>2)decided=true;
    return multi;
  }
  function move(id,x,y){
    if(!points.has(id))return false;
    points.set(id,{x,y});
    if(multi&&!decided&&points.size===2){
      const d=distance(),delta=d-initial,threshold=Math.max(12,initial*.15);
      if(Math.abs(delta)>=threshold){decided=true;onExpand(delta>0);}
    }
    return multi;
  }
  function end(id){
    if(!points.has(id))return false;
    const consumed=multi;points.delete(id);
    if(!points.size)reset();else if(multi)decided=true;
    return consumed;
  }
  return {down,move,end,reset};
}
