import assert from 'node:assert/strict';
import { presets, makePreset, parts } from '../js/presets.js';
import { mirrorPose } from '../js/pose-tools.js';
import { serializePose, parsePose, POSE_FORMAT, POSE_VERSION, MAX_POSE_BYTES, poseFilename } from '../js/pose-file.js';

for(const {id} of presets){
  for(const p of [makePreset(id), (()=>{const p=makePreset(id);return mirrorPose(p.pose,p.offsets,p.joints)})()]){
    const text=serializePose(p,'テスト 🐱');
    const result=parsePose(text);
    assert.deepEqual(result,{format:POSE_FORMAT,version:POSE_VERSION,name:'テスト 🐱',...p});
    result.pose.head[0]=42;assert.notEqual(p.pose.head,result.pose.head);
    assert.equal(serializePose(p,'テスト 🐱'),text);
  }
}
const original=makePreset('stand');
for(const part of parts){original.pose[part]=[-180,0,180];original.offsets[part]=[-12,0.1,12];}
original.joints={enabled:false,elbowR:135,elbowL:0,kneeR:37,kneeL:89};
const json=serializePose({...original,skin:'private',cfg:{x:1}},'');
assert.deepEqual(parsePose(json),{format:POSE_FORMAT,version:POSE_VERSION,name:'',...original});
assert.deepEqual(parsePose('\uFEFF'+json),parsePose(json));
assert.equal(parsePose(serializePose(original,'  name  ')).name,'name');
assert.throws(()=>serializePose(original,'a'.repeat(81)));
assert.throws(()=>serializePose(original,'bad\nname'));
const bad=[
  o=>o.version=2, o=>o.format='other', o=>delete o.pose, o=>o.skin='unexpected',
  o=>o.pose.head=[0,0], o=>o.pose.head=[0,0,0,0], o=>o.pose.head[0]='0',
  o=>o.pose.head[0]=181, o=>o.pose.head[0]=-181, o=>o.pose.head[0]=null,
  o=>o.pose.extra=[0,0,0], o=>delete o.pose.legR, o=>o.pose=null,
  o=>o.offsets.armL[1]=12.1, o=>o.offsets.armL[1]=-12.1,
  o=>o.joints.enabled=1, o=>o.joints.kneeL=136, o=>o.joints.elbowR=-1,
  o=>delete o.joints.kneeR, o=>o.joints.extra=0, o=>o.name=1,
  o=>o.name='a'.repeat(81), o=>o.name='\u202Eevil', o=>o.name='bad\u0000name',
  o=>Object.defineProperty(o.pose,'__proto__',{value:{polluted:true},enumerable:true})
];
for(const mutate of bad){const obj=JSON.parse(json);mutate(obj);assert.throws(()=>parsePose(JSON.stringify(obj)));}
assert.throws(()=>parsePose(json.replace('-180','1e999')));
assert.throws(()=>parsePose('{"bad":'));
assert.throws(()=>parsePose('null'));
assert.throws(()=>parsePose('[]'));
assert.throws(()=>parsePose(json+' '.repeat(MAX_POSE_BYTES)));
assert.throws(()=>parsePose('あ'.repeat(MAX_POSE_BYTES/2)));
assert.equal({}.polluted,undefined);
console.log('Pose exchange: all 60 presets and mirrored poses round-trip; bounds, disabled joints, names, schema, size and invalid inputs passed');

// Local calendar time, with zero padding and no schema changes.
assert.equal(poseFilename(new Date(2026, 11, 14, 17, 1, 5)), 'SkinToChibi-pose-20261214-170105.json');
assert.equal(poseFilename(new Date(2027, 0, 2, 0, 3, 4)), 'SkinToChibi-pose-20270102-000304.json');
assert.equal(poseFilename(new Date(2026, 11, 31, 23, 59, 59)), 'SkinToChibi-pose-20261231-235959.json');
assert.match(poseFilename(), /^SkinToChibi-pose-\d{8}-\d{6}\.json$/);
assert.deepEqual(Object.keys(JSON.parse(json)), ['format','version','name','pose','offsets','joints']);
console.log('Pose filename: local date/time, zero padding, year boundary and unchanged JSON schema passed');
