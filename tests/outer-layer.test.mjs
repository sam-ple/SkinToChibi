import assert from 'node:assert/strict';
import { SkinRig } from '../js/renderer.js';
function mesh(arm,res,thick,overlay=true,layer3d=true,joints=false,opaque=true){
 const r=Object.create(SkinRig.prototype);r.gl={deleteBuffer(){}};r.makeBuf=out=>({buf:out,count:out.length/8});r.res=res;r.pixels=new Uint8Array(res*res*4).fill(opaque?255:0);r.cfg={arm,overlay,layer3d,thick,joints};r.buildMeshes();return r.parts;
}
function maxX(part){return Math.max(...part.buf.filter((_,i)=>i%8===0));}
for(const arm of ['classic','slim'])for(const res of [64,128])for(const joints of [false,true]){
 const zero=mesh(arm,res,0,true,true,joints),base=mesh(arm,res,0,false,true,joints),three=mesh(arm,res,3,true,true,joints),flat=mesh(arm,res,0,true,false,joints);
 assert.ok(Math.abs(maxX(zero.head)-4.02)<1e-9);assert.equal(maxX(base.head),4);assert.ok(Math.abs(maxX(three.head)-4.3)<1e-9);assert.equal(maxX(flat.head),4.5);
 assert.ok(zero.head.count>base.head.count);assert.ok(three.head.count>zero.head.count);
 for(const p of Object.values(zero))assert.ok(p.buf.every(Number.isFinite));
 const missing=mesh(arm,res,undefined,true,true,joints);assert.deepEqual(zero.head.buf,missing.head.buf);
}
console.log('PASS zero relief, retained outer texture mesh, positive thickness, flat shell, both arm models, resolutions and joints');
