// No app-side upload. Explicit user actions only.
export const SITE='https://skintochibi.crocado.workers.dev/';
export function shareText(lang){return lang==='ja'?'SkinToChibiで作成しました！\n#SkinToChibi':'Made with SkinToChibi!\n#SkinToChibi';}
export function intentURL(lang,url){return 'https://twitter.com/intent/tweet?'+new URLSearchParams({text:shareText(lang),url});}
function canvasFile(canvas){const data=atob(canvas.toDataURL('image/png').split(',')[1]);return new File([Uint8Array.from(data,c=>c.charCodeAt(0))],`SkinToChibi-${canvas.width}.png`,{type:'image/png'});}
function saveFile(file){const url=URL.createObjectURL(file);const a=document.createElement('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);}
export function mountShare({canvas,lang,status,page='',canExport}){
 const url=SITE+page,$=id=>document.getElementById(id);
 $('shareLinkX').addEventListener('click',()=>window.open(intentURL(lang(),url),'_blank','noopener,noreferrer'));
 $('copyLink').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(url);status('linkCopied')}catch{status('linkCopyFail')}});
 $('shareImage').addEventListener('click',async()=>{if(!canExport())return;try{if(!navigator.share||!navigator.canShare){status('shareUnsupported');return;}const file=canvasFile(canvas());if(!navigator.canShare({files:[file]})){status('shareUnsupported');return;}await navigator.share({files:[file],text:shareText(lang())+'\n'+url});status('shareOpened');}catch(e){if(e.name!=='AbortError')status('shareUnsupported');}});
 $('shareX').addEventListener('click',()=>{if(!canExport())return;try{const file=canvasFile(canvas());saveFile(file);window.open(intentURL(lang(),url),'_blank','noopener,noreferrer');status('attachImage');}catch{status('shareFail');}});
}
