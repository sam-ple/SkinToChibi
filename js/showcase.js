import { normalizeSkin, SkinRig } from './renderer.js';
import { SHADOW_PRESETS } from './shadow.js';
import { makePreset } from './presets.js';

const $ = id => document.getElementById(id);
const langs = {
  ja: {
    local:'ブラウザ内処理', title:'スキン紹介画像', tagline:'スキンを読み込むだけで、紹介カードをまとめて作成。', beta:'β版', preview:'プレビュー', previewHint:'固定レイアウトで1枚にまとめます。文字入れはCanva等でどうぞ。', resolution:'出力サイズ', copyImage:'画像をコピー', download:'PNGを保存 ↓', skin:'スキン', sample:'サンプル', choose:'PNGを選択 / ドロップ', skinRights:'ご自身が作成したスキン、または利用許可を得ているなど、使用する権利のあるスキン画像のみご使用ください。', arm:'腕のモデル', bodyType:'体型', mainPose:'メインポーズ', poseHint:'左の大きな画像に使うポーズです。右側には正面・横・背面・ミニキャラを自動配置します。', appearance:'見た目', background:'背景色', shadow:'影', outline:'輪郭線', appearanceHint:'まずは固定レイアウト1種類です。紹介画像の文字入れや装飾は外部ツールとの併用を想定しています。', notes:'メモ', notesBody:'このページは「スキン紹介画像を手早く作る」ためのβ版です。自由編集は増やしすぎず、繰り返し使いやすい形を目指します。', usageTitle:'利用上の注意', imageRights:'生成した画像は、元のスキンの利用条件に従って、プロフィール画像やサムネイルなどにご使用ください。第三者の権利を侵害する利用は禁止します。', imagePrivacy:'スキン画像および生成画像はブラウザ内で処理され、本ツールからサーバーへの送信・保存は行いません。', disclaimer:'Minecraftの非公式ファンメイドツールです。MojangおよびMicrosoftによる承認を受けたものではなく、両社とは関係ありません。', operator:'運営・開発：', contact:'お問い合わせ：', credit:'描画エンジンは', based:'を元に改変。',
    ready:'スキンを読み込みました。', invalid:'PNGスキンを読み込めませんでした。対応サイズを確認してください。', saved:'PNGを保存しました。', copied:'画像をクリップボードにコピーしました。', copyFail:'画像をコピーできませんでした。PNG保存をご利用ください。', copyUnavailable:'このブラウザや接続環境では画像コピーが利用できません。PNG保存をご利用ください。', exportFail:'PNG保存に失敗しました。', webgl:'WebGLが利用できません。別のブラウザをお試しください。',
    armAuto:'自動', armClassic:'ワイド', armSlim:'スリム',
    typeChibi:'2.4頭身', typeNormal:'4頭身',
    poseStand:'基本', poseWave:'手を振る', poseCute:'かわいいステップ', poseHero:'ヒーロー', poseHeart:'ハート風', poseCheer:'バンザイ',
    shadowOff:'なし', shadowSoft:'やわらかい', outlineOff:'なし', outlineOn:'白ふち',
    resSmall:'小', resMedium:'中', resLarge:'大'
  },
  en: {
    local:'Local processing', title:'Skin showcase card', tagline:'Load a skin and quickly create a showcase card.', beta:'Beta', preview:'Preview', previewHint:'A fixed layout combines everything into one image. Add text later in Canva or similar tools.', resolution:'Export size', copyImage:'Copy image', download:'Save PNG ↓', skin:'Skin', sample:'Sample', choose:'Select or drop a PNG', skinRights:'Please use only skins you created yourself or are permitted to use.', arm:'Arm model', bodyType:'Body type', mainPose:'Main pose', poseHint:'This pose is used for the large main render. Front, side, back, and chibi views are placed automatically on the right.', appearance:'Appearance', background:'Background color', shadow:'Shadow', outline:'Outline', appearanceHint:'This first beta uses a single fixed layout. Text and extra decoration are meant to be done in external tools.', notes:'Notes', notesBody:'This page is a beta focused on quickly creating skin showcase images. The goal is to stay simple and repeatable rather than become a full editor.', usageTitle:'Usage notes', imageRights:'Use generated images according to the original skin’s usage terms, such as for profile pictures or thumbnails. Do not infringe the rights of others.', imagePrivacy:'Skin images and generated images are processed locally in your browser. This tool does not upload or store them on a server.', disclaimer:'Unofficial fan-made tool for Minecraft. Not approved by or affiliated with Mojang or Microsoft.', operator:'Operator & development:', contact:'Contact:', credit:'Rendering engine adapted from', based:'',
    ready:'Skin loaded.', invalid:'Could not load the PNG skin. Check supported dimensions.', saved:'PNG saved.', copied:'Image copied to clipboard.', copyFail:'Could not copy the image. Please use Save PNG.', copyUnavailable:'Image copying is unavailable in this browser or connection. Please use Save PNG.', exportFail:'Could not save PNG.', webgl:'WebGL is unavailable. Try another browser.',
    armAuto:'Auto', armClassic:'Classic', armSlim:'Slim',
    typeChibi:'2.4 heads', typeNormal:'4 heads',
    poseStand:'Stand', poseWave:'Wave', poseCute:'Cute step', poseHero:'Hero', poseHeart:'Heart pose', poseCheer:'Cheer',
    shadowOff:'Off', shadowSoft:'Soft', outlineOff:'Off', outlineOn:'White edge',
    resSmall:'Small', resMedium:'Medium', resLarge:'Large'
  }
};
const canvas = $('showcaseCanvas');
const ctx = canvas.getContext('2d');
const renderPool = $('renderPool');
let lang = (()=>{try{return localStorage.getItem('stc-language')||'ja'}catch{return 'ja'}})();
let loading = false, exporting = false, skin = '', slim = false, ticket = 0;
const state = { arm:'auto', bodyType:'normal', pose:'hero', bgColor:'#cfe7f2', shadow:'soft', outline:'on', resolution:1024 };
const armOptions = [{id:'auto',k:'armAuto'},{id:'classic',k:'armClassic'},{id:'slim',k:'armSlim'}];
const bodyOptions = [{id:'chibi',k:'typeChibi'},{id:'normal',k:'typeNormal'}];
const poseOptions = [{id:'stand',k:'poseStand'},{id:'wave',k:'poseWave'},{id:'cuteStep',k:'poseCute'},{id:'hero',k:'poseHero'},{id:'littleHeart',k:'poseHeart'},{id:'cheer',k:'poseCheer'}];
const shadowOptions = [{id:'off',k:'shadowOff'},{id:'soft',k:'shadowSoft'}];
const outlineOptions = [{id:'off',k:'outlineOff'},{id:'on',k:'outlineOn'}];
const resolutions = [{id:512,k:'resSmall'},{id:1024,k:'resMedium'},{id:2048,k:'resLarge'}];
const views = ['main','front','side','back','chibi'];
const rigs = Object.fromEntries(views.map(name=>{
  const host = document.createElement('div');
  host.className = 'render-host';
  renderPool.appendChild(host);
  return [name,new SkinRig(host)];
}));
function t(k){return (langs[lang]||langs.ja)[k] ?? k;}
function status(key){$('status').textContent = key ? t(key) : '';}
function makeChoiceButtons(hostId, options, current, onPick){
  const host = $(hostId); host.replaceChildren();
  for(const opt of options){
    const b = document.createElement('button');
    b.type='button'; b.textContent=t(opt.k); b.dataset.value=String(opt.id);
    const active=String(opt.id)===String(current); b.classList.toggle('active',active); b.setAttribute('aria-pressed',String(active));
    b.addEventListener('click',()=>onPick(opt.id)); host.appendChild(b);
  }
}
function roundedRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function drawPanel(x,y,w,h){ctx.save(); ctx.shadowColor='rgba(17,38,32,.08)'; ctx.shadowBlur=22; ctx.shadowOffsetY=8; ctx.fillStyle='rgba(255,255,255,.72)'; roundedRect(ctx,x,y,w,h,28); ctx.fill(); ctx.restore();}
function drawImageContain(img, box){
  const iw = img.width || 1, ih = img.height || 1;
  const scale = Math.min(box.w/iw, box.h/ih);
  const w = iw*scale, h = ih*scale;
  const x = box.x + (box.w - w)/2, y = box.y + (box.h - h)/2;
  ctx.drawImage(img, x, y, w, h);
}
function outlineCfg(){ return state.outline === 'on' ? { outerWidth: 6, innerWidth: 0, outerColor:'#ffffff', innerColor:'#808080' } : { outerWidth:0, innerWidth:0, outerColor:'#ffffff', innerColor:'#808080' }; }
function shadowCfg(){ return state.shadow === 'soft' ? { ...SHADOW_PRESETS.soft, groundShadow:false, groundOpacity:0, dropDirection:'downRight' } : { dropShadow:false, dropOpacity:0, dropDistance:0, dropBlur:0, groundShadow:false, groundOpacity:0, dropDirection:'downRight' }; }
function resolvedArm(){ if(state.arm !== 'auto') return state.arm; return slim ? 'slim' : 'classic'; }
function baseCfg(){ return { arm: resolvedArm(), overlay:true, layer3d:true, thick:3, shade:'shaded', x:50, y:83, size:72, bodyType:state.bodyType, ...outlineCfg(), ...shadowCfg() }; }
function viewCfg(name){
  if(name==='main') return { ...baseCfg(), yaw:18, camPitch:8, size:76, x:50, y:83 };
  if(name==='front') return { ...baseCfg(), yaw:0, camPitch:8, size:70, x:50, y:83 };
  if(name==='side') return { ...baseCfg(), yaw:35, camPitch:8, size:70, x:50, y:83 };
  if(name==='back') return { ...baseCfg(), yaw:180, camPitch:8, size:70, x:50, y:83 };
  return { ...baseCfg(), bodyType:'chibi', yaw:20, camPitch:10, size:74, x:50, y:84 };
}
function viewPose(name){
  if(name==='main') return makePreset(state.pose);
  if(name==='chibi') return makePreset(state.pose === 'hero' ? 'littleHeart' : state.pose);
  return makePreset('stand');
}
async function rerender(){
  $('colorValue').textContent = state.bgColor;
  if(Object.values(rigs).some(r=>r.failed)){ status('webgl'); return; }
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = state.bgColor;
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.save();
  ctx.globalAlpha = .16; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(140,120,90,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(920,140,70,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(920,900,110,0,Math.PI*2); ctx.fill();
  ctx.restore();
  const panels = {
    main:{x:36,y:36,w:560,h:952},
    front:{x:620,y:36,w:172,h:172},
    side:{x:816,y:36,w:172,h:172},
    back:{x:620,y:232,w:172,h:172},
    chibi:{x:620,y:428,w:368,h:560}
  };
  Object.values(panels).forEach(p=>drawPanel(p.x,p.y,p.w,p.h));
  if(!skin){ syncButtons(); return; }
  for(const name of views){
    const rig = rigs[name];
    const cfg = viewCfg(name); const preset = viewPose(name);
    await rig.set({ ...cfg, joints:preset.joints }, skin);
    rig.pose(preset.pose, preset.offsets, true);
    rig.draw(name==='main'||name==='chibi' ? 1024 : 512);
  }
  drawImageContain(rigs.main.canvas, {x:56,y:76,w:520,h:872});
  drawImageContain(rigs.front.canvas, {x:632,y:48,w:148,h:148});
  drawImageContain(rigs.side.canvas, {x:828,y:48,w:148,h:148});
  drawImageContain(rigs.back.canvas, {x:632,y:244,w:148,h:148});
  drawImageContain(rigs.chibi.canvas, {x:640,y:450,w:328,h:510});
  ctx.fillStyle='rgba(39,61,54,.75)';
  ctx.font='700 20px system-ui, sans-serif';
  ctx.fillText('SkinToChibi', 650, 968);
  syncButtons();
}
function syncButtons(){ const disabled = loading || exporting || !skin || Object.values(rigs).some(r=>r.failed); $('download').disabled = disabled; $('copyImage').disabled = disabled; }
async function load(src){ const id = ++ticket; loading = true; syncButtons(); try{ const normalized = await normalizeSkin(src); if(id!==ticket) return; skin = normalized.dataUrl; slim = normalized.slim; await rerender(); status('ready'); } catch { if(id===ticket) status('invalid'); } finally { if(id===ticket){ loading=false; syncButtons(); } } }
async function file(f){ if(!f) return; try{ const sig = new Uint8Array(await f.slice(0,8).arrayBuffer()); if(f.size>5*1024*1024||sig.length!==8||![137,80,78,71,13,10,26,10].every((v,i)=>sig[i]===v)){ status('invalid'); return; } const url = URL.createObjectURL(f); try{ await load(url); } finally { URL.revokeObjectURL(url); } } catch { status('invalid'); } }
$('skinFile').addEventListener('change',e=>{ file(e.target.files[0]); e.target.value=''; });
const drop = $('drop'); for(const ev of ['dragenter','dragover']) drop.addEventListener(ev,e=>{ e.preventDefault(); drop.classList.add('over'); }); drop.addEventListener('dragleave',()=>drop.classList.remove('over')); drop.addEventListener('drop',e=>{ e.preventDefault(); drop.classList.remove('over'); file(e.dataTransfer.files[0]); });
$('demo').addEventListener('click',()=>load('./assets/demo-skin.png'));
$('bgColor').addEventListener('input',()=>{ state.bgColor = $('bgColor').value; rerender(); });
$('download').addEventListener('click', async()=>{ if($('download').disabled) return; exporting=true; syncButtons(); try { const out = document.createElement('canvas'); out.width = out.height = Number(state.resolution); const octx = out.getContext('2d'); octx.drawImage(canvas,0,0,out.width,out.height); const blob = await new Promise((resolve,reject)=>out.toBlob(b=>b?resolve(b):reject(new Error('png')),'image/png')); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `SkinToChibi-showcase-${state.resolution}.png`; a.click(); setTimeout(()=>URL.revokeObjectURL(url),3000); status('saved'); } catch { status('exportFail'); } finally { exporting=false; syncButtons(); } });
$('copyImage').addEventListener('click', async()=>{ if($('copyImage').disabled) return; if(!window.isSecureContext||typeof ClipboardItem==='undefined'||!navigator.clipboard?.write){ status('copyUnavailable'); return; } exporting=true; syncButtons(); try { const out = document.createElement('canvas'); out.width = out.height = Number(state.resolution); out.getContext('2d').drawImage(canvas,0,0,out.width,out.height); const png = new Promise((resolve,reject)=>out.toBlob(b=>b?resolve(b):reject(new Error('png')),'image/png')); await navigator.clipboard.write([new ClipboardItem({'image/png': png})]); status('copied'); } catch { status('copyFail'); } finally { exporting=false; syncButtons(); } });
$('language').addEventListener('change',()=>{ lang=$('language').value; try{ localStorage.setItem('stc-language',lang); }catch{} translate(); rerender(); });
function translate(){ document.documentElement.lang = lang; $('language').value = lang; document.querySelectorAll('[data-i]').forEach(el=>el.textContent=t(el.dataset.i)); makeChoiceButtons('armChoices', armOptions, state.arm, v=>{state.arm=v; rerender();}); makeChoiceButtons('bodyChoices', bodyOptions, state.bodyType, v=>{state.bodyType=v; rerender();}); makeChoiceButtons('poseChoices', poseOptions, state.pose, v=>{state.pose=v; rerender();}); makeChoiceButtons('shadowChoices', shadowOptions, state.shadow, v=>{state.shadow=v; rerender();}); makeChoiceButtons('outlineChoices', outlineOptions, state.outline, v=>{state.outline=v; rerender();}); makeChoiceButtons('resolutionChoices', resolutions, state.resolution, v=>{state.resolution=Number(v);}); $('colorValue').textContent = state.bgColor; }
translate(); syncButtons(); if(Object.values(rigs).some(r=>r.failed)) status('webgl'); else load('./assets/demo-skin.png');
