import assert from 'node:assert/strict';
import {SkinRig,splitLimbMesh,bentLimbMatrix,jointAngle,pushBox,pushVoxelLayer,M4} from '../js/renderer.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const xyz=(m,v)=>[0,1,2].map(i=>m[i]*v[0]+m[i+4]*v[1]+m[i+8]*v[2]+m[i+12]);
const verts=a=>Array.from({length:a.length/8},(_,i)=>a.slice(i*8,i*8+8));
const defs=[['armR',4,[40,16],[40,32]],['armL',3,[32,48],[48,48]],['legR',4,[0,16],[0,32]],['legL',4,[16,48],[0,48]]];
for(const [name,w,uv,ov] of defs){
  const tex=[w,12,4],full=[];pushBox(full,tex,tex,...uv);
  for(const R of [1,2]){
    const mesh=full.slice();pushVoxelLayer(mesh,tex,...ov,()=>255,.3,[],R);
    const [upper,lower]=splitLimbMesh(mesh,tex,uv);
    for(const [i,half] of [upper,lower].entries()){
      const vs=verts(half);assert.ok(half.length%24===0);assert.ok(vs.every(v=>v.every(Number.isFinite)&&v[3]>=0&&v[3]<=1&&v[4]>=0&&v[4]<=1));
      assert.ok(vs.every(v=>i===0?v[1]>=0:v[1]<=0));
      assert.ok(vs.some(v=>v[1]===0));
      near((i===0?Math.max:Math.min)(...vs.map(v=>v[1])),(i===0?1:-1)*6.3);
    }
  }
  const [up,lo]=splitLimbMesh(full,tex,uv);
  near(Math.max(...verts(up).map(v=>v[1])),6);near(Math.min(...verts(lo).map(v=>v[1])),-6);
  // Clipped front sides meet at exactly the same UV midpoint of the original limb.
  const seam=verts(up).filter(v=>v[1]===0&&v[7]===1);assert.ok(seam.length>0);
  for(const v of seam)near(v[4],(uv[1]+4+6)/64);
  const arm=name.startsWith('arm'),sy=(arm?8:6)/12,sz=arm?.98:.97;
  const mat=M4.chain(M4.t(1,7,3),M4.ry(38),M4.rz(23),M4.s(1,sy,sz));
  for(const angle of [0,16,30,33,36,90,135]){
    const bent=bentLimbMatrix(mat,name,angle);
    // Both halves always share the same hinge center and entire hinge axis.
    for(const x of [-w/2,0,w/2])xyz(bent,[x,0,0]).forEach((v,i)=>near(v,xyz(mat,[x,0,0])[i]));
    const center=xyz(bent,[0,0,0]),end=xyz(bent,[0,-6,0]);near(Math.hypot(...end.map((v,i)=>v-center[i])),6*sy);
    if(angle===0)bent.forEach((v,i)=>near(v,mat[i]));
  }
  const simple=M4.s(1,sy,sz),end=xyz(bentLimbMatrix(simple,name,90),[0,-6,0]);assert.ok(arm?end[2]>0:end[2]<0);
}
assert.equal(jointAngle({joints:false,elbowR:80},'armR'),0);
assert.equal(jointAngle({joints:true,elbowR:80},'armR'),80);
assert.equal(jointAngle({joints:true,elbowR:200},'armR'),135);
// Build without GPU: compare original mesh buffers with joints on and off.
for(const arm of ['classic','slim'])for(const overlay of [false,true])for(const layer3d of [false,true])for(const res of [64,128]){
  const rig=Object.create(SkinRig.prototype);rig.gl={deleteBuffer(){}};rig.makeBuf=out=>({buf:out,count:out.length/8});rig.res=res;rig.pixels=new Uint8Array(res*res*4).fill(255);
  rig.cfg={arm,overlay,layer3d,thick:3,joints:false};rig.buildMeshes();const before=rig.parts;assert.equal(Object.keys(before).length,6);
  rig.cfg.joints=true;rig.buildMeshes();assert.equal(Object.keys(rig.parts).length,14);
  for(const name of Object.keys(before))assert.deepEqual(rig.parts[name].buf,before[name].buf);
}
console.log('PASS joint geometry, UV seam, hinge position/length, bend direction, intact original mesh, skin formats and overlay modes');
