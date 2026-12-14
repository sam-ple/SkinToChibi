// SkinToChibi original static pose presets. Angles in degrees; translations in model units.
// No official Minecraft emote data is used.
export const parts=['head','body','armR','armL','legR','legL'];
export const base=()=>({head:[0,0,0],body:[0,0,0],armR:[0,0,-8],armL:[0,0,8],legR:[0,0,0],legL:[0,0,0]});
export const zeroOffsets=()=>Object.fromEntries(parts.map(p=>[p,[0,0,0]]));
export const defaultJoints=()=>({enabled:false,elbowR:0,elbowL:0,kneeR:0,kneeL:0});
export const presetGroups=[
  {ja:'基本',en:'Basic',poses:[
    {id:'stand',ja:'基本',en:'Stand'},
    {id:'wave',ja:'手を振る',en:'Wave',pose:{armR:[130,0,-20],head:[0,-10,-8]}},
    {id:'jump',ja:'ジャンプ',en:'Jump',pose:{armR:[120,0,-20],armL:[120,0,20],legR:[30,0,-15],legL:[-25,0,15]}},
    {id:'run',ja:'走る',en:'Run',pose:{body:[-12,0,0],armR:[45,0,-8],armL:[-45,0,8],legR:[-45,0,0],legL:[45,0,0]}},
    {id:'sit',ja:'座る',en:'Sit',pose:{legR:[90,0,-5],legL:[90,0,5],armR:[20,0,-8],armL:[20,0,8]}},
    {id:'cheer',ja:'バンザイ',en:'Cheer',pose:{armR:[165,0,-12],armL:[165,0,12]}}
  ]},
  {ja:'挨拶・表情',en:'Greetings & expressions',poses:[
    {id:'salute',ja:'敬礼',en:'Salute',pose:{armR:[75,-35,-28],head:[0,-8,-5]},joints:{elbowR:72}},
    {id:'fistPump',ja:'ガッツポーズ',en:'Fist pump',pose:{armR:[85,0,-25],armL:[-10,0,15],head:[-5,8,-8],legR:[0,0,-9],legL:[0,0,9]},joints:{elbowR:80,elbowL:20}},
    {id:'thinking',ja:'考える',en:'Thinking',pose:{head:[-12,-15,10],armR:[55,35,15],armL:[25,-15,22]},joints:{elbowR:105,elbowL:65}},
    {id:'shy',ja:'照れる',en:'Shy',pose:{head:[-10,12,13],armR:[62,25,12],armL:[62,-25,-12],legR:[0,12,2],legL:[0,-12,-2]},joints:{elbowR:85,elbowL:85}},
    {id:'shrug',ja:'肩をすくめる',en:'Shrug',pose:{head:[0,0,-12],armR:[18,-20,-52],armL:[18,20,52]},joints:{elbowR:85,elbowL:85}},
    {id:'reach',ja:'両手を伸ばす',en:'Reach out',pose:{armR:[72,8,-10],armL:[72,-8,10],head:[-6,0,0]},joints:{elbowR:24,elbowL:24}},
    {id:'bow',ja:'おじぎ',en:'Bow',pose:{body:[-35,0,0],head:[-14,0,0],armR:[12,10,5],armL:[12,-10,-5]},joints:{elbowR:25,elbowL:25,kneeR:12,kneeL:12}}
  ]},
  {ja:'アクション',en:'Action',poses:[
    {id:'sprint',ja:'ダッシュ',en:'Sprint',pose:{body:[-18,0,0],head:[15,0,0],armR:[-30,0,-12],armL:[48,0,12],legR:[55,0,-8],legL:[-25,0,8]},joints:{elbowR:100,elbowL:85,kneeR:45,kneeL:90}},
    {id:'crouch',ja:'しゃがむ',en:'Crouch',pose:{body:[-18,0,0],head:[12,0,0],armR:[40,0,-15],armL:[40,0,15],legR:[55,0,-7],legL:[55,0,7]},joints:{elbowR:40,elbowL:40,kneeR:105,kneeL:105}},
    {id:'kneel',ja:'膝立ち',en:'Kneel',pose:{head:[-5,10,0],armR:[18,0,-10],armL:[32,0,10],legR:[0,0,-5],legL:[85,0,8]},joints:{elbowR:30,elbowL:55,kneeR:90,kneeL:90}},
    {id:'kick',ja:'キック',en:'Kick',pose:{body:[10,0,-5],head:[-8,0,5],armR:[38,0,-50],armL:[-30,0,40],legR:[95,0,-8],legL:[-10,0,8]},joints:{elbowR:60,elbowL:70,kneeR:10,kneeL:18}},
    {id:'balance',ja:'片脚立ち',en:'One-leg pose',pose:{head:[0,8,-8],body:[0,0,-8],armR:[15,0,-40],armL:[20,0,35],legR:[32,0,-18],legL:[0,0,8]},joints:{elbowR:30,elbowL:45,kneeR:85}},
    {id:'landing',ja:'ジャンプ着地',en:'Landing',pose:{body:[-28,0,0],head:[18,0,0],armR:[45,0,-32],armL:[45,0,32],legR:[65,0,-14],legL:[55,0,14]},joints:{elbowR:55,elbowL:55,kneeR:115,kneeL:100}},
    {id:'dab',ja:'ダブ',en:'Dab',pose:{head:[-12,22,18],armR:[90,25,25],armL:[0,0,125],body:[0,-10,7],legR:[0,0,-14],legL:[0,0,14]},joints:{elbowR:90}}
  ]}
];
export const presets=presetGroups.flatMap(group=>group.poses);
export function makePreset(id){
  const spec=presets.find(p=>p.id===id);
  if(!spec)throw new Error('Unknown pose: '+id);
  const joints={...defaultJoints(),...spec.joints};
  joints.enabled=Object.keys(spec.joints||{}).some(k=>joints[k]>0);
  return {pose:{...base(),...structuredClone(spec.pose||{})},offsets:{...zeroOffsets(),...structuredClone(spec.offsets||{})},joints};
}
