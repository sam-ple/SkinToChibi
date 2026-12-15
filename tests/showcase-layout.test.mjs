import assert from 'node:assert/strict';
import {freshCuts,layout,fit} from '../js/showcase-layout.js';
import {VIEW_PRESETS} from '../js/pose-tools.js';
import {presets,makePreset} from '../js/presets.js';
import {ja,en} from '../js/translations.js';
const cuts=freshCuts();assert.equal(cuts.length,4);cuts[0].pose='wave';assert.equal(freshCuts()[0].pose,'stand');
for(const c of freshCuts()){assert(VIEW_PRESETS.some(v=>v.id===c.view));assert(presets.some(p=>p.id===c.pose));}
for(const n of [512,1024,2048]){
 const [main,...right]=layout(n);assert.equal(right.length,3);assert(main.w>right[0].w);assert(main.x+main.w<right[0].x);
 for(const r of right){assert.equal(r.x,right[0].x);assert.equal(r.w,right[0].w);}
 for(let i=1;i<right.length;i++)assert(right[i-1].y+right[i-1].h<right[i].y);
 assert.equal(right[2].y+right[2].h,main.y+main.h);
 for(const box of [main,...right]){
  assert(box.x>=0&&box.y>=0&&box.x+box.w<=n&&box.y+box.h<=n);
  for(const bounds of [{width:1,height:1},{width:80,height:240},{width:400,height:90},{width:900,height:800}]){
   const r=fit(bounds,box);assert(r.x>=box.x&&r.y>=box.y&&r.x+r.w<=box.x+box.w&&r.y+r.h<=box.y+box.h);assert(Math.abs(r.w/r.h-bounds.width/bounds.height)<1e-9);
  }
 }
}
for(const p of presets)assert(makePreset(p.id).pose);
assert.equal(presets.length,60);assert.equal(VIEW_PRESETS.length,6);
for(const v of VIEW_PRESETS){assert(ja[v.id]);assert(en[v.id]);}
console.log('PASS four independent cuts, six views, 60 poses, proportional layout and alpha-bound fitting at all three output sizes');
