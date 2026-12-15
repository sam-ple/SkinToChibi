// No app-side upload. Explicit user actions only.
import { ja,en } from './translations.js';
export const SITE='https://skintochibi.crocado.workers.dev/';
export function shareText(lang,url=SITE){
 const showcase=new URL(url,SITE).pathname.endsWith('/showcase.html');
 const text=lang==='ja'?(showcase?'SkinToChibi(β版)のスキン紹介画像で作成しました！':'SkinToChibi(β版)のキャラクター作成で作成しました！'):(showcase?'Made with SkinToChibi (Beta) – Skin Showcase!':'Made with SkinToChibi (Beta) – Character Maker!');
 return text+'\n'+url+'\n\n#SkinToChibi';
}
// Include the URL in text to preserve its position before the hashtag.
export function intentURL(lang,url){return 'https://twitter.com/intent/tweet?'+new URLSearchParams({text:shareText(lang,url)});}
function canvasFile(canvas,name=`SkinToChibi-${canvas.width}.png`){const data=atob(canvas.toDataURL('image/png').split(',')[1]);return new File([Uint8Array.from(data,c=>c.charCodeAt(0))],name,{type:'image/png'});}
function saveFile(file){const url=URL.createObjectURL(file);const a=document.createElement('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);}
// Keep the native share invocation in the original click's activation window.
export const isMobileOutput=()=>window.matchMedia('(max-width: 780px)').matches;
export async function mobileSave(canvas,status,name){
 const file=canvasFile(canvas,name);
 if(typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files:[file]})){
  try{await navigator.share({files:[file]});status('saveShareDone');return 'shared';}
  catch(e){if(e?.name==='AbortError')return 'cancelled';status('saveShareFail');return 'failed';}
 }
 saveFile(file);status('saveShareFallback');return 'downloaded';
}
export function mountShare({canvas,lang,status,page='',canExport}){
 const url=SITE+page,$=id=>document.getElementById(id);
 $('shareLinkX').addEventListener('click',()=>window.open(intentURL(lang(),url),'_blank','noopener,noreferrer'));
 $('copyLink').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(url);status('linkCopied')}catch{status('linkCopyFail')}});
 $('shareImage').addEventListener('click',async()=>{if(!canExport())return;try{if(!navigator.share||!navigator.canShare){status('shareUnsupported');return;}const file=canvasFile(canvas());if(!navigator.canShare({files:[file]})){status('shareUnsupported');return;}await navigator.share({files:[file],text:shareText(lang(),url)});status('shareOpened');}catch(e){if(e.name!=='AbortError')status('shareUnsupported');}});
 const dialog=$('xShareDialog');
 const dialogStatus=key=>{$('xShareStatus').textContent=key?(lang()==='ja'?ja:en)[key]:'';};
 $('shareX').addEventListener('click',()=>{if(!canExport())return;dialogStatus('');$('xCompose').href=intentURL(lang(),url);dialog.showModal();});
 $('closeXShare').addEventListener('click',()=>dialog.close());
 $('xCopyImage').addEventListener('click',async()=>{if(!canExport())return;if(!window.isSecureContext||typeof ClipboardItem==='undefined'||!navigator.clipboard?.write){dialogStatus('copyUnavailable');return;}try{const out=canvas();const png=new Promise((resolve,reject)=>out.toBlob(b=>b?resolve(b):reject(new Error('PNG')),'image/png'));png.catch(()=>{});await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);dialogStatus('xCopied');}catch{dialogStatus('copyFail');}});
 $('xSaveImage').addEventListener('click',async()=>{if(!canExport())return;try{if(isMobileOutput()){await mobileSave(canvas(),dialogStatus);return;}saveFile(canvasFile(canvas()));dialogStatus('xSaved');}catch{dialogStatus('shareFail');}});
}
