import { createSettingsStore } from './settings.js';
import { mobileSave, isMobileOutput } from './share.js';
import { mountMobilePreview } from './mobile-preview.js';
import { mountSkinInputs } from './skin-input.js';
import { mountShare } from './share.js';
import { normalizeSkin, SkinRig } from './renderer.js';
import { SHADOW_DEFAULTS, SHADOW_PRESETS } from './shadow.js';
import { makePreset, presetGroups } from './presets.js';
import { VIEW_PRESETS } from './pose-tools.js';
import { alphaBounds } from './trim.js';
import { mountEffectsControls } from './effects-controls.js';
import { ja,en } from './translations.js';
import { freshCuts,layout,fit } from './showcase-layout.js';
Object.assign(ja,{showcaseTitle:'スキン紹介画像',showcaseTagline:'複数の視点・ポーズを1枚にまとめて紹介。',beta:'β版',showcaseHint:'左にメイン、右に1〜3カット。各枠の視点とポーズを選べます。',cuts:'視点・ポーズ',cutMain:'メイン（左）',cut1:'右上',cut2:'右中央',cut3:'右下',commonEffects:'全カット共通の設定です。',rendering:'画像を生成中…',renderFail:'画像を生成できませんでした。設定を変更して再試行してください。'});
Object.assign(en,{showcaseTitle:'Skin showcase',showcaseTagline:'Combine multiple views and poses into one image.',beta:'Beta',showcaseHint:'Main image on the left, one to three on the right. Choose each view and pose independently.',cuts:'Views & poses',cutMain:'Main (left)',cut1:'Top right',cut2:'Middle right',cut3:'Bottom right',commonEffects:'Shared by all panels.',rendering:'Rendering…',renderFail:'Could not render. Change a setting to retry.'});
const $=id=>document.getElementById(id);
let lang=(navigator.language||'en').startsWith('ja')?'ja':'en';try{const v=localStorage.getItem('stc-language');if(v==='ja'||v==='en')lang=v}catch{}
const t=k=>(lang==='ja'?ja:en)[k]??k;
const preview=$('showcaseCanvas'), rig=new SkinRig($('renderHost'));
const state={arm:'classic',shade:'flat',thick:0,bgColor:'#cfe7f2',resolution:1024,count:4,cuts:freshCuts()};
const cfg={...SHADOW_DEFAULTS,...SHADOW_PRESETS.soft,outerWidth:6,innerWidth:0,outerColor:'#ffffff',innerColor:'#808080'};
const defaults={cfg:{...cfg},state:{...state,cuts:freshCuts()}};
const settings=createSettingsStore('showcase',defaults),restored=settings.read();let expanded=restored.expanded;
Object.assign(cfg,restored.cfg);Object.assign(state,restored.state);
function saveSettings(){settings.save({cfg,state,expanded});}
let skin=null,loading=false,exporting=false,busy=false,dirty=false,valid=false,timer=0,message='';
function status(key){message=key;$('status').textContent=key?t(key):'';}
function syncButtons(){const disabled=loading||exporting||busy||dirty||!valid||!skin||rig.failed;for(const id of ['download','copyImage','shareImage','shareX'])$(id).disabled=disabled;}
function schedule(){saveSettings();dirty=true;valid=false;syncButtons();clearTimeout(timer);if(skin&&!loading&&!rig.failed){status('rendering');timer=setTimeout(render,60);}}
const {renderOutline,renderShadows}=mountEffectsControls(cfg,t,schedule);
function buttons(id,options,value,pick){const host=$(id);host.replaceChildren();for(const [v,label] of options){const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.value=v;b.setAttribute('aria-pressed',String(v===value));b.classList.toggle('active',v===value);b.addEventListener('click',()=>{if(v===value)return;pick(v);renderChoices();schedule()});host.append(b);}}
function renderChoices(){buttons('layoutChoices',[2,3,4].map(n=>[n,`${n}${t('cutSuffix')}`]),state.count,v=>{state.count=v;renderCuts()});buttons('armChoices',[['classic',t('classic')],['slim',t('slim')]],state.arm,v=>state.arm=v);buttons('shadeChoices',[['flat',t('flat')],['shaded',t('shaded')]],state.shade,v=>state.shade=v);buttons('resolutionChoices',[512,1024,2048].map(n=>[n,String(n)]),state.resolution,v=>state.resolution=v);}
function renderThickness(){
  const host=$('thickness');host.replaceChildren();const row=document.createElement('label');row.className='range';
  const title=document.createElement('span');title.textContent=t('thick');const range=document.createElement('input'),number=document.createElement('input');
  range.type='range';number.type='number';for(const el of [range,number]){el.min=0;el.max=6;el.step=1;el.value=state.thick;el.setAttribute('aria-label',t('thick'));}
  function apply(v){state.thick=v;range.value=number.value=v;schedule();}
  range.addEventListener('input',()=>apply(Number(range.value)));number.addEventListener('change',()=>apply(number.value===''||!Number.isFinite(Number(number.value))?state.thick:Math.max(0,Math.min(6,Math.round(Number(number.value))))));
  row.append(title,range,number);host.append(row);
}
function option(value,label){const el=document.createElement('option');el.value=value;el.textContent=label;return el;}
function selectField(label,select){const el=document.createElement('label');const span=document.createElement('span');span.textContent=label;el.append(span,select);return el;}
function renderCuts(){const host=$('cutControls');host.replaceChildren();state.cuts.slice(0,state.count).forEach((cut,i)=>{const row=document.createElement('div');row.className='cut-row';const heading=document.createElement('h3');heading.textContent=t((state.count===2?['cutMain','cutRight']:state.count===3?['cutMain','cut1','cut3']:['cutMain','cut1','cut2','cut3'])[i]);const fields=document.createElement('div');fields.className='cut-fields';const view=document.createElement('select');view.id=`cutView${i}`;for(const v of VIEW_PRESETS)view.append(option(v.id,t(v.id)));view.value=cut.view;view.addEventListener('change',()=>{cut.view=view.value;schedule()});const pose=document.createElement('select');pose.id=`cutPose${i}`;for(const g of presetGroups){const group=document.createElement('optgroup');group.label=g[lang];for(const p of g.poses)group.append(option(p.id,p[lang]));pose.append(group);}pose.value=cut.pose;pose.addEventListener('change',()=>{cut.pose=pose.value;schedule()});fields.append(selectField(t('viewPresets'),view),selectField(t('pose'),pose));row.append(heading,fields);host.append(row);});}
$('resetCuts').addEventListener('click',()=>{state.cuts=freshCuts();renderCuts();schedule()});
function translate(){document.documentElement.lang=lang;$('language').value=lang;document.querySelectorAll('[data-i]').forEach(el=>el.textContent=t(el.dataset.i));renderChoices();renderCuts();renderThickness();renderOutline();renderShadows();skinInputs.translate();status(message);}
$('language').addEventListener('change',()=>{lang=$('language').value;try{localStorage.setItem('stc-language',lang)}catch{}translate()});
const favorites=['#ffffff','#222222','#d9f1e9','#b8d8ed','#f3c7d8','#d7c8ec','#f6e2ae','#e9b899','#b8dfca','#b9c0cc','#f2e5d4','#d8edb6'];
function hslHex(h,s,l){s/=100;l/=100;const a=s*Math.min(l,1-l);const ch=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return `#${ch(0)}${ch(8)}${ch(4)}`;}
const grays=Array.from({length:12},(_,i)=>{const v=Math.round(245-i*225/11).toString(16).padStart(2,'0');return `#${v}${v}${v}`});
for(const c of [...favorites,...grays,...[90,76,61,46,30].flatMap(l=>Array.from({length:12},(_,i)=>hslHex(i*30,72,l)))]){const b=document.createElement('button');b.type='button';b.className='swatch';b.style.backgroundColor=c;b.dataset.color=c;b.title=c;b.setAttribute('aria-label',c);b.addEventListener('click',()=>{$('bgColor').value=c;setColor(c)});$('palette').append(b);}
function setColor(c){state.bgColor=c;$('colorValue').textContent=c;for(const b of $('palette').children)b.setAttribute('aria-pressed',String(b.dataset.color===c));schedule();}
$('bgColor').addEventListener('input',()=>setColor($('bgColor').value));
function newCanvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
async function compose(snapshot){
  const {resolution:n,cuts,arm,shade,thick,bgColor,effects,source}=snapshot;
  const out=newCanvas(n),ctx=out.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,n,n);
  const panels=layout(n,snapshot.count);
  for(let i=0;i<panels.length;i++){
    const box=panels[i],cut=cuts[i],view=VIEW_PRESETS.find(v=>v.id===cut.view),p=makePreset(cut.pose);
    ctx.fillStyle=bgColor;ctx.beginPath();ctx.roundRect(box.x,box.y,box.w,box.h,n*.018);ctx.fill();
    // Keep all preset poses inside a square render, then fit their actual alpha bounds to the portrait slot.
    const size=Math.min(2048,Math.max(512,Math.ceil(Math.max(box.w,box.h)*1.3)));
    rig.pose(p.pose,p.offsets,false);
    await rig.set({bodyType:'normal',arm,shade,overlay:true,layer3d:true,thick,...effects,...view,size:52,x:50,y:76,joints:p.joints.enabled,elbowR:p.joints.elbowR,elbowL:p.joints.elbowL,kneeR:p.joints.kneeR,kneeL:p.joints.kneeL},source);
    rig.draw(size);
    const scratch=newCanvas(size),sc=scratch.getContext('2d',{willReadFrequently:true});sc.drawImage(rig.canvas,0,0);
    const bounds=alphaBounds(sc.getImageData(0,0,size,size).data,size,size);
    if(!bounds)throw new Error('Empty model');
    const dest=fit(bounds,box);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(scratch,bounds.x,bounds.y,bounds.width,bounds.height,dest.x,dest.y,dest.w,dest.h);
  }
  return out;
}
async function render(){if(busy||loading||!skin||rig.failed)return;busy=true;dirty=false;syncButtons();const source=skin;const snapshot={...state,cuts:state.cuts.map(c=>({...c})),effects:{...cfg},source};try{const out=await compose(snapshot);if(!dirty&&source===skin&&!loading){preview.width=out.width;preview.height=out.height;preview.getContext('2d').drawImage(out,0,0);valid=true;status('ready');}}catch(e){console.error(e);if(!dirty)status('renderFail');}finally{busy=false;syncButtons();if(dirty&&!loading)schedule();}}

const png=()=>new Promise((resolve,reject)=>preview.toBlob(b=>b?resolve(b):reject(new Error('PNG')),'image/png'));
$('download').addEventListener('click',async()=>{if($('download').disabled)return;exporting=true;syncButtons();const n=preview.width;try{if(isMobileOutput()){await mobileSave(preview,status,`SkinToChibi-showcase-${n}.png`);return;}const blob=await png(),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`SkinToChibi-showcase-${n}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);status('saved')}catch{status('exportFail')}finally{exporting=false;syncButtons()}});
$('copyImage').addEventListener('click',async()=>{if($('copyImage').disabled)return;if(!window.isSecureContext||typeof ClipboardItem==='undefined'||!navigator.clipboard?.write){status('copyUnavailable');return;}exporting=true;syncButtons();try{const promise=png();promise.catch(()=>{});await navigator.clipboard.write([new ClipboardItem({'image/png':promise})]);status('copied')}catch{status('copyFail')}finally{exporting=false;syncButtons()}});
mountShare({canvas:()=>preview,lang:()=>lang,status,page:'showcase.html',canExport:()=>!$('download').disabled});
const skinInputs=mountSkinInputs({normalize:normalizeSkin,apply:normalized=>{skin=normalized.dataUrl;valid=false;dirty=true;},setBusy:value=>{loading=value;if(!value&&(dirty||!valid)&&skin)schedule();else syncButtons();},status,t});
$('bgColor').value=state.bgColor;setColor(state.bgColor);translate();syncButtons();if(rig.failed)status('webgl');else skinInputs.sample();

const mobilePreview=mountMobilePreview(t,{initial:expanded,onChange:value=>{expanded=value;saveSettings();}});
$('resetSettings').addEventListener('click',()=>{
 if(!window.confirm(t('resetSettingsConfirm')))return;
 settings.clear();Object.assign(cfg,defaults.cfg);Object.assign(state,defaults.state,{cuts:freshCuts()});expanded=false;mobilePreview?.setExpanded(false);$('bgColor').value=state.bgColor;setColor(state.bgColor);translate();schedule();
});
