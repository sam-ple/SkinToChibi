import assert from 'node:assert/strict';
import {alphaBounds,trimTransparentCanvas} from '../js/trim.js';
for(const n of [512,1024,2048]){
  const pixels=new Uint8ClampedArray(n*n*4);
  assert.equal(alphaBounds(pixels,n,n),null);
  const s=n/512;
  const set=(x,y,a)=>pixels[(y*n+x)*4+3]=a;
  set(100*s,60*s,255);set(310*s,400*s,255);
  set(90*s,50*s,1);set(320*s,410*s,2); // faint shadow edges must survive
  const bounds={x:90*s,y:50*s,width:230*s+1,height:360*s+1};
  assert.deepEqual(alphaBounds(pixels,n,n),bounds);
  const source={width:n,height:n,getContext:()=>({getImageData:()=>({data:pixels})})};
  let args;const out={getContext:()=>({drawImage:(...a)=>args=a})};
  assert.equal(trimTransparentCanvas(source,()=>out),out);
  assert.equal(out.width,bounds.width);assert.equal(out.height,bounds.height);
  assert.deepEqual(args,[source,bounds.x,bounds.y,bounds.width,bounds.height,0,0,bounds.width,bounds.height]);
  set(0,0,1);set(n-1,n-1,1);
  assert.equal(trimTransparentCanvas(source,()=>{throw Error('unnecessary canvas')}),source);
  pixels.fill(0);
  assert.equal(trimTransparentCanvas(source,()=>{throw Error('blank image should remain unchanged')}),source);
}
const p=new Uint8ClampedArray(3*2*4);p[(1*3+2)*4+3]=255;
assert.deepEqual(alphaBounds(p,3,2),{x:2,y:1,width:1,height:1});
console.log('PASS transparent crop bounds, faint shadow pixels, 3 output resolutions, full-frame/empty/single-pixel cases and copy coordinates');
