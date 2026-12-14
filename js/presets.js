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
  ]},
  {ja:"かわいい・日常",en:"Cute & casual",poses:[
    {"id":"headTilt","ja":"首をかしげる","en":"Head tilt","pose":{"head":[0,8,-22],"armR":[0,0,-12],"armL":[0,0,12]}},
    {"id":"pigeonToes","ja":"内股","en":"Pigeon toes","pose":{"head":[-4,0,9],"legR":[0,18,5],"legL":[0,-18,-5],"armR":[8,0,-5],"armL":[8,0,5]}},
    {"id":"cheeks","ja":"ほっぺに手","en":"Hands on cheeks","pose":{"head":[0,0,-7],"armR":[60,25,-15],"armL":[60,-25,15]},"joints":{"elbowR":78,"elbowL":78}},
    {"id":"peek","ja":"ひょっこり","en":"Peekaboo","pose":{"head":[0,18,-20],"body":[0,8,-12],"armR":[35,0,-28],"armL":[12,0,18]},"joints":{"elbowR":65}},
    {"id":"handsBehind","ja":"後ろで手を組む","en":"Hands behind back","pose":{"head":[-4,10,8],"armR":[-28,-20,10],"armL":[-28,20,-10],"legR":[0,10,0],"legL":[0,-10,0]},"joints":{"elbowR":18,"elbowL":18}},
    {"id":"cuteStep","ja":"かわいいステップ","en":"Cute step","pose":{"head":[0,-10,12],"body":[0,-12,5],"armR":[22,0,-34],"armL":[-12,0,22],"legR":[20,0,-10],"legL":[-15,0,6]},"joints":{"elbowR":40,"elbowL":25,"kneeR":20,"kneeL":48}},
    {"id":"littleHeart","ja":"ハート風","en":"Heart pose","pose":{"head":[0,0,8],"armR":[110,25,-35],"armL":[110,-25,35]},"joints":{"elbowR":65,"elbowL":65}},
    {"id":"sideHug","ja":"ぎゅっと抱える","en":"Hug pose","pose":{"head":[-6,5,-8],"armR":[72,30,0],"armL":[72,-30,0]},"joints":{"elbowR":60,"elbowL":60}}
  ]},
  {ja:"感情・リアクション",en:"Emotions & reactions",poses:[
    {"id":"surprised","ja":"びっくり","en":"Surprised","pose":{"head":[12,0,0],"body":[10,0,0],"armR":[95,0,-42],"armL":[95,0,42],"legR":[0,0,-12],"legL":[0,0,12]},"joints":{"elbowR":35,"elbowL":35,"kneeR":15,"kneeL":15}},
    {"id":"sad","ja":"しょんぼり","en":"Sad","pose":{"head":[-25,0,-6],"body":[-10,0,0],"armR":[8,0,-4],"armL":[8,0,4]},"joints":{"elbowR":12,"elbowL":12}},
    {"id":"angry","ja":"ぷんぷん","en":"Angry","pose":{"head":[-7,0,0],"body":[-8,0,0],"armR":[20,0,-33],"armL":[20,0,33],"legR":[0,0,-15],"legL":[0,0,15]},"joints":{"elbowR":75,"elbowL":75}},
    {"id":"panic","ja":"あわあわ","en":"Panic","pose":{"head":[5,12,-15],"body":[5,0,6],"armR":[125,0,-42],"armL":[75,0,65],"legR":[20,0,-10],"legL":[-20,0,12]},"joints":{"elbowR":25,"elbowL":75,"kneeR":30,"kneeL":55}},
    {"id":"laugh","ja":"大笑い","en":"Laugh","pose":{"head":[20,0,10],"body":[12,0,0],"armR":[52,25,6],"armL":[45,-25,-6]},"joints":{"elbowR":65,"elbowL":72}},
    {"id":"facepalm","ja":"やれやれ","en":"Facepalm","pose":{"head":[-15,0,-9],"armR":[65,15,-10],"armL":[0,0,10]},"joints":{"elbowR":100}},
    {"id":"cry","ja":"泣くポーズ","en":"Crying pose","pose":{"head":[-18,0,0],"body":[-8,0,0],"armR":[75,18,-10],"armL":[75,-18,10]},"joints":{"elbowR":95,"elbowL":95}},
    {"id":"tired","ja":"ぐったり","en":"Exhausted","pose":{"head":[-22,12,16],"body":[-20,0,-5],"armR":[-15,0,-5],"armL":[-10,0,6],"legR":[12,0,-6],"legL":[20,0,6]},"joints":{"kneeR":25,"kneeL":35}}
  ]},
  {ja:"挨拶・ジェスチャー",en:"Gestures",poses:[
    {"id":"leftWave","ja":"左手で挨拶","en":"Left-hand wave","pose":{"head":[0,10,7],"armL":[105,0,28]},"joints":{"elbowL":45}},
    {"id":"bigWave","ja":"大きく手を振る","en":"Big wave","pose":{"head":[5,-10,-12],"body":[0,0,-7],"armR":[135,0,-35],"armL":[18,0,22]},"joints":{"elbowR":35}},
    {"id":"pointForward","ja":"前を指す風","en":"Point forward pose","pose":{"head":[0,-10,-4],"armR":[90,0,-4],"armL":[-12,0,12]},"joints":{"elbowR":5,"elbowL":30}},
    {"id":"pointUp","ja":"上を指す風","en":"Point up pose","pose":{"head":[18,-12,-7],"armR":[165,0,-15],"armL":[22,0,20]},"joints":{"elbowR":8,"elbowL":65}},
    {"id":"welcome","ja":"いらっしゃい","en":"Welcome","pose":{"head":[0,0,8],"armR":[22,0,-68],"armL":[22,0,68]},"joints":{"elbowR":28,"elbowL":28}},
    {"id":"please","ja":"お願い","en":"Please","pose":{"head":[-8,0,10],"armR":[48,25,0],"armL":[48,-25,0]},"joints":{"elbowR":85,"elbowL":85}},
    {"id":"clap","ja":"拍手風","en":"Clap pose","pose":{"head":[0,0,0],"armR":[68,30,0],"armL":[68,-30,0]},"joints":{"elbowR":35,"elbowL":35}},
    {"id":"taDa","ja":"じゃーん","en":"Ta-da","pose":{"head":[5,8,-8],"body":[0,0,5],"armR":[45,0,-75],"armL":[0,0,60],"legR":[0,0,-12],"legL":[0,0,10]},"joints":{"elbowR":12,"elbowL":50}}
  ]},
  {ja:"アクション・スポーツ",en:"Sports & action",poses:[
    {"id":"walk","ja":"歩く","en":"Walk","pose":{"head":[0,8,0],"armR":[-24,0,-8],"armL":[26,0,8],"legR":[30,0,0],"legL":[-25,0,0]},"joints":{"elbowR":15,"elbowL":25,"kneeR":8,"kneeL":30}},
    {"id":"skip","ja":"スキップ","en":"Skip","pose":{"head":[5,8,10],"body":[0,0,-8],"armR":[45,0,-25],"armL":[-25,0,25],"legR":[45,0,-10],"legL":[-20,0,10]},"joints":{"elbowR":55,"elbowL":30,"kneeR":45,"kneeL":95}},
    {"id":"uppercut","ja":"アッパー","en":"Uppercut","pose":{"head":[10,-20,0],"body":[6,-25,-5],"armR":[105,-15,-16],"armL":[32,-20,12],"legR":[25,0,-15],"legL":[-10,0,15]},"joints":{"elbowR":45,"elbowL":85,"kneeR":25,"kneeL":20}},
    {"id":"guard","ja":"ガード","en":"Guard","pose":{"head":[-8,0,0],"body":[-8,12,0],"armR":[58,10,-16],"armL":[52,-10,16],"legR":[20,0,-12],"legL":[-12,0,12]},"joints":{"elbowR":95,"elbowL":100,"kneeR":25,"kneeL":35}},
    {"id":"punch","ja":"パンチ","en":"Punch","pose":{"head":[0,-15,0],"body":[-10,-25,0],"armR":[92,8,-6],"armL":[42,-10,20],"legR":[25,0,-12],"legL":[-20,0,12]},"joints":{"elbowR":6,"elbowL":95,"kneeR":20,"kneeL":30}},
    {"id":"sideKick","ja":"横蹴り","en":"Side kick","pose":{"head":[0,15,12],"body":[0,0,15],"armR":[30,0,-50],"armL":[25,0,65],"legR":[12,0,-85],"legL":[0,0,6]},"joints":{"elbowR":40,"elbowL":45,"kneeR":12,"kneeL":12}},
    {"id":"jumpTuck","ja":"抱え込みジャンプ","en":"Tuck jump","pose":{"head":[-5,0,0],"body":[-10,0,0],"armR":[75,12,-12],"armL":[75,-12,12],"legR":[80,0,-8],"legL":[80,0,8]},"joints":{"elbowR":20,"elbowL":20,"kneeR":110,"kneeL":110}},
    {"id":"skate","ja":"スケート風","en":"Skating pose","pose":{"head":[0,15,-6],"body":[-10,20,-8],"armR":[20,0,-65],"armL":[-20,0,65],"legR":[20,0,-12],"legL":[-40,0,20]},"joints":{"elbowR":15,"elbowL":15,"kneeR":30,"kneeL":45}}
  ]},
  {ja:"決めポーズ・コミカル",en:"Stylish & playful",poses:[
    {"id":"armsFolded","ja":"腕組み風","en":"Folded arms pose","pose":{"head":[0,-8,5],"armR":[35,30,15],"armL":[35,-30,-15]},"joints":{"elbowR":90,"elbowL":100}},
    {"id":"handsHips","ja":"腰に手","en":"Hands on hips","pose":{"head":[0,10,-5],"armR":[0,0,-42],"armL":[0,0,42],"legR":[0,0,-12],"legL":[0,0,12]},"joints":{"elbowR":45,"elbowL":45}},
    {"id":"hero","ja":"ヒーロー","en":"Hero","pose":{"head":[8,-12,0],"body":[5,-10,0],"armR":[150,0,-20],"armL":[-12,0,35],"legR":[0,0,-15],"legL":[15,0,10]},"joints":{"elbowR":10,"elbowL":55,"kneeR":5,"kneeL":15}},
    {"id":"lean","ja":"気取ったポーズ","en":"Cool lean","pose":{"head":[0,-12,-10],"body":[0,-10,10],"armR":[-10,0,-15],"armL":[25,-10,30],"legR":[5,0,-5],"legL":[-10,0,13]},"joints":{"elbowL":65,"kneeL":25}},
    {"id":"airplane","ja":"飛行機風","en":"Airplane pose","pose":{"head":[15,0,0],"body":[-30,0,0],"armR":[0,0,-85],"armL":[0,0,85],"legR":[-20,0,-8],"legL":[-25,0,8]},"joints":{"kneeR":15,"kneeL":20}},
    {"id":"stumble","ja":"つまずく","en":"Stumble","pose":{"head":[15,-10,10],"body":[-25,0,10],"armR":[105,0,-35],"armL":[85,0,40],"legR":[40,0,-12],"legL":[-40,0,10]},"joints":{"elbowR":30,"elbowL":25,"kneeR":10,"kneeL":80}},
    {"id":"sittingRelaxed","ja":"ゆったり座る","en":"Relaxed sit","pose":{"head":[-6,10,10],"body":[8,0,0],"armR":[18,0,-23],"armL":[38,0,20],"legR":[90,0,-15],"legL":[65,0,15]},"joints":{"elbowR":22,"elbowL":65,"kneeR":20,"kneeL":55}},
    {"id":"floorBow","ja":"土下座風","en":"Deep bow pose","pose":{"head":[-35,0,0],"body":[-60,0,0],"armR":[65,0,-10],"armL":[65,0,10],"legR":[65,0,-8],"legL":[65,0,8]},"joints":{"elbowR":25,"elbowL":25,"kneeR":120,"kneeL":120}}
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
