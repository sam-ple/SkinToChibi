import assert from 'node:assert/strict';
import {createPreviewPinch} from '../js/preview-pinch.js';
const events=[];
const p=createPreviewPinch({onStart:()=>events.push('start'),onExpand:on=>events.push(on)});
assert.equal(p.down(1,10,10),false);
assert.equal(p.move(1,20,10),false);
assert.equal(p.down(2,80,10),true);
assert.equal(p.move(2,85,10),true); // ignore tiny movements
assert.deepEqual(events,['start']);
p.move(2,110,10);p.move(2,35,10); // one decision per gesture
assert.deepEqual(events,['start',true]);
assert.equal(p.end(2),true);assert.equal(p.move(1,0,10),true);assert.equal(p.end(1),true);
assert.equal(p.down(3,0,0),false);p.down(4,80,0);p.move(4,40,0);
assert.deepEqual(events,['start',true,'start',false]);p.end(3);p.end(4);
p.down(5,0,0);p.down(6,80,0);p.down(7,100,0);p.move(6,120,0);p.end(7);p.move(6,140,0);
assert.deepEqual(events,['start',true,'start',false,'start']);
p.reset();assert.equal(p.move(5,12,0),false);assert.equal(p.end(6),false);
console.log('PASS pinch expansion, contraction, jitter threshold, multi-touch suppression and reset');
