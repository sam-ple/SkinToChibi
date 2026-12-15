import { OUTLINE_LIMITS } from './outline.js';
// Persist only explicitly selected editing values, never source images, IDs or filenames.
import { base,zeroOffsets,defaultJoints,parts,presets } from './presets.js';
import { parsePose,serializePose } from './pose-file.js';
import { VIEW_PRESETS } from './pose-tools.js';
import { freshCuts } from './showcase-layout.js';
export const SETTINGS_KEYS={editor:'stc-editor-settings-v1',showcase:'stc-showcase-settings-v1'};
const ranges={yaw:[-180,180],camPitch:[-90,90],size:[15,140],x:[0,100],y:[0,170],thick:[0,6],outerWidth:[0,OUTLINE_LIMITS.outer],innerWidth:[0,OUTLINE_LIMITS.inner],dropOpacity:[0,100],dropDistance:[0,20],dropBlur:[0,20],groundOpacity:[0,100]};
const enums={arm:['classic','slim'],shade:['flat','shaded'],bodyType:['chibi','normal'],outerColor:['#ffffff','#000000','#808080'],innerColor:['#ffffff','#000000','#808080'],dropDirection:['upLeft','upRight','downLeft','downRight'],resolution:[512,1024,2048],count:[2,3,4],background:['transparent','solid','circle'],previewShape:['square','circle'],selected:parts};
function cleanValue(key,value,fallback){
 if(enums[key])return enums[key].includes(value)?value:fallback;
 if(ranges[key]){const [lo,hi]=ranges[key];return typeof value==='number'&&Number.isFinite(value)&&value>=lo&&value<=hi?value:fallback;}
 if(key==='bgColor')return typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value)?value.toLowerCase():fallback;
 if(typeof fallback==='boolean')return typeof value==='boolean'?value:fallback;
 return fallback;
}
function fields(raw,defaults){return Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,cleanValue(k,raw?.[k],v)]));}
export function sanitizeSettings(page,raw,defaults){
 const data=raw&&typeof raw==='object'&&raw.version===1?raw:{};
 const result={version:1,cfg:fields(data.cfg,defaults.cfg),expanded:data.expanded===true};
 if(page==='editor'){
  result.ui=fields(data.ui,defaults.ui);
  let p={pose:base(),offsets:zeroOffsets(),joints:defaultJoints()};
  try{const validated=parsePose(serializePose(data.editPose));p={pose:validated.pose,offsets:validated.offsets,joints:validated.joints};}catch{}
  result.editPose=p;
 }else{
  const {cuts,...rest}=defaults.state;
  result.state=fields(data.state,rest);
  result.state.cuts=freshCuts().map((c,i)=>{
   const v=data.state?.cuts?.[i];return {view:VIEW_PRESETS.some(p=>p.id===v?.view)?v.view:c.view,pose:presets.some(p=>p.id===v?.pose)?v.pose:c.pose};
  });
 }
 return result;
}
export function createSettingsStore(page,defaults,storage){
 const key=SETTINGS_KEYS[page];let last=null;
 const backend=()=>storage??globalThis.localStorage;
 function read(){try{const raw=backend().getItem(key);return sanitizeSettings(page,JSON.parse(raw),defaults);}catch{return sanitizeSettings(page,null,defaults);}}
 function save(snapshot){try{const json=JSON.stringify(sanitizeSettings(page,{version:1,...snapshot},defaults));if(json!==last){backend().setItem(key,json);last=json;}return true;}catch{return false;}}
 function clear(){last=null;try{backend().removeItem(key);return true;}catch{return false;}}
 return {read,save,clear};
}
