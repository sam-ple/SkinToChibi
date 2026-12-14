import assert from 'node:assert/strict';
import {SHADOW_DEFAULTS,SHADOW_PRESETS,SHADOW_DIRECTIONS,activeShadowPreset,shadowOffset,projectPoint,footShadowGeometry,shadowEnabled,paintShadows} from '../js/shadow.js';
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

assert.equal(activeShadowPreset(SHADOW_DEFAULTS),'none');
assert.equal(activeShadowPreset({...SHADOW_DEFAULTS,dropShadow:true}),'custom');
assert.deepEqual(Object.keys(SHADOW_PRESETS),['none','soft']);
assert.equal(activeShadowPreset({...SHADOW_DEFAULTS,dropShadow:true,dropOpacity:65,dropDistance:8,dropBlur:2}),'custom');
for(const id of ['soft']){
  const c={...SHADOW_DEFAULTS,groundShadow:true,groundOpacity:45,dropDirection:'upLeft',...SHADOW_PRESETS[id]};
  assert.equal(activeShadowPreset(c),id);
  assert.equal(activeShadowPreset({...c,dropBlur:c.dropBlur+1}),'custom');
  assert.equal(c.groundShadow,true);assert.equal(c.groundOpacity,45);assert.equal(c.dropDirection,'upLeft');
  const disabled={...c,...SHADOW_PRESETS.none};
  assert.equal(activeShadowPreset(disabled),'none');assert.equal(disabled.dropOpacity,c.dropOpacity);assert.equal(disabled.dropDirection,c.dropDirection);
}
for(const [id,[x,y]] of Object.entries(SHADOW_DIRECTIONS))for(const n of [512,1024,2048]){
  const c={...SHADOW_DEFAULTS,dropShadow:true,dropDirection:id};
  const d=5*n/512;
  assert.deepEqual(shadowOffset(c,n,n),[x*d,y*d]);
  calls.length=0;ctx.drawImage=function(){calls.push(['offset',this.shadowOffsetX,this.shadowOffsetY,this.shadowBlur])};
  paintShadows(ctx,{width:n,height:n},c,null);
  assert.deepEqual(calls,[['clear',0,0,n,n],['offset',x*d,y*d,6*n/512]]);
}
assert.deepEqual(shadowOffset({...SHADOW_DEFAULTS,dropDirection:'invalid'},512,512),[5,5]);
console.log('PASS presets, custom state, direction preservation and four directions at three output sizes');
