import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {usernameURL,validatePNG,fetchSkin,MAX_SKIN_BYTES,mountSkinInputs} from '../js/skin-input.js';
import {ja,en} from '../js/translations.js';
const png=new Blob([readFileSync(new URL('../assets/demo-skin.png',import.meta.url))],{type:'image/png'});
assert.equal(usernameURL(' MHF_Steve '),'https://mc-heads.net/skin/MHF_Steve');
for(const name of ['','a','abc def','abc/def','abc?foo','あいう','a'.repeat(17)])assert.throws(()=>usernameURL(name));
assert.equal(await validatePNG(png),png);
// Reject unsupported dimensions before the browser decodes the image.
const bytes=await png.arrayBuffer();
for(const [w,h] of [[64,64],[64,32],[128,128],[128,64],[4096,4096],[64,128],[0,0]]){
 const header=bytes.slice(0),v=new DataView(header);v.setUint32(16,w);v.setUint32(20,h);const candidate=new Blob([header]);
 if([64,128].includes(w)&&(h===w||h===w/2))assert.equal(await validatePNG(candidate),candidate);
 else await assert.rejects(validatePNG(candidate));
}
await assert.rejects(validatePNG(png.slice(0,8)));
await assert.rejects(validatePNG(new Blob(['not png'])));
await assert.rejects(validatePNG(new Blob([new Uint8Array(MAX_SKIN_BYTES+1)])));
const signal=new AbortController().signal;
const result=await fetchSkin('MHF_Steve',signal,async(url,opts)=>{assert.equal(url,usernameURL('MHF_Steve'));assert.equal(opts.signal,signal);assert.equal(opts.credentials,'omit');assert.equal(opts.referrerPolicy,'no-referrer');assert.equal(opts.mode,'cors');return new Response(png);});
assert.equal(result.size,png.size);
await assert.rejects(fetchSkin('MHF_Steve',signal,async()=>new Response('',{status:404})));
await assert.rejects(fetchSkin('MHF_Steve',signal,async()=>new Response('HTML')));
let calls=0;await assert.rejects(fetchSkin('bad/name',signal,async()=>{calls++;}));assert.equal(calls,0);
for(const page of ['index.html','showcase.html']){
 const html=readFileSync(new URL('../'+page,import.meta.url),'utf8');
 for(const id of ['lookupForm','minecraftName','lookupSkin','lookupNotice','lookupRights','lookupCache','lookupStatus'])assert.equal([...html.matchAll(new RegExp('id="'+id+'"','g'))].length,1);
 const form=html.match(/<div class="skin-lookup">[\s\S]*?<\/form>/)[0];assert(!form.includes('name="minecraftName"'));
 for(const [,key] of html.matchAll(/data-i="(lookup\w+)"/g)){assert.equal(typeof ja[key],'string');assert.equal(typeof en[key],'string');}
}
// Lightweight DOM harness checks that initialization, sample and invalid submissions do not fetch remotely.
const nodes=new Map();for(const id of ['minecraftName','lookupSkin','lookupStatus','lookupForm','skinFile','drop','demo'])nodes.set(id,{value:'',disabled:false,hidden:true,handlers:{},addEventListener(type,fn){this.handlers[type]=fn;},classList:{add(){},remove(){}}});
globalThis.document={getElementById:id=>nodes.get(id)};
const realFetch=globalThis.fetch;let requests=0,applied=[];
globalThis.fetch=async()=>{requests++;return new Response(png);};
try{
 const loader=mountSkinInputs({normalize:async src=>({dataUrl:src}),apply:n=>applied.push(n.dataUrl),setBusy:()=>{},status:()=>{},t:k=>k});
 loader.translate();await loader.sample();assert.equal(requests,0);assert.equal(applied.length,1);
 const submit=()=>nodes.get('lookupForm').handlers.submit({preventDefault(){}});
 nodes.get('minecraftName').value='bad/name';submit();assert.equal(requests,0);assert.equal(nodes.get('lookupStatus').textContent,'lookupInvalid');
 nodes.get('minecraftName').value='MHF_Steve';submit();for(let i=0;i<50&&nodes.get('lookupSkin').disabled;i++)await new Promise(r=>setTimeout(r,5));
 assert.equal(requests,1);assert.equal(applied.length,2);assert.equal(nodes.get('lookupStatus').textContent,'lookupReady');
}finally{globalThis.fetch=realFetch;delete globalThis.document;}
console.log('PASS skin lookup validation, request privacy options, response errors, bilingual controls and opt-in behavior');
