import assert from 'node:assert/strict';
import {SHADOW_DEFAULTS,projectPoint,footShadowGeometry,shadowEnabled,paintShadows} from '../js/shadow.js';
import {M4,partMatrices,proportions,bentLimbMatrix,jointAngle} from '../js/renderer.js';
import {presets,makePreset} from '../js/presets.js';
assert.equal(shadowEnabled(SHADOW_DEFAULTS),false);
assert.equal(shadowEnabled({...SHADOW_DEFAULTS,dropShadow:true}),true);
assert.equal(shadowEnabled({...SHADOW_DEFAULTS,groundShadow:true,groundOpacity:0}),false);
assert.deepEqual(projectPoint(M4.id(),M4.id(),[0,0,0],512,512),[256,256]);
for(const bodyType of ['chibi','normal'])for(const {id} of presets){
  const {pose,offsets,joints}=makePreset(id), c={bodyType,arm:'classic',yaw:25,camPitch:10,...joints,joints:joints.enabled};
  const m=proportions(c), D=m.height/2/Math.tan(Math.PI/20)/.65;
  const pv=M4.mul(M4.persp(Math.PI/10,1,D-20,D+20),M4.t(0,-m.height/2,-D));
  const mats=partMatrices(c,pose,offsets), feet=['legR','legL'].map(name=>bentLimbMatrix(mats[name],name,jointAngle(c,name),m));
  const a=footShadowGeometry(pv,feet,512,512), b=footShadowGeometry(pv,feet,2048,2048);
  assert.ok(a&&Object.values(a).every(Number.isFinite));
  for(const key of Object.keys(a))assert.ok(Math.abs(a[key]*4-b[key])<1e-8);
}
const calls=[];const ctx={clearRect:(...a)=>calls.push(['clear',...a]),save(){},restore(){},translate(){},scale(){},createRadialGradient(){return {addColorStop(){}}},fillRect(){calls.push(['ground'])},drawImage(){calls.push(['character',this.shadowOffsetX,this.shadowBlur])}};
paintShadows(ctx,{width:1024,height:1024},{...SHADOW_DEFAULTS,dropShadow:true,groundShadow:true},{x:100,y:100,rx:20,ry:5});
assert.deepEqual(calls,[['clear',0,0,1024,1024],['ground'],['character',10,12]]);
console.log('PASS shadow switches, projected feet for 120 poses/body combinations, output scaling and compositing order');
