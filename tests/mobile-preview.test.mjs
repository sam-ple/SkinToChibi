import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mountMobilePreview, MOBILE_PREVIEW_QUERY } from '../js/mobile-preview.js';
import { ja,en } from '../js/translations.js';
// Verify actual relocation and restoration without a browser, including event
// handler identity and breakpoint changes.
class Node {
  constructor(){this.children=[];this.parent=null;this.dataset={};this.attrs={};this.events={};this.classes=new Set();this.classList={toggle:(k,v)=>v?this.classes.add(k):this.classes.delete(k),contains:k=>this.classes.has(k)};}
  insertAt(n,i){if(n.parent){const p=n.parent,j=p.children.indexOf(n);p.children.splice(j,1);if(p===this&&j<i)i--;}this.children.splice(i,0,n);n.parent=this;}
  append(...nodes){for(const n of nodes)this.insertAt(n,this.children.length);}
  before(n){this.parent.insertAt(n,this.parent.children.indexOf(this));}
  after(n){this.parent.insertAt(n,this.parent.children.indexOf(this)+1);}
  setAttribute(k,v){this.attrs[k]=v;}
  addEventListener(k,v){this.events[k]=v;}
}
const live=new Node(),slot=new Node(),buttons=new Node(),share=new Node(),stage=new Node(),status=new Node(),toggle=new Node(),exportBox=new Node(),tools=new Node();
live.append(toggle,stage,slot);exportBox.append(buttons);tools.append(exportBox,share,status);
const ids={mobileOutput:slot,livePreviewStage:stage,expandPreview:toggle,status};
globalThis.document={querySelector:q=>q==='.preview-live'?live:q.endsWith('.share-actions')?share:buttons,getElementById:id=>ids[id],createComment:()=>new Node()};
const media={matches:true,addEventListener:(type,cb)=>{media.change=cb}};
globalThis.window={matchMedia:q=>{assert.equal(q,MOBILE_PREVIEW_QUERY);return media}};
mountMobilePreview(k=>ja[k]);
assert.deepEqual(slot.children,[buttons,share,status]);
assert.equal(toggle.attrs['aria-expanded'],'false');toggle.events.click();assert.ok(live.classList.contains('preview-expanded'));assert.equal(toggle.textContent,ja.collapsePreview);assert.equal(toggle.attrs['aria-expanded'],'true');toggle.events.click();assert.equal(live.classList.contains('preview-expanded'),false);toggle.events.click();
media.matches=false;media.change();assert.equal(live.classList.contains('preview-expanded'),false);assert.equal(buttons.parent,exportBox);assert.equal(status.parent,tools);assert.equal(share.parent,tools);assert.equal(slot.children.length,0);
media.matches=true;media.change();assert.deepEqual(slot.children,[buttons,share,status]);
for(const lang of [ja,en])assert.ok(lang.pinchHint&&lang.expandPreview&&lang.collapsePreview);
for(const name of ['index.html','showcase.html']){
  const html=readFileSync(new URL('../'+name,import.meta.url),'utf8');
  for(const id of ['expandPreview','livePreviewStage','mobileOutput','copyImage','download','shareImage','shareX','status'])assert.equal((html.match(new RegExp(`id="${id}"`,'g'))||[]).length,1,`${name}: ${id}`);
  assert.match(html,/class="preview-live"/);assert.match(html,/class="preview-tools"/);assert.match(html,/id="expandPreview"/);
  assert.equal(html.includes('data-i="pinchHint"'),name==='index.html');
}
const css=readFileSync(new URL('../style.css',import.meta.url),'utf8');assert.match(css,/preview-expanded/);assert.match(css,/mobile-preview-expand/);
const mobile=readFileSync(new URL('../js/mobile-preview.js',import.meta.url),'utf8');assert.doesNotMatch(mobile,/pointerdown|createPreviewPinch|mountCharacterPinch/);
console.log('PASS responsive output relocation, desktop restoration, fixed frame and unique markup IDs');
