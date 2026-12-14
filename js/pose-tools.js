import { parts } from './presets.js';

// The renderer rotates the model around Y, then X. Positive yaw exposes
// the character's right (-X) side; positive camera pitch exposes its top.
export const VIEW_PRESETS = Object.freeze([
  {id:'viewFront',yaw:0,camPitch:0},
  {id:'viewDiagonal',yaw:25,camPitch:10},
  {id:'viewBack',yaw:180,camPitch:0},
  {id:'viewRight',yaw:90,camPitch:0},
  {id:'viewLeft',yaw:-90,camPitch:0},
  {id:'viewTop',yaw:0,camPitch:90}
].map(Object.freeze));

const wrapYaw = yaw => ((yaw + 180) % 360 + 360) % 360 - 180;
export function activeView(cfg){
  return VIEW_PRESETS.find(v=>wrapYaw(v.yaw)===wrapYaw(cfg.yaw)&&v.camPitch===cfg.camPitch)?.id ?? null;
}

const opposite={armR:'armL',armL:'armR',legR:'legL',legL:'legR'};
export const oppositePart = name => opposite[name] ?? name;
const neg = x => x===0 ? 0 : -x;

// Reflect across the model's sagittal plane (X=0), not across the screen.
// M4.ry(y)*M4.rx(-x)*M4.rz(z) maps to ry(-y)*rx(-x)*rz(-z).
// Bending about local X is unchanged; swap the angle between left/right.
export function mirrorPose(pose,offsets,joints){
  const mirroredPose={},mirroredOffsets={};
  for(const name of parts){
    const source=oppositePart(name);
    const [x,y,z]=pose[source];
    mirroredPose[name]=[x,neg(y),neg(z)];
    const [dx,dy,dz]=offsets[source];
    mirroredOffsets[name]=[neg(dx),dy,dz];
  }
  return {pose:mirroredPose,offsets:mirroredOffsets,joints:{...joints,elbowR:joints.elbowL,elbowL:joints.elbowR,kneeR:joints.kneeL,kneeL:joints.kneeR}};
}
