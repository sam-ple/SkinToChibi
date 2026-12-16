import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildModel,avatarFiles,zipFiles,crc32} from '../avatar/export.mjs';
const skin='data:image/png;base64,'+readFileSync(new URL('../assets/demo-skin.png',import.meta.url)).toString('base64');
for(const arm of ['classic','slim'])for(const width of [64,128]){
 const m=buildModel({skin,arm,width});
 assert.equal(m.meta.model_format,'free');assert.equal(m.elements.length,12);assert.equal(m.outliner.length,6);
 assert.deepEqual(m.outliner.map(g=>g.name),['Head','Body','RightArm','LeftArm','RightLeg','LeftLeg']);
 assert.equal(m.textures[0].source,skin);assert.equal(m.resolution.width,width);
 const lengths=m.elements.filter((_,i)=>i%2===0).map(e=>e.to[1]-e.from[1]);
 lengths.forEach((v,i)=>assert.ok(Math.abs(v-[10,8,8,8,6,6][i])<1e-5));
 assert.ok(Math.abs(m.elements[4].to[0]-m.elements[4].from[0]-(arm==='slim'?3:4))<1e-5);
 for(const e of m.elements)for(const face of Object.values(e.faces))assert.ok(face.uv.every(v=>v>=0&&v<=width));
 const ids=new Set(m.elements.map(e=>e.uuid));for(const g of m.outliner)for(const c of g.children)if(typeof c==='string')assert.ok(ids.has(c));
 const files=avatarFiles(m);assert.equal(Object.keys(files).length,3);const zip=zipFiles(files);assert.equal(new DataView(zip.buffer).getUint32(0,true),0x04034b50);
}
assert.equal(crc32(new TextEncoder().encode('123456789')),0xcbf43926);
assert.throws(()=>buildModel({skin:'bad'}));console.log('PASS avatar proportions, both arm variants, UV bounds, embedded texture, model structure, ZIP header and CRC32');
