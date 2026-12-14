import assert from 'node:assert/strict';
import {VIEW_PRESETS,activeView,mirrorPose,oppositePart} from '../js/pose-tools.js';
import {presets,makePreset,parts} from '../js/presets.js';
import {M4,partMatrices,bentLimbMatrix,jointAngle,proportions} from '../js/renderer.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const compare=(a,b)=>a.forEach((v,i)=>near(v,b[i]));
const S=M4.s(-1,1,1);
assert.equal(VIEW_PRESETS.length,6);
for(const v of VIEW_PRESETS)assert.equal(activeView(v),v.id);
assert.equal(activeView({yaw:-180,camPitch:0}),'viewBack');
assert.equal(activeView({yaw:20,camPitch:10}),null);
// Normal of the visible side points towards +Z in each orthogonal view.
const normals={viewFront:[0,0,1],viewBack:[0,0,-1],viewRight:[-1,0,0],viewLeft:[1,0,0],viewTop:[0,1,0]};
for(const v of VIEW_PRESETS){if(!normals[v.id])continue;const m=M4.chain(M4.rx(v.camPitch),M4.ry(v.yaw));const n=normals[v.id];compare([0,1,2].map(i=>m[i]*n[0]+m[i+4]*n[1]+m[i+8]*n[2]),[0,0,1]);}
for(const {id} of presets){
  const original=makePreset(id);
  // Exercise arbitrary translations as well as the saved pose data.
  for(const [i,p] of parts.entries()) original.offsets[p]=[i/3,-i/5,i/7];
  const mirrored=mirrorPose(original.pose,original.offsets,original.joints);
  assert.deepEqual(mirrorPose(mirrored.pose,mirrored.offsets,mirrored.joints),original);
  for(const arm of ['classic','slim'])for(const bodyType of ['chibi','normal']){
    const cfg={arm,bodyType,yaw:0,camPitch:0};
    const ca={...cfg,...original.joints,joints:original.joints.enabled},cb={...cfg,...mirrored.joints,joints:mirrored.joints.enabled};
    const a=partMatrices(ca,original.pose,original.offsets),b=partMatrices(cb,mirrored.pose,mirrored.offsets);
    for(const part of parts){
      const src=oppositePart(part);
      compare(b[part],M4.chain(S,a[src],S));
      if(/^(arm|leg)/.test(part)){
        const x=bentLimbMatrix(a[src],src,jointAngle(ca,src),proportions(ca));
        const y=bentLimbMatrix(b[part],part,jointAngle(cb,part),proportions(cb));
        compare(y,M4.chain(S,x,S));
      }
    }
  }
}
console.log('6 camera presets and mirrored matrices/joints for all 60 poses, both proportions and arm models passed');
