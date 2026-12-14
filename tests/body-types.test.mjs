import assert from 'node:assert/strict';
import {proportions, partMatrices, bentLimbMatrix, jointAngle, M4} from '../js/renderer.js';
import {base,zeroOffsets,presets,makePreset} from '../js/presets.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const xyz=(m,v)=>[0,1,2].map(i=>m[i]*v[0]+m[i+4]*v[1]+m[i+8]*v[2]+m[i+12]);
assert.deepEqual(proportions(),{head:10,body:8,arm:8,leg:6,height:24});
assert.deepEqual(proportions({bodyType:'normal'}),{head:8,body:12,arm:12,leg:12,height:32});
assert.deepEqual(proportions({bodyType:'unknown'}),proportions());
for(const arm of ['classic','slim']){
  const c={arm,yaw:0,camPitch:0};
  assert.deepEqual(partMatrices(c,base()),partMatrices({...c,bodyType:'chibi'},base()));
  for(const bodyType of ['chibi','normal']){
    const cfg={...c,bodyType}, m=proportions(cfg);
    const neutral=Object.fromEntries(Object.keys(base()).map(k=>[k,[0,0,0]]));
    const mats=partMatrices(cfg,neutral,zeroOffsets());
    near(xyz(mats.head,[0,4,0])[1]-xyz(mats.head,[0,-4,0])[1],m.head);
    near(xyz(mats.body,[0,6,0])[1]-xyz(mats.body,[0,-6,0])[1],m.body);
    near(xyz(mats.legR,[0,6,0])[1]-xyz(mats.legR,[0,-6,0])[1],m.leg);
    near(xyz(mats.armR,[0,6,0])[1]-xyz(mats.armR,[0,-6,0])[1],m.arm);
    near(xyz(mats.head,[0,-4,0])[1],m.leg+m.body+.02);
    near(xyz(mats.legR,[0,6,0])[1],m.leg-.02);
    for(const {id} of presets){
      const {pose,offsets,joints}=makePreset(id);
      const settings={...cfg,...joints,joints:joints.enabled,yaw:25,camPitch:10};
      const matrices=partMatrices(settings,pose,offsets);
      assert.equal(Object.keys(matrices).length,6);
      for(const [name,mat] of Object.entries(matrices)){
        assert.ok(mat.every(Number.isFinite));
        if(!/^(arm|leg)/.test(name))continue;
        for(const angle of [0,jointAngle(settings,name),90,135]){
          const bent=bentLimbMatrix(mat,name,angle,m);
          assert.ok(bent.every(Number.isFinite));
          const center=xyz(mat,[0,0,0]);
          xyz(bent,[0,0,0]).forEach((v,i)=>near(v,center[i]));
          near(Math.hypot(...xyz(bent,[0,-6,0]).map((v,i)=>v-center[i])),(name.startsWith('arm')?m.arm:m.leg)/2);
          if(angle===0)bent.forEach((v,i)=>near(v,mat[i]));
        }
      }
    }
  }
}
console.log('PASS both body proportions, all 20 presets, classic/slim arm transforms and hinge geometry');
