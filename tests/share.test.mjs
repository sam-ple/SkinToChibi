import assert from 'node:assert/strict';
import { SITE,shareText,intentURL } from '../js/share.js';
for(const lang of ['ja','en'])for(const page of ['', 'showcase.html']){
 const u=new URL(intentURL(lang,SITE+page));assert.equal(u.hostname,'twitter.com');assert.equal(u.pathname,'/intent/tweet');assert.equal(u.searchParams.get('text'),shareText(lang));assert.equal(u.searchParams.get('url'),SITE+page);assert(shareText(lang).includes('#SkinToChibi'));
}
console.log('PASS localized X intent text and per-page URL');
