import { serializePose, parsePose, MAX_POSE_BYTES, poseFilename } from './pose-file.js';
import { trimTransparentCanvas } from './trim.js';
import { SkinRig, normalizeSkin, proportions } from './renderer.js';
import { SHADOW_DEFAULTS, SHADOW_PRESETS, activeShadowPreset } from './shadow.js';
import { parts, base, zeroOffsets, defaultJoints, presetGroups, makePreset } from './presets.js';
import { VIEW_PRESETS, activeView, mirrorPose, oppositePart } from './pose-tools.js';
const $=id=>document.getElementById(id);
const ja={local:'ブラウザ内処理',tagline:'自分のスキンを、ミニキャラに。',heads:'頭身',preview:'プレビュー',resetView:'視点リセット',drag:'クリックで移動・ドラッグで回転・スクロールで拡大縮小',resolution:'出力サイズ',download:'PNGを保存 ↓',skin:'スキン',sample:'サンプル',choose:'PNGを選択 / ドロップ',arm:'腕のモデル',auto:'自動',classic:'ワイド',slim:'スリム',pose:'ポーズ',reset:'リセット',poseHint:'左右はキャラクターから見た方向です。',camera:'カメラ・配置',appearance:'外観',lighting:'ライティング',shaded:'陰影あり',flat:'フラット',overlay:'スキンの2層目',layer3d:'2層目を立体化',background:'背景',transparent:'透過',solid:'単色',circle:'円形',disclaimer:'Minecraftの非公式ファンメイドツールです。MojangおよびMicrosoftによる承認を受けたものではなく、両社とは関係ありません。',credit:'描画エンジンは',based:'を元に改変。',head:'頭',body:'胴体',armR:'右腕',armL:'左腕',legR:'右脚',legL:'左脚',pitch:'前後 X',yaw:'左右 Y',roll:'傾き Z',angle:'水平回転',viewPitch:'上下回転',zoom:'拡大率',posX:'横位置',posY:'縦位置',thick:'厚み',stand:'基本',wave:'手を振る',jump:'ジャンプ',run:'走る',sit:'座る',cheer:'バンザイ',ready:'スキンを読み込みました。',invalid:'PNGスキンを読み込めませんでした。対応サイズを確認してください。',saved:'PNGを保存しました。',exportFail:'PNG保存に失敗しました。',webgl:'WebGLが利用できません。別のブラウザをお試しください。'};
const en={local:'Local processing',tagline:'Turn your Minecraft skin into a mini character.',heads:'heads tall',preview:'Preview',resetView:'Reset view',drag:'Click to move · Drag to rotate · Scroll to zoom',resolution:'Export size',download:'Save PNG ↓',skin:'Skin',sample:'Sample',choose:'Select or drop a PNG',arm:'Arm model',auto:'Auto',classic:'Classic',slim:'Slim',pose:'Pose',reset:'Reset',poseHint:'Left and right refer to the character’s perspective.',camera:'Camera & framing',appearance:'Appearance',lighting:'Lighting',shaded:'Shaded',flat:'Flat',overlay:'Skin outer layer',layer3d:'3D outer layer',background:'Background',transparent:'Transparent',solid:'Solid',circle:'Circle',disclaimer:'Unofficial fan-made tool for Minecraft. Not approved by or affiliated with Mojang or Microsoft.',credit:'Rendering engine adapted from',based:'',head:'Head',body:'Body',armR:'Right arm',armL:'Left arm',legR:'Right leg',legL:'Left leg',pitch:'Pitch X',yaw:'Yaw Y',roll:'Roll Z',angle:'Rotation',viewPitch:'Elevation',zoom:'Zoom',posX:'Position X',posY:'Position Y',thick:'Thickness',stand:'Stand',wave:'Wave',jump:'Jump',run:'Run',sit:'Sit',cheer:'Cheer',ready:'Skin loaded.',invalid:'Could not load the PNG skin. Check supported dimensions.',saved:'PNG saved.',exportFail:'Could not save PNG.',webgl:'WebGL is unavailable. Try another browser.'};
Object.assign(ja,{small:'小（512 × 512）',medium:'中（1024 × 1024）',large:'大（2048 × 2048）',square:'正方形',rotation:'回転',translation:'位置調整',moveX:'移動 X',moveY:'移動 Y',moveZ:'移動 Z',resetPart:'このパーツをリセット',colorChart:'カラーチャート',customColor:'自由な色',resetPosition:'位置リセット',moveHint:'各パーツの位置を調整できます。重なりや分離は自由です。',previewOnly:'円形プレビューは表示確認用です。出力は正方形です。'});
Object.assign(en,{small:'Small (512 × 512)',medium:'Medium (1024 × 1024)',large:'Large (2048 × 2048)',square:'Square',rotation:'Rotation',translation:'Position adjustment',moveX:'Move X',moveY:'Move Y',moveZ:'Move Z',resetPart:'Reset this part',colorChart:'Color chart',customColor:'Custom color',resetPosition:'Reset position',moveHint:'Adjust each part’s position freely. Overlap and separation are allowed.',previewOnly:'Circular preview only. Exports remain square.'});
Object.assign(ja,{outline:'輪郭線',outerLine:'外周線',innerLine:'パーツ境界線',white:'白',black:'黒',gray:'灰',lineWidth:'太さ (px)',outlineHint:'0pxで線なし。太さは512px出力を基準に自動調整されます。',joints:'関節（実験）',jointEnable:'肘・膝を有効化',jointHint:'ONにすると腕と脚を2分割して、肘と膝を曲げられます。OFFなら従来どおりです。',elbowR:'右肘',elbowL:'左肘',kneeR:'右膝',kneeL:'左膝',resetJoints:'関節をリセット'});
Object.assign(en,{outline:'Outline',outerLine:'Outer outline',innerLine:'Part boundaries',white:'White',black:'Black',gray:'Gray',lineWidth:'Width (px)',outlineHint:'0 px disables the line. Width scales with output size relative to 512 px.',joints:'Joints (experimental)',jointEnable:'Enable elbows & knees',jointHint:'When enabled, arms and legs are split into two segments so elbows and knees can bend.',elbowR:'Right elbow',elbowL:'Left elbow',kneeR:'Right knee',kneeL:'Left knee',resetJoints:'Reset joints'});
Object.assign(ja,{bodyType:'体型',bodyChibi:'2.4頭身',bodyNormal:'4頭身'});
Object.assign(en,{bodyType:'Body type',bodyChibi:'2.4 heads',bodyNormal:'4 heads'});
Object.assign(ja,{"skinRights":"ご自身が作成したスキン、または利用許可を得ているなど、使用する権利のあるスキン画像のみご使用ください。","usageTitle":"利用上の注意","imageRights":"生成した画像は、元のスキンの利用条件に従って、プロフィール画像やサムネイルなどにご使用ください。第三者の権利を侵害する利用は禁止します。","imagePrivacy":"スキン画像および生成画像はブラウザ内で処理され、本ツールからサーバーへの送信・保存は行いません。"});
Object.assign(en,{"skinRights":"Please use only skin images you have the right to use, such as skins you created or have permission to use.","usageTitle":"Usage notes","imageRights":"You may use generated images for profile pictures, thumbnails, and other purposes, subject to the usage terms of the original skin. Do not infringe upon the rights of others.","imagePrivacy":"Skin images and generated images are processed locally in your browser. This tool does not upload or store them on a server."});
Object.assign(ja,{shadow:'影',dropShadow:'ドロップシャドウ',groundShadow:'足元の影',dropOpacity:'濃さ (%)',dropDistance:'距離 (px)',dropBlur:'ぼかし (px)',groundOpacity:'濃さ (%)',shadowHint:'影はプレビューとPNG・コピーに反映されます。距離とぼかしは512px基準です。',copyImage:'画像をコピー',copied:'画像をクリップボードにコピーしました。',copyFail:'画像をコピーできませんでした。PNG保存をご利用ください。',copyUnavailable:'このブラウザや接続環境では画像コピーが利用できません。PNG保存をご利用ください。'});
Object.assign(en,{shadow:'Shadows',dropShadow:'Drop shadow',groundShadow:'Ground shadow',dropOpacity:'Opacity (%)',dropDistance:'Distance (px)',dropBlur:'Blur (px)',groundOpacity:'Opacity (%)',shadowHint:'Shadows appear in the preview and exported/copied images. Distance and blur are relative to 512 px.',copyImage:'Copy image',copied:'Image copied to clipboard.',copyFail:'Could not copy the image. Please use Save PNG.',copyUnavailable:'Image copying is unavailable in this browser or connection. Please use Save PNG.'});
Object.assign(ja,{shadowPreset:'影のプリセット',shadowNone:'なし',shadowSoft:'やわらかい',shadowCustom:'カスタム',shadowDirection:'影の向き',downRight:'右下 ↘',downLeft:'左下 ↙',upRight:'右上 ↗',upLeft:'左上 ↖'});
Object.assign(en,{shadowPreset:'Shadow presets',shadowNone:'None',shadowSoft:'Soft',shadowCustom:'Custom',shadowDirection:'Shadow direction',downRight:'Bottom right ↘',downLeft:'Bottom left ↙',upRight:'Top right ↗',upLeft:'Top left ↖'});
Object.assign(ja,{viewPresets:'視点',viewFront:'正面',viewDiagonal:'斜め',viewBack:'背面',viewRight:'右側面',viewLeft:'左側面',viewTop:'真上',mirrorPose:'左右反転',mirrorHint:'ポーズのみ左右反転（スキンの模様は維持）'});
Object.assign(en,{viewPresets:'View',viewFront:'Front',viewDiagonal:'Angled',viewBack:'Back',viewRight:'Right side',viewLeft:'Left side',viewTop:'Top',mirrorPose:'Mirror pose',mirrorHint:'Mirror the pose, not the skin texture'});
Object.assign(ja,{copyTrim:'コピー時に透明な余白を削除',copyTrimHint:'透過背景のときのみ。輪郭線・影を含めて切り抜きます。'});
Object.assign(en,{copyTrim:'Trim transparent margins when copying',copyTrimHint:'Transparent backgrounds only. Includes outlines and shadows.'});
Object.assign(ja,{operator:'運営・開発：',contact:'お問い合わせ：'});
Object.assign(en,{operator:'Developed and maintained by:',contact:'Contact:'});
Object.assign(ja,{savePose:'ポーズを保存',loadPose:'ポーズを読み込む',poseFileHint:'JSON形式。スキン・体型・外観は含みません。',poseNamePrompt:'ポーズ名（任意・80文字以内）。空欄でも保存できます。',poseSaved:'ポーズを保存しました。',poseLoaded:'ポーズを読み込みました。',poseSaveFail:'ポーズを保存できませんでした。名前や設定を確認してください。',poseLoadFail:'ポーズを読み込めませんでした。対応するJSON形式・数値範囲を確認してください。'});
Object.assign(en,{savePose:'Save pose',loadPose:'Load pose',poseFileHint:'JSON only. Skin, body type and appearance are not included.',poseNamePrompt:'Pose name (optional, up to 80 characters). Leave blank to save without a name.',poseSaved:'Pose saved.',poseLoaded:'Pose loaded.',poseSaveFail:'Could not save the pose. Check its name and settings.',poseLoadFail:'Could not load the pose. Check the JSON format and value ranges.'});
let lang=(navigator.language||'en').startsWith('ja')?'ja':'en';try{const saved=localStorage.getItem('stc-language');if(saved==='ja'||saved==='en')lang=saved}catch{}
const t=k=>(lang==='ja'?ja:en)[k]||k;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
let offsets=zeroOffsets();
let joints=defaultJoints();
let pose=base(), selected='head', skin=null, slim=false, loading=false, ticket=0;
const camera={yaw:25,camPitch:10,size:65,x:50,y:82.5};
let cfg={...camera,...SHADOW_DEFAULTS,bodyType:'chibi',arm:'classic',overlay:true,layer3d:true,thick:3,shade:'shaded',outerWidth:0,innerWidth:0,outerColor:'#ffffff',innerColor:'#808080',joints:false,elbowR:0,elbowL:0,kneeR:0,kneeL:0};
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
function renderOutline(){
  const host=$('outlineControls');host.replaceChildren();
  for(const [kind,label] of [['outer','outerLine'],['inner','innerLine']]){
    const section=document.createElement('div');section.className='outline-section';
    const title=document.createElement('div');title.className='control-title';title.textContent=t(label);section.append(title);
    const colors=document.createElement('div');colors.className='outline-colors';colors.setAttribute('role','group');colors.setAttribute('aria-label',t(label));
    const key=kind+'Color';
    for(const [name,color] of [['white','#ffffff'],['black','#000000'],['gray','#808080']]){
      const b=btn('',()=>{cfg[key]=color;for(const el of colors.children){el.setAttribute('aria-pressed',String(el.dataset.color===color));el.classList.toggle('active',el.dataset.color===color);}update()});
      b.dataset.color=color;b.setAttribute('aria-pressed',String(cfg[key]===color));b.classList.toggle('active',cfg[key]===color);
      const dot=document.createElement('span');dot.className='outline-dot';dot.style.backgroundColor=color;dot.setAttribute('aria-hidden','true');b.append(dot,document.createTextNode(t(name)));colors.append(b);
    }
    section.append(colors);range(section,t('lineWidth'),0,10,cfg[kind+'Width'],1,v=>{cfg[kind+'Width']=v;update()});host.append(section);
  }
}
function renderShadows(){
  const host=$('shadowControls');host.replaceChildren();
  for(const [key,sliders] of [['dropShadow',[['dropOpacity',0,100],['dropDistance',0,20],['dropBlur',0,20]]],['groundShadow',[['groundOpacity',0,100]]]]){
    const section=document.createElement('div');section.className='shadow-section';
    const label=document.createElement('label');label.className='line';
    const text=document.createElement('span');text.textContent=t(key);
    const check=document.createElement('input');check.type='checkbox';check.id=key;check.checked=cfg[key];
    check.addEventListener('change',()=>{cfg[key]=check.checked;renderShadows();update()});
    label.append(text,check);if(key==='groundShadow')section.append(label);
    let syncPreset=()=>{};
    if(key==='dropShadow'){
      const header=document.createElement('div');header.className='shadow-preset-heading';
      const title=document.createElement('span');title.className='control-title';title.textContent=t('dropShadow');
      const custom=document.createElement('small');custom.textContent=t('shadowCustom');custom.setAttribute('aria-live','polite');
      header.append(title,custom);section.append(header);
      const row=document.createElement('div');row.className='shadow-presets';row.setAttribute('role','group');row.setAttribute('aria-label',t('shadowPreset'));
      for(const [id,name] of [['none','shadowNone'],['soft','shadowSoft']]){
        const b=btn(t(name),()=>{Object.assign(cfg,SHADOW_PRESETS[id]);renderShadows();update()});
        b.dataset.shadowPreset=id;row.append(b);
      }
      section.append(row);
      syncPreset=()=>{const active=activeShadowPreset(cfg);custom.hidden=active!=='custom';for(const b of row.children){const on=b.dataset.shadowPreset===active;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));}};
      syncPreset();
      if(cfg.dropShadow){
        const direction=document.createElement('div');direction.className='shadow-direction';
        const name=document.createElement('span');name.className='control-title';name.textContent=t('shadowDirection');direction.append(name);
        const group=document.createElement('div');group.className='choice-buttons direction-buttons';group.id='dropDirectionChoices';group.setAttribute('role','group');group.setAttribute('aria-label',t('shadowDirection'));
        const sync=()=>{for(const b of group.children){const on=b.dataset.direction===cfg.dropDirection;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));}};
        for(const id of ['upLeft','upRight','downLeft','downRight']){const b=btn(t(id),()=>{cfg.dropDirection=id;sync();update()});b.dataset.direction=id;group.append(b);}
        sync();direction.append(group);section.append(direction);
      }
    }
    if(cfg[key])for(const [name,min,max] of sliders)range(section,t(name),min,max,cfg[name],1,v=>{cfg[name]=v;syncPreset();update()});
    host.append(section);
  }
}
$('resetShadow').addEventListener('click',()=>{Object.assign(cfg,SHADOW_DEFAULTS);renderShadows();update()});
$('resetOutline').addEventListener('click',()=>{Object.assign(cfg,{outerWidth:0,innerWidth:0,outerColor:'#ffffff',innerColor:'#808080'});renderOutline();update()});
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
async function load(src){const id=++ticket;loading=true;syncExportButtons();try{const normalized=await normalizeSkin(src);if(id!==ticket)return;skin=normalized.dataUrl;slim=normalized.slim;cfg.arm=$('arm').value==='auto'?(slim?'slim':'classic'):$('arm').value;await update();if(id===ticket)status('ready');}catch(e){if(id===ticket)status('invalid');}finally{if(id===ticket){loading=false;syncExportButtons();}}}
async function file(f){if(!f)return;try{const sig=new Uint8Array(await f.slice(0,8).arrayBuffer());if(f.size>5*1024*1024||sig.length!==8||![137,80,78,71,13,10,26,10].every((v,i)=>sig[i]===v)){status('invalid');return}const url=URL.createObjectURL(f);try{await load(url)}finally{URL.revokeObjectURL(url)}}catch{status('invalid')}}
$('skinFile').addEventListener('change',e=>{file(e.target.files[0]);e.target.value=''});const drop=$('drop');for(const ev of ['dragenter','dragover'])drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('over')});drop.addEventListener('dragleave',()=>drop.classList.remove('over'));drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('over');file(e.dataTransfer.files[0])});
$('demo').addEventListener('click',()=>load('./assets/demo-skin.png'));$('arm').addEventListener('change',()=>{cfg.arm=$('arm').value==='auto'?(slim?'slim':'classic'):$('arm').value;update()});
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
function syncExportButtons(){const disabled=loading||exporting||!skin||rig.failed;for(const id of ['download','copyImage'])$(id).disabled=disabled;}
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
mountChoices();translate();bg();syncExportButtons();if(!rig.failed)load('./assets/demo-skin.png');
