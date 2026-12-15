import { mountShare } from './share.js';
import { ja,en } from './translations.js';
import { serializePose, parsePose, MAX_POSE_BYTES, poseFilename } from './pose-file.js';
import { trimTransparentCanvas } from './trim.js';
import { SkinRig, normalizeSkin, proportions } from './renderer.js';
import { SHADOW_DEFAULTS } from './shadow.js';
import { mountEffectsControls } from './effects-controls.js';
import { parts, base, zeroOffsets, defaultJoints, presetGroups, makePreset } from './presets.js';
import { VIEW_PRESETS, activeView, mirrorPose, oppositePart } from './pose-tools.js';
const $=id=>document.getElementById(id);
let lang=(navigator.language||'en').startsWith('ja')?'ja':'en';try{const saved=localStorage.getItem('stc-language');if(saved==='ja'||saved==='en')lang=saved}catch{}
const t=k=>(lang==='ja'?ja:en)[k]||k;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
let offsets=zeroOffsets();
let joints=defaultJoints();
let pose=base(), selected='head', skin=null, loading=false, ticket=0;
const camera={yaw:25,camPitch:10,size:65,x:50,y:82.5};
let cfg={...camera,...SHADOW_DEFAULTS,bodyType:'chibi',arm:'classic',overlay:true,layer3d:true,thick:3,shade:'flat',outerWidth:0,innerWidth:0,outerColor:'#ffffff',innerColor:'#808080',joints:false,elbowR:0,elbowL:0,kneeR:0,kneeL:0};
const rig=new SkinRig($('stage'));
function applyJointCfg(){Object.assign(cfg,{joints:joints.enabled,elbowR:joints.elbowR,elbowL:joints.elbowL,kneeR:joints.kneeR,kneeL:joints.kneeL});}
function status(key){$('status').textContent=key?t(key):'';}
function update(){applyJointCfg();rig.pose(pose,offsets,false);return rig.set(cfg,skin);}
function btn(text,fn){let b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',fn);return b;}
// Present short, mutually exclusive choices as always-visible buttons.
const choiceGroups=new Map();
const choiceSpecs={language:null,previewShape:'previewShapeLabel',resolution:'resolution',arm:'arm',bodyType:'bodyType',shade:'lighting',background:'background'};
Object.assign(ja,{previewShapeLabel:'プレビュー形状'});Object.assign(en,{previewShapeLabel:'Preview shape'});
function mountChoices(){
  for(const [id,key] of Object.entries(choiceSpecs)){
    const select=$(id), group=document.createElement('div');group.className='choice-buttons';group.id=id+'Choices';group.setAttribute('role','group');
    for(const option of select.options){
      const b=btn('',()=>{if(select.value!==option.value){select.value=option.value;select.dispatchEvent(new Event('change',{bubbles:true}));}syncChoices(id)});
      b.dataset.choice=option.value;group.append(b);
    }
    select.hidden=true;select.after(group);choiceGroups.set(id,{select,group,key});select.addEventListener('change',()=>syncChoices(id));
  }
}
function syncChoices(id){
  for(const [name,{select,group,key}] of choiceGroups){
    if(id&&id!==name)continue;
    group.setAttribute('aria-label',key?t(key):'Language');
    for(const b of group.children){
      const option=Array.from(select.options).find(o=>o.value===b.dataset.choice), active=select.value===option.value;
      b.textContent=name==='resolution'?option.value:option.textContent;b.title=option.textContent;
      b.setAttribute('aria-pressed',String(active));b.classList.toggle('active',active);
    }
  }
}
function range(host,label,min,max,val,step,change){const row=document.createElement('label');row.className='range';const text=document.createElement('span');text.textContent=label;const r=document.createElement('input'),n=document.createElement('input');r.type='range';n.type='number';for(const el of [r,n]){el.min=min;el.max=max;el.step=step;el.value=val;el.setAttribute('aria-label',label)}r.addEventListener('input',()=>{n.value=r.value;change(+r.value)});n.addEventListener('change',()=>{let v=n.value===''?+r.value:clamp(+n.value,min,max);if(!Number.isFinite(v))v=+r.value;n.value=r.value=v;change(+r.value)});row.append(text,r,n);host.append(row);}
let positionOpen=false;
function renderPose(){
  const tabs=$('partTabs');tabs.replaceChildren();
  for(const p of parts){const b=btn(t(p),()=>{selected=p;renderPose()});b.classList.toggle('active',selected===p);b.setAttribute('aria-pressed',selected===p);tabs.append(b)}
  const host=$('poseControls');host.replaceChildren();
  const title=document.createElement('div');title.className='control-title';title.textContent=t('rotation');host.append(title);
  ['pitch','yaw','roll'].forEach((axis,i)=>range(host,t(axis),-180,180,pose[selected][i],1,v=>{pose[selected][i]=v;rig.pose(pose,offsets)}));
  const details=document.createElement('details');details.className='position-details';details.open=positionOpen;details.addEventListener('toggle',()=>{positionOpen=details.open});
  const summary=document.createElement('summary');summary.textContent=t('translation');details.append(summary);
  ['moveX','moveY','moveZ'].forEach((axis,i)=>range(details,t(axis),-12,12,offsets[selected][i],.1,v=>{offsets[selected][i]=v;rig.pose(pose,offsets)}));
  const hint=document.createElement('small');hint.textContent=t('moveHint');details.append(hint);host.append(details);
  const jTitle=document.createElement('div');jTitle.className='control-title';jTitle.textContent=t('joints');host.append(jTitle);
  const line=document.createElement('label');line.className='line';
  const span=document.createElement('span');span.textContent=t('jointEnable');
  const check=document.createElement('input');check.type='checkbox';check.checked=joints.enabled;
  check.addEventListener('change',()=>{joints.enabled=check.checked;update();renderPose();});
  line.append(span,check);host.append(line);
  const jWrap=document.createElement('div');jWrap.style.display=joints.enabled?'block':'none';
  [['elbowR',0,135],['elbowL',0,135],['kneeR',0,135],['kneeL',0,135]].forEach(([key,min,max])=>{
    range(jWrap,t(key),min,max,joints[key],1,v=>{joints[key]=v;update();});
  });
  const jHint=document.createElement('small');jHint.textContent=t('jointHint');jWrap.append(jHint);
  const jReset=btn(t('resetJoints'),()=>{joints=defaultJoints();applyJointCfg();update();renderPose();});jReset.className='quiet part-reset';jWrap.append(jReset);
  host.append(jWrap);
  const reset=btn(t('resetPart'),()=>{pose[selected]=base()[selected];offsets[selected]=[0,0,0];renderPose();rig.pose(pose,offsets)});reset.className='quiet part-reset';host.append(reset);
}
function syncViewButtons(){
  const active=activeView(cfg);
  for(const b of $('viewPresets').children){const on=b.dataset.view===active;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));}
}
function renderViewButtons(){
  const host=$('viewPresets');host.replaceChildren();host.setAttribute('aria-label',t('viewPresets'));
  for(const v of VIEW_PRESETS){const b=btn(t(v.id),()=>{cfg.yaw=v.yaw;cfg.camPitch=v.camPitch;renderCamera();update()});b.dataset.view=v.id;host.append(b);}
  syncViewButtons();
}
function renderCamera(){const host=$('cameraControls');host.replaceChildren();for(const [key,label,min,max,step] of [['yaw','angle',-180,180,1],['camPitch','viewPitch',-90,90,1],['size','zoom',15,140,1],['x','posX',0,100,1],['y','posY',0,170,.5]])range(host,t(label),min,max,cfg[key],step,v=>{cfg[key]=v;syncViewButtons();update()});syncViewButtons();}
$('mirrorPose').addEventListener('click',()=>{({pose,offsets,joints}=mirrorPose(pose,offsets,joints));selected=oppositePart(selected);renderPose();update()});
// Pose exchange is local and independent from the skin/image export path.
let poseFileMessage='', poseFileTicket=0, importedPoseName='';
function poseFileStatus(key){
  poseFileMessage=key;
  const el=$('poseFileStatus');el.textContent=key?t(key):'';el.hidden=!key;
  el.classList.toggle('error',key==='poseSaveFail'||key==='poseLoadFail');
}
$('savePose').addEventListener('click',()=>{
  try{
    const name=window.prompt(t('poseNamePrompt'),importedPoseName);
    if(name===null)return;
    const json=serializePose({pose,offsets,joints},name);
    const url=URL.createObjectURL(new Blob([json],{type:'application/json'}));
    try{
      const a=document.createElement('a');a.href=url;a.download=poseFilename();a.click();
      importedPoseName=name.trim();poseFileStatus('poseSaved');
    }finally{setTimeout(()=>URL.revokeObjectURL(url),3000);}
  }catch{poseFileStatus('poseSaveFail');}
});
$('loadPose').addEventListener('click',()=>$('poseFile').click());
$('poseFile').addEventListener('change',async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  const id=++poseFileTicket;
  try{
    if(f.size>MAX_POSE_BYTES)throw new Error('Pose file too large');
    const text=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());
    if(id!==poseFileTicket)return;
    const next=parsePose(text); // validate everything before replacing current settings
    ({pose,offsets,joints}=next);importedPoseName=next.name;
    renderPose();update();poseFileStatus('poseLoaded');
  }catch{if(id===poseFileTicket)poseFileStatus('poseLoadFail');}
});
function renderThickness(){const host=$('thickness');host.replaceChildren();if(cfg.overlay&&cfg.layer3d)range(host,t('thick'),1,6,cfg.thick,1,v=>{cfg.thick=v;update()});}
const {renderOutline,renderShadows}=mountEffectsControls(cfg,t,update);
function renderPresets(){
  const el=$('presets');el.replaceChildren();
  for(const group of presetGroups){
    const section=document.createElement('div');section.className='preset-group';
    const title=document.createElement('div');title.className='control-title';title.textContent=group[lang];section.append(title);
    const row=document.createElement('div');row.className='preset-buttons';
    for(const spec of group.poses){
      const b=btn(spec[lang],()=>{({pose,offsets,joints}=makePreset(spec.id));importedPoseName='';renderPose();update()});
      b.dataset.preset=spec.id;row.append(b);
    }
    section.append(row);el.append(section);
  }
}
function translate(){document.documentElement.lang=lang;$('language').value=lang;document.querySelectorAll('[data-i]').forEach(el=>el.textContent=t(el.dataset.i));$('mirrorPose').title=t('mirrorHint');poseFileStatus(poseFileMessage);renderPose();renderViewButtons();renderCamera();renderPresets();renderThickness();renderOutline();renderShadows();syncBodyType();previewShape();syncChoices();status(rig.failed?'webgl':'');}
$('language').addEventListener('change',()=>{lang=$('language').value;try{localStorage.setItem('stc-language',lang)}catch{}translate()});
async function load(src){const id=++ticket;loading=true;syncExportButtons();try{const normalized=await normalizeSkin(src);if(id!==ticket)return;skin=normalized.dataUrl;cfg.arm=$('arm').value;await update();if(id===ticket)status('ready');}catch(e){if(id===ticket)status('invalid');}finally{if(id===ticket){loading=false;syncExportButtons();}}}
async function file(f){if(!f)return;try{const sig=new Uint8Array(await f.slice(0,8).arrayBuffer());if(f.size>5*1024*1024||sig.length!==8||![137,80,78,71,13,10,26,10].every((v,i)=>sig[i]===v)){status('invalid');return}const url=URL.createObjectURL(f);try{await load(url)}finally{URL.revokeObjectURL(url)}}catch{status('invalid')}}
$('skinFile').addEventListener('change',e=>{file(e.target.files[0]);e.target.value=''});const drop=$('drop');for(const ev of ['dragenter','dragover'])drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('over')});drop.addEventListener('dragleave',()=>drop.classList.remove('over'));drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('over');file(e.dataTransfer.files[0])});
$('demo').addEventListener('click',()=>load('./assets/demo-skin.png'));$('arm').addEventListener('change',()=>{cfg.arm=$('arm').value;update()});
function syncBodyType(){
  $('bodyType').value=cfg.bodyType;
  const m=proportions(cfg);
  $('ratioNumber').textContent=String(m.height/m.head);
}
$('bodyType').addEventListener('change',()=>{
  cfg.bodyType=$('bodyType').value==='normal'?'normal':'chibi';
  syncBodyType();update();
});
$('shade').addEventListener('change',()=>{cfg.shade=$('shade').value;update()});for(const key of ['overlay','layer3d'])$(key).addEventListener('change',()=>{cfg[key]=$(key).checked;$('layer3d').disabled=!cfg.overlay;renderThickness();update()});
$('resetPose').addEventListener('click',()=>{pose=base();offsets=zeroOffsets();joints=defaultJoints();importedPoseName='';renderPose();update()});$('resetCamera').addEventListener('click',()=>{Object.assign(cfg,camera);renderCamera();update()});
function hslHex(h,s,l){s/=100;l/=100;const a=s*Math.min(l,1-l);const ch=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return `#${ch(0)}${ch(8)}${ch(4)}`;}
const favorites=['#ffffff','#222222','#d9f1e9','#b8d8ed','#f3c7d8','#d7c8ec','#f6e2ae','#e9b899','#b8dfca','#b9c0cc','#f2e5d4','#d8edb6'];
const grays=Array.from({length:12},(_,i)=>{const v=Math.round(245-i*225/11).toString(16).padStart(2,'0');return `#${v}${v}${v}`});
const colors=[...favorites,...grays,...[90,76,61,46,30].flatMap(l=>Array.from({length:12},(_,i)=>hslHex(i*30,72,l)))];
for(const c of colors){const b=btn('',()=>{enableColor();$('bgColor').value=c;bg()});b.className='swatch';b.style.backgroundColor=c;b.dataset.color=c;b.title=c;b.setAttribute('aria-label',c);$('palette').append(b)}
function bg(){syncChoices('background');const mode=$('background').value;$('copyTrimRow').hidden=mode!=='transparent';$('copyTrim').disabled=mode!=='transparent';const stage=$('stage').parentElement;const color=$('bgColor').value;stage.style.setProperty('--bg',mode==='transparent'?'transparent':color);stage.style.setProperty('--bg-radius',mode==='circle'?'50%':'0');$('colorValue').textContent=color;for(const b of $('palette').children)b.setAttribute('aria-pressed',String(mode!=='transparent'&&b.dataset.color===color));}
function enableColor(){if($('background').value==='transparent')$('background').value='solid';}
$('background').addEventListener('change',bg);$('bgColor').addEventListener('input',()=>{enableColor();bg()});
function previewShape(){const circle=$('previewShape').value==='circle';$('stage').parentElement.classList.toggle('circle-preview',circle);$('previewShape').title=circle?t('previewOnly'):'';document.querySelector('.preview-meta span:last-child').textContent=circle?t('previewOnly'):'1:1';}
$('previewShape').addEventListener('change',previewShape);
const stage=$('stage');
function moveCenter(x,y){cfg.x=clamp(Math.round(x),0,100);cfg.y=clamp(Math.round((y+cfg.size/2)*2)/2,0,170);renderCamera();update();}
$('resetPosition').addEventListener('click',()=>moveCenter(50,50));
let drag=null;const DRAG_THRESHOLD=5;
stage.addEventListener('pointerdown',e=>{if(drag||!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false};stage.setPointerCapture(e.pointerId);});
function movePointer(e){if(!drag||drag.id!==e.pointerId)return;if(!drag.moved){if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<DRAG_THRESHOLD)return;drag.moved=true;}const dx=e.clientX-drag.lastX,dy=e.clientY-drag.lastY;if(!dx&&!dy)return;cfg.yaw=((cfg.yaw+dx*.6+180)%360+360)%360-180;cfg.camPitch=clamp(cfg.camPitch+dy*.5,-90,90);cfg.yaw=Math.round(cfg.yaw);cfg.camPitch=Math.round(cfg.camPitch);drag.lastX=e.clientX;drag.lastY=e.clientY;renderCamera();update();}
stage.addEventListener('pointermove',movePointer);
stage.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;movePointer(e);if(!drag.moved){const r=stage.getBoundingClientRect();if(r.width&&r.height&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){moveCenter((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100);}}drag=null;if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);});
for(const ev of ['pointercancel','lostpointercapture'])stage.addEventListener(ev,e=>{if(drag?.id===e.pointerId)drag=null});
stage.addEventListener('wheel',e=>{e.preventDefault();cfg.size=clamp(cfg.size-Math.sign(e.deltaY)*3,15,140);renderCamera();update()},{passive:false});
let exporting=false;
function syncExportButtons(){const disabled=loading||exporting||!skin||rig.failed;for(const id of ['download','copyImage','shareImage','shareX'])$(id).disabled=disabled;}
// Shared composition path; optional trimming applies only to transparent-background clipboard copies.
function makeExportCanvas(n){
  try{
    rig.draw(n);
    const out=document.createElement('canvas');out.width=out.height=n;
    const ctx=out.getContext('2d');const mode=$('background').value;ctx.fillStyle=$('bgColor').value;
    if(mode==='solid')ctx.fillRect(0,0,n,n);
    if(mode==='circle'){ctx.beginPath();ctx.arc(n/2,n/2,n/2,0,Math.PI*2);ctx.fill()}
    ctx.drawImage(rig.canvas,0,0);return out;
  }finally{rig.draw()}
}
function makePNG(n,trim=false){return new Promise((resolve,reject)=>{const out=makeExportCanvas(n);const result=trim?trimTransparentCanvas(out):out;result.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG export')),'image/png')});}
function canExport(){return Boolean(skin&&!loading&&!exporting&&!rig.failed)}
$('download').addEventListener('click',async()=>{
  if(!canExport())return;const n=Number($('resolution').value);exporting=true;syncExportButtons();
  try{const blob=await makePNG(n);const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`SkinToChibi-${n}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);status('saved')}
  catch(e){status('exportFail')}finally{exporting=false;syncExportButtons()}
});
$('copyImage').addEventListener('click',async()=>{
  if(!canExport())return;
  if(!window.isSecureContext||typeof ClipboardItem==='undefined'||!navigator.clipboard?.write){status('copyUnavailable');return;}
  exporting=true;syncExportButtons();
  try{
    // Start clipboard.write in the click event, before awaiting PNG encoding.
    // Promise-backed ClipboardItem also preserves Safari's user-gesture requirement.
    const n=Number($('resolution').value);
    const trim=$('background').value==='transparent'&&$('copyTrim').checked;
    const png=Promise.resolve().then(()=>makePNG(n,trim));png.catch(()=>{});
    await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);status('copied');
  }catch(e){status('copyFail')}finally{exporting=false;syncExportButtons()}
});
mountShare({canvas:()=>makeExportCanvas(Number($('resolution').value)),lang:()=>lang,status,canExport});
mountChoices();translate();bg();syncExportButtons();if(!rig.failed)load('./assets/demo-skin.png');
