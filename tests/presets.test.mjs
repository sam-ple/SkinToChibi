import assert from 'node:assert/strict';
import {presets,presetGroups,parts,base,zeroOffsets,defaultJoints,makePreset} from '../js/presets.js';
assert.equal(presets.length,60);
assert.equal(new Set(presets.map(p=>p.id)).size,60);
assert.equal(presetGroups.length,8);
const old={stand:{},wave:{armR:[130,0,-20],head:[0,-10,-8]},jump:{armR:[120,0,-20],armL:[120,0,20],legR:[30,0,-15],legL:[-25,0,15]},run:{body:[-12,0,0],armR:[45,0,-8],armL:[-45,0,8],legR:[-45,0,0],legL:[45,0,0]},sit:{legR:[90,0,-5],legL:[90,0,5],armR:[20,0,-8],armL:[20,0,8]},cheer:{armR:[165,0,-12],armL:[165,0,12]}};
for(const p of presets){
  assert.ok(p.ja&&p.en);
  const state=makePreset(p.id);
  assert.deepEqual(Object.keys(state.pose).sort(),parts.slice().sort());
  for(const v of Object.values(state.pose))assert.ok(v.length===3&&v.every(n=>Number.isFinite(n)&&n>=-180&&n<=180));
  for(const v of Object.values(state.offsets))assert.ok(v.length===3&&v.every(n=>Number.isFinite(n)&&n>=-12&&n<=12));
  for(const k of ['elbowR','elbowL','kneeR','kneeL'])assert.ok(state.joints[k]>=0&&state.joints[k]<=135);
  assert.equal(state.joints.enabled,Object.values(p.joints||{}).some(v=>v>0));
  if(Object.hasOwn(old,p.id))assert.deepEqual(state,{pose:{...base(),...old[p.id]},offsets:zeroOffsets(),joints:defaultJoints()});
  const fresh=makePreset(p.id);state.pose.head[0]=179;state.offsets.armR[1]=8;state.joints.elbowR=135;assert.deepEqual(makePreset(p.id),fresh);
}
assert.throws(()=>makePreset('unknown'));
assert.deepEqual(makePreset('stand').joints,defaultJoints());
console.log('PASS 60 unique bilingual presets, bounds, independent state, joint activation/reset, unchanged six original presets');
