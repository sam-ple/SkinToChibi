// Screen-space shadows: render behind the already outlined character.
export const SHADOW_DEFAULTS = Object.freeze({dropShadow:false,dropOpacity:35,dropDistance:5,dropBlur:6,dropDirection:"downRight",groundShadow:false,groundOpacity:25});
// Distances are measured along each axis, retaining the v0.0.12 default offset.
export const SHADOW_PRESETS=Object.freeze({
  none:Object.freeze({dropShadow:false}),
  soft:Object.freeze({dropShadow:true,dropOpacity:30,dropDistance:5,dropBlur:12}),
  crisp:Object.freeze({dropShadow:true,dropOpacity:65,dropDistance:8,dropBlur:2}),
});
export const SHADOW_DIRECTIONS=Object.freeze({
  downRight:Object.freeze([1,1]),downLeft:Object.freeze([-1,1]),
  upRight:Object.freeze([1,-1]),upLeft:Object.freeze([-1,-1]),
});
export function activeShadowPreset(c){
  if(!c.dropShadow)return 'none';
  return ['soft','crisp'].find(id=>Object.entries(SHADOW_PRESETS[id]).every(([key,value])=>c[key]===value))||'custom';
}
export function shadowOffset(c,w,h){
  const [x,y]=Object.hasOwn(SHADOW_DIRECTIONS,c.dropDirection)?SHADOW_DIRECTIONS[c.dropDirection]:SHADOW_DIRECTIONS.downRight;
  const d=clamp(c.dropDistance,0,20)*Math.min(w,h)/512;
  return [x*d,y*d];
}
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const transform=(m,v)=>[0,1,2,3].map(i=>m[i]*v[0]+m[i+4]*v[1]+m[i+8]*v[2]+m[i+12]*v[3]);
export function projectPoint(pv,mat,point,w,h){
  const [x,y,,z]=transform(pv,transform(mat,[...point,1]));
  if(!(z>0)||![x,y,z].every(Number.isFinite))return null;
  return [(x/z+1)*w/2,(1-y/z)*h/2];
}
// Approximate a soft 2D contact shadow using the two projected soles.
// The ellipse follows the pose, including knee bends and per-limb translation.
export function footShadowGeometry(pv,feet,w,h){
  const pts=feet.flatMap(mat=>[-2,2].flatMap(x=>[-2,2].map(z=>projectPoint(pv,mat,[x,-6,z],w,h)))).filter(Boolean);
  if(!pts.length)return null;
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const s=Math.min(w,h)/512;
  const left=Math.min(...xs),right=Math.max(...xs),bottom=Math.max(...ys);
  const rx=clamp((right-left)/2+8*s,8*s,Math.max(w,h));
  return {x:(left+right)/2,y:bottom+1.5*s,rx,ry:Math.max(3*s,Math.min(rx*.24,16*s))};
}
export function shadowEnabled(c){return Boolean((c.dropShadow&&c.dropOpacity>0)||(c.groundShadow&&c.groundOpacity>0));}
export function paintShadows(ctx,source,c,ground){
  const w=source.width,h=source.height,s=Math.min(w,h)/512;
  ctx.clearRect(0,0,w,h);
  if(c.groundShadow&&c.groundOpacity>0&&ground){
    const {x,y,rx,ry}=ground;
    ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    const opacity=clamp(c.groundOpacity,0,100)/100;
    g.addColorStop(0,`rgba(0,0,0,${opacity})`);g.addColorStop(.45,`rgba(0,0,0,${opacity*.65})`);g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  ctx.save();
  if(c.dropShadow&&c.dropOpacity>0){
    ctx.shadowColor=`rgba(0,0,0,${clamp(c.dropOpacity,0,100)/100})`;
    ctx.shadowBlur=clamp(c.dropBlur,0,20)*s;
    [ctx.shadowOffsetX,ctx.shadowOffsetY]=shadowOffset(c,w,h);
  }
  ctx.drawImage(source,0,0);ctx.restore();
}
