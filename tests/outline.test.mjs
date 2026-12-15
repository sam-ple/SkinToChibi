import assert from 'node:assert/strict';
import {applyOutlines,decodePartIds,OUTLINE_LIMITS} from '../js/outline.js';
assert.deepEqual(OUTLINE_LIMITS,{outer:30,inner:10});
const opts={outerColor:'#ffffff',innerColor:'#808080',outerWidth:0,innerWidth:0};
for(const w of [512,1024,2048]){
  const h=w, scale=w/512, ids=new Uint8Array(w*h), original=new Uint8ClampedArray(w*h*4);
  const left=w/4,mid=w/2,right=w*3/4,top=w/4,bottom=w*3/4;
  for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
    const i=y*w+x;ids[i]=x<mid?1:2;original.set([20,30,40,255],i*4);
  }
  const pixel=(a,x,y)=>Array.from(a.slice((y*w+x)*4,(y*w+x)*4+4));
  const a=original.slice();applyOutlines(a,w,h,ids,opts);assert.deepEqual(a,original);
  const b=original.slice();applyOutlines(b,w,h,ids,{...opts,outerWidth:3,innerWidth:2});
  assert.deepEqual(pixel(b,left-3*scale,mid),[255,255,255,255]);
  assert.deepEqual(pixel(b,left-3*scale-1,mid),[0,0,0,0]);
  assert.deepEqual(pixel(b,mid-1,mid),[128,128,128,255]);
  assert.deepEqual(pixel(b,mid,mid),[128,128,128,255]);
  assert.deepEqual(pixel(b,mid+scale,mid),[20,30,40,255]);
  assert.deepEqual(pixel(b,left,mid),[20,30,40,255]);
  // Maximum width: independent outer and inner settings at every export size.
  const outerMax=original.slice();applyOutlines(outerMax,w,h,ids,{...opts,outerWidth:OUTLINE_LIMITS.outer});
  assert.deepEqual(pixel(outerMax,left-OUTLINE_LIMITS.outer*scale,mid),[255,255,255,255]);
  assert.deepEqual(pixel(outerMax,left-OUTLINE_LIMITS.outer*scale-1,mid),[0,0,0,0]);
  assert.deepEqual(pixel(outerMax,mid,mid),[20,30,40,255]);
  const innerMax=original.slice();applyOutlines(innerMax,w,h,ids,{...opts,innerWidth:10});
  assert.deepEqual(pixel(innerMax,mid+4*scale,mid),[128,128,128,255]);
  assert.deepEqual(pixel(innerMax,mid+5*scale,mid),[20,30,40,255]);
  assert.deepEqual(pixel(innerMax,left-1,mid),[0,0,0,0]);
  const bothMax=original.slice();applyOutlines(bothMax,w,h,ids,{...opts,outerWidth:OUTLINE_LIMITS.outer,innerWidth:10});
  assert.deepEqual(pixel(bothMax,left-OUTLINE_LIMITS.outer*scale,mid),[255,255,255,255]);
  assert.deepEqual(pixel(bothMax,mid,mid),[128,128,128,255]);
  // Disabling outer line leaves background transparent; same part has no seam.
  const c=original.slice();ids.fill(1);applyOutlines(c,w,h,ids,{...opts,innerWidth:5});assert.deepEqual(c,original);
  console.log(`PASS ${w}×${h}: independent widths, proportional scaling, seam and alpha`);
}
assert.deepEqual(Array.from(decodePartIds(Uint8Array.from([32,0,0,255,0,0,0,0,192,0,0,255,64,0,0,255]),2,2)),[6,2,1,0]);
console.log('PASS ID mask: vertical flip and decoding');
