// Experimental CPM project writer (version 1). Runtime model/skin encoding is
// deliberately left to the official CPM editor. No server or external library.
import {zipFiles} from './export.mjs';
const vec=([x,y,z])=>({x,y,z});
const sub=(a,b)=>a.map((x,i)=>Math.round((x-b[i])*100000)/100000);
const zero=()=>vec([0,0,0]), one=()=>vec([1,1,1]);
const point=([x,y,z])=>[-x,24-y,z];
// Minecraft player pivots in CPM model coordinates, y measured downward.
const roots={Head:['head',[0,0,0]],Body:['body',[0,0,0]],RightArm:['right_arm',[-5,2,0]],LeftArm:['left_arm',[5,2,0]],RightLeg:['right_leg',[-1.9,12,0]],LeftLeg:['left_leg',[1.9,12,0]]};
export function cpmConfig(model){
 const byId=new Map(model.elements.map(e=>[e.uuid,e]));
 let next=100;
 const elements=model.outliner.map(g=>{
   const [id,vanilla]=roots[g.name], pivot=point(g.origin);
   const children=g.children.filter(x=>typeof x==='string').map(x=>{
     const e=byId.get(x), a=point(e.from), b=point(e.to), lo=a.map((v,i)=>Math.min(v,b[i])), hi=a.map((v,i)=>Math.max(v,b[i]));
     const faceUV={};
     for(const [side,f] of Object.entries(e.faces)){
       // Conversion changes X handedness. CPM stores UV bounds and a separate rotation.
       const d=side==='east'?'west':side==='west'?'east':side;
       const [sx,sy,ex,ey]=f.uv;
       faceUV[d]={sx:Math.round(sx),sy:Math.round(sy),ex:Math.round(ex),ey:Math.round(ey),rot:side==='up'||side==='down'?'180':'0'};
     }
     return {name:e.name,storeID:next++,show:true,texture:true,textureSize:1,u:0,v:0,mcScale:0,nameColor:0,color:'ffffff',mirror:false,glow:false,recolor:false,hidden:false,singleTex:false,extrude:false,locked:false,offset:vec(sub(lo,pivot)),pos:zero(),rotation:zero(),size:vec(sub(hi,lo)),rscale:one(),scale:one(),faceUV,children:[]};
   });
   return {id,show:false,pos:vec(sub(pivot,vanilla)),rotation:zero(),children};
 });
 return {version:1,skinSize:{x:model.resolution.width,y:model.resolution.height},elements};
}
export function cpmFiles(model){
 const uri=model.textures[0].source;
 if(!uri.startsWith('data:image/png;base64,'))throw Error('Missing skin');
 const bytes=Uint8Array.from(atob(uri.split(',')[1]),c=>c.charCodeAt(0));
 return {'config.json':JSON.stringify(cpmConfig(model)),'skin.png':bytes,'description.json':JSON.stringify({name:'SkinToChibi 2.4 (Test)',desc:'Experimental CPM project; validate in editor before exporting.'})};
}
export function cpmProject(model){return zipFiles(cpmFiles(model));}
