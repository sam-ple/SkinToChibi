// Experimental Figura export. Geometry is derived from the existing neutral SkinToChibi rig.
import {partMatrices} from '../js/renderer.js';
const defs = aw => [
 ['head','Head',[8,8,8],[0,0],[32,0]],
 ['body','Body',[8,12,4],[16,16],[16,32]],
 ['armR','RightArm',[aw,12,4],[40,16],[40,32]],
 ['armL','LeftArm',[aw,12,4],[32,48],[48,48]],
 ['legR','RightLeg',[4,12,4],[0,16],[0,32]],
 ['legL','LeftLeg',[4,12,4],[16,48],[0,48]],
];
const round=x=>Math.round(x*100000)/100000;
const bb=([x,y,z])=>[-x,y,-z].map(round);
const transform=(m,v)=>[0,1,2].map(i=>m[i]*v[0]+m[i+4]*v[1]+m[i+8]*v[2]+m[i+12]);
function faces([u,v],[w,h,d],r){
 const uv={north:[u+d,v+d,u+d+w,v+d+h],south:[u+2*d+w,v+d,u+2*d+2*w,v+d+h],east:[u,v+d,u+d,v+d+h],west:[u+d+w,v+d,u+2*d+w,v+d+h],up:[u+d,v,u+d+w,v+d],down:[u+d+w,v+d,u+d+2*w,v]};
 return Object.fromEntries(Object.entries(uv).map(([side,coords])=>[side,{uv:coords.map(x=>x*r),texture:0}]));
}
export function buildModel({skin,arm='classic',width=64}){
 if(!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(skin)||![64,128].includes(width)||!['classic','slim'].includes(arm))throw Error('Invalid model input');
 const aw=arm==='slim'?3:4, neutral={bodyType:'chibi',arm,yaw:0,camPitch:0}, mats=partMatrices(neutral);
 let seq=0;const uid=()=>`00000000-0000-4000-8000-${(++seq).toString(16).padStart(12,'0')}`;
 const elements=[],outliner=[];const textureId=uid();
 const group=(name,origin,children=[])=>({name,origin,rotation:[0,0,0],uuid:uid(),export:true,isOpen:true,visibility:true,children});
 for(const [key,name,tex,base,outer] of defs(aw)){
   const m=mats[key], joint=[0,key==='head'?-4:key==='body'?-6:key.startsWith('arm')?4:6,0];
   // The renderer offsets the head/arms slightly for depth separation. The
   // joint itself must stay at the rotation center, not at the shifted mesh.
   const aJoint=transform(m,joint), flipped=partMatrices(neutral,{[key]:[180,0,0]});
   const bJoint=transform(flipped[key],joint);
   const origin=bb(aJoint.map((x,i)=>(x+bJoint[i])/2));
   // A flat, slightly offset outer shell matches the original rig's zero-relief mode.
   const g=group(name,origin);
   for(const [label,uv,inflate] of [['Base',base,0],['Layer',outer,.02]]){
     const a=bb(transform(m,tex.map(x=>-x/2-inflate))),b=bb(transform(m,tex.map(x=>x/2+inflate)));
     const id=uid();elements.push({name:label,type:'cube',uuid:id,from:a.map((x,i)=>Math.min(x,b[i])),to:a.map((x,i)=>Math.max(x,b[i])),origin,rotation:[0,0,0],autouv:0,box_uv:false,visibility:true,export:true,faces:faces(uv,tex,width/64)});g.children.push(id);
   }
   if(key.startsWith('arm')){
     const hand=bb(transform(m,[0,-6,1]));g.children.push(group(name==='RightArm'?'RightItemPivot':'LeftItemPivot',hand));
   }
   outliner.push(g);
 }
 return {meta:{format_version:'4.10',model_format:'free',box_uv:false},name:'SkinToChibi 2.4',model_identifier:'',visible_box:[1,1,0],variable_placeholders:'',resolution:{width,height:width},elements,outliner,textures:[{name:'skin.png',id:'0',uuid:textureId,source:skin,path:'',relative_path:'skin.png',folder:'',namespace:'',mode:'bitmap',render_mode:'default',render_sides:'auto',frame_time:1,frame_order_type:'loop',frame_order:'',frame_interpolate:false,visible:true,saved:true,internal:true,width,height:width,uv_width:width,uv_height:width}]};
}
// Minimal ZIP (STORE), no remote libraries or server-side processing.
const enc=new TextEncoder();
export function crc32(data){let c=0xffffffff;for(const b of data){c^=b;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
export function zipFiles(files){
 const chunks=[],central=[];let offset=0,centralSize=0;
 const hdr=(size)=>{const b=new Uint8Array(size),v=new DataView(b.buffer);return {b,u16:(p,n)=>v.setUint16(p,n,true),u32:(p,n)=>v.setUint32(p,n,true)}};
 for(const [name,value] of Object.entries(files)){
   const n=enc.encode(name),data=typeof value==='string'?enc.encode(value):value,crc=crc32(data),l=hdr(30),c=hdr(46);
   l.u32(0,0x04034b50);l.u16(4,20);l.u16(6,0x800);l.u16(12,0x21);l.u32(14,crc);l.u32(18,data.length);l.u32(22,data.length);l.u16(26,n.length);
   c.u32(0,0x02014b50);c.u16(4,20);c.u16(6,20);c.u16(8,0x800);c.u16(14,0x21);c.u32(16,crc);c.u32(20,data.length);c.u32(24,data.length);c.u16(28,n.length);c.u32(42,offset);
   chunks.push(l.b,n,data);central.push(c.b,n);offset+=30+n.length+data.length;centralSize+=46+n.length;
 }
 const e=hdr(22),count=Object.keys(files).length;e.u32(0,0x06054b50);e.u16(8,count);e.u16(10,count);e.u32(12,centralSize);e.u32(16,offset);
 const out=new Uint8Array(offset+centralSize+22);let pos=0;for(const b of [...chunks,...central,e.b]){out.set(b,pos);pos+=b.length;}return out;
}
export const LUA=`-- SkinToChibi Avatar experimental build\n-- Vanilla player appearance is replaced; gameplay hitbox is unchanged.\nvanilla_model.PLAYER:setVisible(false)\n-- Armor does not fit the chibi geometry yet. Hide only its rendering for this prototype.\nvanilla_model.ARMOR:setVisible(false)\n-- Remove or adjust this line during armor compatibility tests.\n`;
export function avatarFiles(model){return {'SkinToChibi/avatar.json':JSON.stringify({name:'SkinToChibi 2.4 (Test)',authors:['SkinToChibi'],description:'Experimental 2.4-head avatar; armor rendering disabled.'}), 'SkinToChibi/model.bbmodel':JSON.stringify(model),'SkinToChibi/script.lua':LUA};}
