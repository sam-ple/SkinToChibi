import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildModel} from '../avatar/export.mjs';
import {cpmConfig,cpmFiles,cpmProject} from '../avatar/cpm.mjs';
const png=readFileSync(new URL('../assets/demo-skin.png',import.meta.url));
for(const arm of ['classic','slim']){
 const m=buildModel({skin:'data:image/png;base64,'+png.toString('base64'),arm});
 const c=cpmConfig(m); assert.equal(c.version,1);assert.equal(c.elements.length,6);
 assert.equal(c.elements.flatMap(e=>e.children).length,12);
 assert.equal(c.elements[0].children[0].size.y,10);
 assert.equal(c.elements[1].children[0].size.y,8);
 assert.equal(c.elements[4].children[0].size.y,6);
 assert.equal(c.elements[2].children[0].size.x,arm==='slim'?3:4);
 assert.ok(c.elements.every(e=>!e.show&&e.children.every(x=>x.show)));
 assert.equal(new Set(c.elements.flatMap(e=>e.children.map(x=>x.storeID))).size,12);
 for(const e of c.elements.flatMap(e=>e.children))for(const f of Object.values(e.faceUV))for(const k of ['sx','sy','ex','ey'])assert.ok(Number.isInteger(f[k])&&f[k]>=0&&f[k]<=64);
 assert.deepEqual(Buffer.from(cpmFiles(m)['skin.png']),png);
 assert.equal(new DataView(cpmProject(m).buffer).getUint32(0,true),0x04034b50);
}
console.log('PASS CPM candidate project structure, geometry, UV bounds, PNG and ZIP (not an in-game compatibility test)');
