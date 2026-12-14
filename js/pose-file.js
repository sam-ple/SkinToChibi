import { parts } from './presets.js';

export const POSE_FORMAT = 'SkinToChibi-pose';
export const POSE_VERSION = 1;
export const MAX_POSE_BYTES = 16 * 1024;
const jointKeys = ['elbowR', 'elbowL', 'kneeR', 'kneeL'];

function exactKeys(value, keys) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === keys.length
    && keys.every(key => Object.hasOwn(value, key));
}
function fail() { throw new Error('Invalid SkinToChibi pose'); }
function number(value, min, max) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) fail();
  return value === 0 ? 0 : value;
}
function vectors(value, min, max) {
  if (!exactKeys(value, parts)) fail();
  return Object.fromEntries(parts.map(part => {
    const vector = value[part];
    if (!Array.isArray(vector) || vector.length !== 3) fail();
    return [part, Array.from(vector, v => number(v, min, max))];
  }));
}
function validate(value) {
  if (!exactKeys(value, ['format', 'version', 'name', 'pose', 'offsets', 'joints'])
      || value.format !== POSE_FORMAT || value.version !== POSE_VERSION) fail();
  if (typeof value.name !== 'string' || value.name.length > 80 || /[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(value.name)) fail();
  if (!exactKeys(value.joints, ['enabled', ...jointKeys]) || typeof value.joints.enabled !== 'boolean') fail();
  return {
    format: POSE_FORMAT, version: POSE_VERSION, name: value.name.trim(),
    pose: vectors(value.pose, -180, 180), offsets: vectors(value.offsets, -12, 12),
    joints: {enabled: value.joints.enabled, ...Object.fromEntries(jointKeys.map(key => [key, number(value.joints[key], 0, 135)]))}
  };
}

// Only the editable pose is included; no skin, camera, appearance or identity data.
export function serializePose({pose, offsets, joints}, name = '') {
  return JSON.stringify(validate({format: POSE_FORMAT, version: POSE_VERSION, name, pose, offsets, joints}), null, 2) + '\n';
}
export function parsePose(text) {
  if (typeof text !== 'string' || new TextEncoder().encode(text).length > MAX_POSE_BYTES) fail();
  return validate(JSON.parse(text.replace(/^\uFEFF/, '')));
}

// Use the user's local save time, only in the filename (not in the JSON).
export function poseFilename(date = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  const day = String(date.getFullYear()).padStart(4, '0') + pad(date.getMonth() + 1) + pad(date.getDate());
  const time = pad(date.getHours()) + pad(date.getMinutes()) + pad(date.getSeconds());
  return `SkinToChibi-pose-${day}-${time}.json`;
}
