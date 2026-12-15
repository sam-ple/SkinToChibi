import assert from 'node:assert/strict';
import { SITE,shareText,intentURL } from '../js/share.js';
for(const lang of ['ja','en'])for(const page of ['', 'showcase.html']){
 const u=new URL(intentURL(lang,SITE+page));assert.equal(u.hostname,'twitter.com');assert.equal(u.pathname,'/intent/tweet');const expected=(lang==='ja'?(page?'SkinToChibi(β版)のスキン紹介画像で作成しました！':'SkinToChibi(β版)のキャラクター作成で作成しました！'):(page?'Made with SkinToChibi (Beta) – Skin Showcase!':'Made with SkinToChibi (Beta) – Character Maker!'))+'\n'+SITE+page+'\n\n#SkinToChibi';assert.equal(u.searchParams.get('text'),expected);assert.equal(shareText(lang,SITE+page),expected);assert.equal(u.searchParams.has('url'),false);
}
console.log('PASS localized X intent text and per-page URL');

// Verify explicit fallback controls and localized labels on both pages.
import { readFileSync } from 'node:fs';
import { ja,en } from '../js/translations.js';
for(const page of ['index.html','showcase.html']){
 const html=readFileSync(new URL('../'+page,import.meta.url),'utf8');
 for(const id of ['xShareDialog','closeXShare','xCopyImage','xSaveImage','xCompose','xShareStatus','shareX','shareImage']){
  assert.equal([...html.matchAll(new RegExp('id="'+id+'"','g'))].length,1,page+': '+id);
 }
 assert.match(html,/data-i="beta"/);
 const dialog=html.match(/<dialog id="xShareDialog"[\s\S]*?<\/dialog>/)[0];
 for(const [,key] of dialog.matchAll(/data-i="([^"]+)"/g)){
  assert.equal(typeof ja[key],'string');assert.equal(typeof en[key],'string');
 }
}
console.log('PASS X share dialog IDs, beta indicators and bilingual labels');
