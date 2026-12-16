/* Adapted from BlockTuber. Original copyright (c) 2026 shin_rikeigakari.
MIT License

Copyright (c) 2026 shin_rikeigakari
Copyright (c) 2026 Crocado (SkinToChibi additions and modifications, to the extent of rights held)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
"use strict";
import {applyOutlines,decodePartIds} from "./outline.js";
import {footShadowGeometry,shadowEnabled,paintShadows} from "./shadow.js";
function loadImage(src) {
  return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
}

// 1つの箱（w,h,d / uv）の各面の位置
function boxFaces(u, v, w, h, d) {
  return {
    top:    [u + d, v, w, d],
    bottom: [u + d + w, v, w, d],
    right:  [u, v + d, d, h],
    front:  [u + d, v + d, w, h],
    left:   [u + d + w, v + d, d, h],
    back:   [u + 2 * d + w, v + d, w, h],
  };
}

// 旧形式：右手足を左右反転して左手足を作る
function mirrorLimb(ctx, srcU, srcV, dstU, dstV, R = 1) {
  const s = boxFaces(srcU, srcV, 4, 12, 4), t = boxFaces(dstU, dstV, 4, 12, 4);
  const map = { top: "top", bottom: "bottom", front: "front", back: "back", right: "left", left: "right" };
  for (const [sf, tf] of Object.entries(map)) {
    const [su, sv, sw, sh] = s[sf].map(x => x * R), [tu, tv] = t[tf].map(x => x * R);
    ctx.save();
    ctx.translate(tu + sw, tv);
    ctx.scale(-1, 1);
    ctx.drawImage(ctx.canvas, su, sv, sw, sh, 0, 0, sw, sh);
    ctx.restore();
  }
}

async function normalizeSkin(src) {
  const im = await loadImage(src);
  const W = im.width, R = W / 64;
  if ((W !== 64 && W !== 128) || (im.height !== W && im.height !== W / 2)) {
    throw new Error("Unsupported skin dimensions: " + W + " × " + im.height);
  }
  const c = document.createElement("canvas");
  c.width = W; c.height = W;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(im, 0, 0);
  const legacy = im.height === W / 2;
  if (legacy) {
    mirrorLimb(ctx, 0, 16, 16, 48, R);   // 右足 → 左足
    mirrorLimb(ctx, 40, 16, 32, 48, R);  // 右腕 → 左腕
  }
  // スリム判定：右腕の 54〜55 列（20〜31 行）が全部透明ならスリム（128×128 なら 2 倍の位置）
  let slim = !legacy;
  if (slim) {
    const px = ctx.getImageData(54 * R, 20 * R, 2 * R, 12 * R).data;
    for (let i = 3; i < px.length; i += 4) if (px[i] !== 0) { slim = false; break; }
  }
  return { dataUrl: c.toDataURL("image/png"), slim };
}

/* =====================================================================
   3D表示（WebGL、外部ライブラリなし）
   座標はスキン画像の1ピクセル＝1単位。y が上、キャラの正面は +z（画面手前）、
   キャラの右手は -x（画面の左）。
   ===================================================================== */
const M4 = {
  id() { return [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]; },
  mul(a, b) {
    const o = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s;
    }
    return o;
  },
  chain(...ms) { return ms.reduce((a, b) => M4.mul(a, b)); },
  t(x, y, z) { const m = M4.id(); m[12] = x; m[13] = y; m[14] = z; return m; },
  rx(d) { const r = d * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]; },
  ry(d) { const r = d * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]; },
  rz(d) { const r = d * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]; },
  s(x, y, z) { return [x,0,0,0, 0,y,0,0, 0,0,z,0, 0,0,0,1]; },
  persp(fovy, aspect, n, f) {
    const t = 1 / Math.tan(fovy / 2);
    return [t / aspect,0,0,0, 0,t,0,0, 0,0,(f + n) / (n - f),-1, 0,0,2 * f * n / (n - f),0];
  },
};

// 箱の6面：角（半サイズに対する符号）、横方向・縦方向（テクスチャの u/v の向き）、法線
const FACE_DEFS = {
  front:  { c: [-1, 1, 1],  ua: [1, 0, 0],  A: 0, va: [0, -1, 0], B: 1, n: [0, 0, 1] },
  back:   { c: [1, 1, -1],  ua: [-1, 0, 0], A: 0, va: [0, -1, 0], B: 1, n: [0, 0, -1] },
  right:  { c: [-1, 1, -1], ua: [0, 0, 1],  A: 2, va: [0, -1, 0], B: 1, n: [-1, 0, 0] },
  left:   { c: [1, 1, 1],   ua: [0, 0, -1], A: 2, va: [0, -1, 0], B: 1, n: [1, 0, 0] },
  top:    { c: [-1, 1, -1], ua: [1, 0, 0],  A: 0, va: [0, 0, 1],  B: 2, n: [0, 1, 0] },
  // 下の面：スキン画像では上端が「後ろ」側（上の面と同じ向き）
  bottom: { c: [-1, -1, -1], ua: [1, 0, 0], A: 0, va: [0, 0, 1],  B: 2, n: [0, -1, 0] },
};
// 角のすき間を埋めるため、端のブロックを隣の面の方向へ伸ばす。
// u0/u1/v0/v1 = その端で接している面。接している面が他パーツに隠れる面なら伸ばさない。
const ADJ = {
  front:  { u0: "right", u1: "left" },
  back:   { u0: "left",  u1: "right" },
  top:    { u0: "right", u1: "left", v0: "back",  v1: "front" },
  bottom: { u0: "right", u1: "left", v0: "back",  v1: "front" },
};

const add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k, p[2] + v[2] * k];

function pushQuad(out, p, a, b, n, uv) {
  const v = [p, add(p, a, 1), add(add(p, a, 1), b, 1), add(p, b, 1)];
  for (const i of [0, 1, 2, 0, 2, 3]) out.push(v[i][0], v[i][1], v[i][2], uv[i][0] / 64, uv[i][1] / 64, n[0], n[1], n[2]);
}

// テクスチャ付きの箱（size は実寸、tex は [w,h,d] のピクセル数）
function pushBox(out, size, tex, u, v) {
  const half = size.map(s => s / 2), f = boxFaces(u, v, tex[0], tex[1], tex[2]), e = 0.01;
  for (const [name, F] of Object.entries(FACE_DEFS)) {
    const p = F.c.map((s, i) => s * half[i]);
    const [fu, fv, fw, fh] = f[name];
    pushQuad(out, p, F.ua.map(x => x * size[F.A]), F.va.map(x => x * size[F.B]), F.n,
      [[fu + e, fv + e], [fu + fw - e, fv + e], [fu + fw - e, fv + fh - e], [fu + e, fv + fh - e]]);
  }
}

// 軸に沿った箱の1面（dir の向き）を単色で
function pushAabbFace(out, lo, hi, dir, uv) {
  const k = dir.findIndex(x => x !== 0), s = dir[k];
  const a1 = (k + 1) % 3, a2 = (k + 2) % 3;
  const p = [0, 0, 0]; p[k] = s > 0 ? hi[k] : lo[k]; p[a1] = lo[a1]; p[a2] = lo[a2];
  const a = [0, 0, 0]; a[a1] = hi[a1] - lo[a1];
  const b = [0, 0, 0]; b[a2] = hi[a2] - lo[a2];
  pushQuad(out, p, a, b, dir, [uv, uv, uv, uv]);
}

// 2層目を「ピクセルごとのブロック」にする（ピクセルごとに厚みを付ける）
function pushVoxelLayer(out, tex, u, v, alphaAt, T, skip, R = 1) {
  const half = tex.map(s => s / 2), f = boxFaces(u, v, tex[0], tex[1], tex[2]);
  const neg = d => d.map(x => -x);
  for (const [name, F] of Object.entries(FACE_DEFS)) {
    if (skip.includes(name)) continue;   // 他のパーツに接していて見えない面は作らない
    const corner = F.c.map((s, i) => s * half[i]);
    const [fu, fv] = f[name], fw = f[name][2] * R, fh = f[name][3] * R, sp = 1 / R;   // i, j は画像のピクセル単位、sp は 1 ピクセルの大きさ
    const solid = (i, j) => i >= 0 && j >= 0 && i < fw && j < fh && alphaAt(fu * R + i, fv * R + j) >= 128;
    for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++) {
      if (!solid(i, j)) continue;
      // 端のブロックは、隣の面が見えるなら角を埋めるように伸ばす
      const edge = (key, atEdge) => {
        if (!atEdge) return 0;
        const nb = ADJ[name] && ADJ[name][key];
        return nb && !skip.includes(nb) ? T : 0;
      };
      const uLo = edge("u0", i === 0), uHi = edge("u1", i === fw - 1);
      const vLo = edge("v0", j === 0), vHi = edge("v1", j === fh - 1);
      const base = add(add(corner, F.ua, i * sp), F.va, j * sp);
      const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      for (const su of [-uLo, sp + uHi]) for (const sv of [-vLo, sp + vHi]) for (const sn of [0, T]) {
        const q = add(add(add(base, F.ua, su), F.va, sv), F.n, sn);
        for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], q[k]); hi[k] = Math.max(hi[k], q[k]); }
      }
      const uv = [fu + (i + 0.5) * sp, fv + (j + 0.5) * sp];
      const walls = [
        [F.n, true],
        [neg(F.ua), !solid(i - 1, j)], [F.ua, !solid(i + 1, j)],
        [neg(F.va), !solid(i, j - 1)], [F.va, !solid(i, j + 1)],
      ];
      for (const [dir, show] of walls) if (show) pushAabbFace(out, lo, hi, dir.map(x => x || 0), uv);
    }
  }
}

// Split the existing limb at its local midpoint (y=0), preserving UVs and normals.
// The lower half rotates around that same midpoint in model space.
function splitLimbMesh(vertices, tex, uv) {
  const halves = [[], []];
  for (let i = 0; i < vertices.length; i += 24) {
    const tri = [0,8,16].map(o => vertices.slice(i+o,i+o+8));
    for (const [k, sign] of [[0,1],[1,-1]]) {
      // Assign coplanar triangles once, avoiding duplicate depth surfaces.
      if (tri.every(v => v[1] === 0) && k === 1) continue;
      const poly = [];
      for (let j=0; j<3; j++) {
        const a=tri[j], z=tri[(j+1)%3], inside=a[1]*sign>=0, next=z[1]*sign>=0;
        if (inside) poly.push(a);
        if (inside!==next && a[1]!==0 && z[1]!==0) {
          const t=a[1]/(a[1]-z[1]);
          const v=a.map((x,n)=>x+(z[n]-x)*t); v[1]=0; poly.push(v);
        }
      }
      for(let j=1;j+1<poly.length;j++) halves[k].push(...poly[0],...poly[j],...poly[j+1]);
    }
  }
  // Close both cut surfaces. Sample the adjacent front texture row across the cap,
  // rather than accidentally reading the next skin-atlas region.
  const [w,h,d]=tex, [u,v,fw]=boxFaces(uv[0],uv[1],w,h,d).front;
  for(const [k,sign] of [[0,-1],[1,1]]) {
    const y=v+h/2+(k===0?-.25:.25), a=u+.01, z=u+fw-.01;
    pushQuad(halves[k],[-w/2,0,-d/2],[w,0,0],[0,0,d],[0,sign,0],[[a,y],[z,y],[z,y],[a,y]]);
  }
  return halves;
}

function jointAngle(c,name) {
  const key={armR:"elbowR",armL:"elbowL",legR:"kneeR",legL:"kneeL"}[name];
  return c.joints && key ? Math.max(0,Math.min(135,Number(c[key])||0)) : 0;
}
// Use the original full-limb matrix for the upper half. Undo its scale before
// rotating the lower half, so compressed limbs do not shear at the hinge.
function bentLimbMatrix(mat,name,angle,m=proportions()) {
  const arm=name.startsWith("arm"), sy=(arm?m.arm:m.leg)/12, sz=arm?.98:.97;
  return M4.chain(mat,M4.s(1,1/sy,1/sz),M4.rx(arm?-angle:angle),M4.s(1,sy,sz));
}

const VS = `
attribute vec3 aPos; attribute vec2 aUV; attribute vec3 aN;
uniform mat4 uPV; uniform mat4 uM;
varying vec2 vUV; varying vec3 vN;
void main() { vUV = aUV; vec3 sx = uM[0].xyz; vec3 sy = uM[1].xyz; vec3 sz = uM[2].xyz; vN = sx * aN.x / dot(sx,sx) + sy * aN.y / dot(sy,sy) + sz * aN.z / dot(sz,sz); gl_Position = uPV * uM * vec4(aPos, 1.0); }`;
const FS = `
precision mediump float;
uniform sampler2D uTex; uniform float uShade; uniform float uPartId;
varying vec2 vUV; varying vec3 vN;
void main() {
  vec4 c = texture2D(uTex, vUV);
  if (c.a < 0.5) discard;
  if (uPartId > 0.0) { gl_FragColor = vec4(uPartId, 0.0, 0.0, 1.0); return; }
  vec3 L = normalize(vec3(-0.35, 0.8, 0.6));
  float l = min(1.0, 0.6 + 0.45 * max(dot(normalize(vN), L), 0.0));
  gl_FragColor = vec4(c.rgb * mix(1.0, l, uShade), 1.0);
}`;

// Both body types use the same skin meshes and UV coordinates.
const BODY_TYPES = Object.freeze({
  chibi: Object.freeze({head:10,body:8,arm:8,leg:6}),
  normal: Object.freeze({head:8,body:12,arm:12,leg:12}),
});
function proportions(c = {}) {
  const m = c.bodyType === "normal" ? BODY_TYPES.normal : BODY_TYPES.chibi;
  return {...m,height:m.head+m.body+m.leg};
}
const DEFAULTS = {bodyType:"chibi",arm:"classic",overlay:true,layer3d:true,thick:0,shade:"flat",yaw:25,camPitch:10,size:67,x:50,y:83};
// Shared pose transforms for both proportions, including the original joint pivots.
function partMatrices(c, p = {}, offsets = {}) {
  const m = proportions(c);
    const aw = c.arm === "slim" ? 3 : 4;
    // Rotate around the center of the model; each limb rotates around its own joint.
    const root = M4.chain(M4.t(0,m.height/2,0), M4.rx(c.camPitch), M4.ry(c.yaw), M4.t(0,-m.height/2,0));
    const rot = name => { const [x,y,z] = p[name] || [0,0,0]; return M4.chain(M4.ry(y),M4.rx(-x),M4.rz(z)); };
    const upper = M4.chain(root,M4.t(0,m.leg,0),rot("body"));
    // Independent translations in model (or parent) axes, before joint rotation.
    const move = name => M4.t(...(offsets?.[name] || [0,0,0]));
    const g = 0.02;
    const armDepth = M4.chain(M4.t(0,0,0.005),M4.s(1,m.arm/12,0.98));
    const legDepth = M4.s(1,m.leg/12,0.97);
    const mats = {
      legR: M4.chain(root,move("legR"),M4.t(-2-g/4,m.leg-g,0),rot("legR"),M4.t(0,-m.leg/2,0),legDepth),
      legL: M4.chain(root,move("legL"),M4.t(2+g/4,m.leg-g,0),rot("legL"),M4.t(0,-m.leg/2,0),legDepth),
      body: M4.chain(upper,move("body"),M4.t(0,m.body/2,0),M4.s(.995,m.body/12,1)),
      armR: M4.chain(upper,move("armR"),M4.t(-(4+aw/2+g),m.body*10/12,0),rot("armR"),M4.t(0,-m.arm/3,0),armDepth),
      armL: M4.chain(upper,move("armL"),M4.t(4+aw/2+g,m.body*10/12,0),rot("armL"),M4.t(0,-m.arm/3,0),armDepth),
      head: M4.chain(upper,move("head"),M4.t(0,m.body+g,0),rot("head"),M4.t(0,m.head/2,.01),M4.s(1.01*m.head/8,m.head/8,m.head/8)),
    };

  return mats;
}

class SkinRig {
  constructor(host) {
    this.host = host;
    this.cfg = { ...DEFAULTS };
    this.skin = null;
    this.parts = null;
    this.p = {};
    const cv = this.renderCanvas = this.canvas = document.createElement("canvas");
    cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    host.appendChild(cv);
    this.composite = document.createElement("canvas");
    this.composite.style.cssText = cv.style.cssText;
    this.composite.style.display = "none";
    host.appendChild(this.composite);
    this.compositeCtx = this.composite.getContext("2d", {willReadFrequently:true});
    const gl = this.gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true });
    if (!gl) { this.failed = true; return; }
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); gl.deleteShader(s); return null; } return s; };
    const pr = this.prog = gl.createProgram();
    const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) { this.failed = true; return; }
    gl.attachShader(pr, vs); gl.attachShader(pr, fs);
    gl.linkProgram(pr);
    gl.deleteShader(vs); gl.deleteShader(fs);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); this.failed = true; return; }
    this.loc = {
      aPos: gl.getAttribLocation(pr, "aPos"), aUV: gl.getAttribLocation(pr, "aUV"), aN: gl.getAttribLocation(pr, "aN"),
      uPV: gl.getUniformLocation(pr, "uPV"), uM: gl.getUniformLocation(pr, "uM"),
      uTex: gl.getUniformLocation(pr, "uTex"), uShade: gl.getUniformLocation(pr, "uShade"), uPartId: gl.getUniformLocation(pr,"uPartId"),
    };
    this.tex = gl.createTexture();
    new ResizeObserver(() => this.draw()).observe(host);
  }

  get facingDeg() { return this.cfg.yaw; }

  async set(cfg, skin) {
    const old = this.cfg;
    this.cfg = { ...cfg };
    const meshChanged = old.arm !== cfg.arm || old.overlay !== cfg.overlay || old.layer3d !== cfg.layer3d || old.thick !== cfg.thick || Boolean(old.joints) !== Boolean(cfg.joints);
    if (this.failed) return;
    if (skin !== this.skin) {
      this.skin = skin;
      this.pixels = null;
      if (!skin) { this.parts = null; this.draw(); return; }
      const token = this.token = {};
      const im = await loadImage(skin);
      if (token !== this.token) return;
      const W = im.width === 128 ? 128 : 64;   // 画像の幅（128 なら高解像度）
      const c = document.createElement("canvas"); c.width = W; c.height = W;
      const ctx = c.getContext("2d"); ctx.drawImage(im, 0, 0);
      this.res = W;
      this.pixels = ctx.getImageData(0, 0, W, W).data;
      const gl = this.gl;
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.buildMeshes();
    } else if (meshChanged && this.pixels) {
      this.buildMeshes();
    }
    this.draw();
  }

  buildMeshes() {
    const gl = this.gl, c = this.cfg, aw = c.arm === "slim" ? 3 : 4;
    const px = this.pixels, W = this.res || 64, R = W / 64, alphaAt = (x, y) => px[(y * W + x) * 4 + 3];
    const T = Math.max(0, Math.min(6, c.thick ?? DEFAULTS.thick)) / 10;
    // [サイズ, 1層目uv, 2層目uv, 2層目のふくらみ, 立体化しない面（他パーツに接する面）]
    // ふくらみは隣同士で変える。足は胴体（0.27）より小さく（0.20／0.21）して、腰の横で足と胴体の側面の間に 0.03 以上のすき間を作る
    const defs = {
      legR: [[4, 12, 4], [0, 16], [0, 32], 0.20, ["left"]],
      // 2層目のふくらみは隣同士で少しずつ変え、同じ平面に重ならないようにする
      legL: [[4, 12, 4], [16, 48], [0, 48], 0.21, ["right"]],
      body: [[8, 12, 4], [16, 16], [16, 32], 0.27, ["top", "bottom"]],
      armR: [[aw, 12, 4], [40, 16], [40, 32], 0.25, []],
      armL: [[aw, 12, 4], [32, 48], [48, 48], 0.25, []],
      head: [[8, 8, 8], [0, 0], [32, 0], 0.5, ["bottom"]],
    };
    if (this.parts) for (const p of Object.values(this.parts)) gl.deleteBuffer(p.buf);
    this.parts = {};
    for (const [name, [tex, uv, ov, inf, skip]] of Object.entries(defs)) {
      const out = [];
      pushBox(out, tex, tex, uv[0], uv[1]);
      if (c.overlay) {
        if (c.layer3d && T > 0) pushVoxelLayer(out, tex, ov[0], ov[1], alphaAt, T, [], R);
        // Zero relief retains the outer texture. A tiny separation avoids depth fighting.
        else pushBox(out, tex.map(s => s + (c.layer3d ? 0.02 : inf) * 2), tex, ov[0], ov[1]);
      }
      this.parts[name] = this.makeBuf(out);
      if (c.joints && /^(arm|leg)/.test(name)) {
        const [top,bottom]=splitLimbMesh(out,tex,uv);
        this.parts[name+"Upper"]=this.makeBuf(top);
        this.parts[name+"Lower"]=this.makeBuf(bottom);
      }
    }
  }

  makeBuf(out) {
    const gl = this.gl, buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.STATIC_DRAW);
    return { buf, count: out.length / 8 };
  }

  // 頭の位置（画面座標）
  headPoint() {
    const r = this.host.getBoundingClientRect(), c = this.cfg;
    return { x: r.left + r.width * c.x / 100, y: r.top + r.height * (c.y / 100 - (1 - proportions(c).head / 2 / proportions(c).height) * c.size / 100), w: r.width, h: r.height };
  }

  pose(p, offsets = {}, redraw = true) { this.p = p; this.offsets = offsets; if(redraw)this.draw(); }

  // スキン画像の一部を差し替えて表示する（元の画像 this.pixels は変えない）。data は w×h の RGBA。
  // 追加機能（表情など）用。次に描くときから反映される。
  updatePixels(x, y, w, h, data) {
    if (this.failed || !this.pixels) return;
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, data);
  }

  draw(outputSize) {
    if (this.failed) return;
    const gl = this.gl, cv = this.renderCanvas, c = this.cfg, p = this.p;
    const dpr = window.devicePixelRatio || 1;
    const W = outputSize || Math.max(1, Math.round(this.host.clientWidth * dpr)), H = outputSize || Math.max(1, Math.round(this.host.clientHeight * dpr));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (!this.parts) { this.showComposite(false, false); return; }

    // カメラ：キャラの中心が (x%, 足元y% − 半身) に来るよう、視線は平行のまま投影をずらす
    const size = c.size / 100, fov = 18 * Math.PI / 180, f = 1 / Math.tan(fov / 2);
    const m = proportions(c);
    const D = m.height / 2 * f / size;
    const P = M4.persp(fov, W / H, Math.max(1, D - 48), D + 48);   // 奥行きの範囲を狭くして精度を上げる
    const ox = c.x / 50 - 1, oy = 1 - 2 * (c.y / 100 - size / 2);
    for (let col = 0; col < 4; col++) { P[col * 4] += ox * P[col * 4 + 3]; P[col * 4 + 1] += oy * P[col * 4 + 3]; }
    const PV = M4.mul(P, M4.t(0, -m.height / 2, -D));

    const mats = partMatrices(c,p,this.offsets);
    const ground = c.groundShadow && c.groundOpacity>0 ? footShadowGeometry(PV,["legR","legL"].map(name=>{
      const angle=jointAngle(c,name);
      return angle && this.parts[name+"Lower"] ? bentLimbMatrix(mats[name],name,angle,m) : mats[name];
    }),W,H) : null;

    const L = this.loc;
    gl.useProgram(this.prog);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.uniform1i(L.uTex, 0);
    gl.uniform1f(L.uShade, c.shade === "shaded" ? 1 : 0);
    gl.uniformMatrix4fv(L.uPV, false, PV);
    const drawPart = (part, m, id=0) => {
      gl.uniform1f(L.uPartId,id*32/255);
      gl.bindBuffer(gl.ARRAY_BUFFER, part.buf);
      gl.enableVertexAttribArray(L.aPos); gl.vertexAttribPointer(L.aPos, 3, gl.FLOAT, false, 32, 0);
      gl.enableVertexAttribArray(L.aUV);  gl.vertexAttribPointer(L.aUV, 2, gl.FLOAT, false, 32, 12);
      gl.enableVertexAttribArray(L.aN);   gl.vertexAttribPointer(L.aN, 3, gl.FLOAT, false, 32, 20);
      gl.uniformMatrix4fv(L.uM, false, m);
      gl.drawArrays(gl.TRIANGLES, 0, part.count);
    };
    const entries = [];
    // Preserve the original six-part order and IDs; split halves share their limb ID.
    Object.entries(mats).forEach(([name,mat],i)=>{
      const angle=jointAngle(c,name), id=i+1;
      if(angle && this.parts[name+"Upper"] && this.parts[name+"Lower"]) {
        entries.push([this.parts[name+"Upper"],mat,id]);
        entries.push([this.parts[name+"Lower"],bentLimbMatrix(mat,name,angle,m),id]);
      } else entries.push([this.parts[name],mat,id]);
    });
    for (const [part,mat] of entries) drawPart(part,mat);
    if (!(c.outerWidth>0 || c.innerWidth>0)) { this.showComposite(false, true, ground); return; }
    const out=this.composite, ctx=this.compositeCtx;
    if(out.width!==W||out.height!==H){out.width=W;out.height=H;}
    ctx.clearRect(0,0,W,H);
    ctx.drawImage(cv,0,0);
    const im=ctx.getImageData(0,0,W,H);
    let ids=null;
    if(c.innerWidth>0){
      // Separate ID/depth pass: no antialias mixing of body-part IDs.
      try {
        this.ensureIdTarget(W,H);
        gl.bindFramebuffer(gl.FRAMEBUFFER,this.idTarget.fbo);
        gl.viewport(0,0,W,H);
        gl.disable(gl.DITHER);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        entries.forEach(([part,mat,id])=>drawPart(part,mat,id));
        const raw=new Uint8Array(W*H*4);
        gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,raw);
        ids=decodePartIds(raw,W,H);
      } finally {
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        gl.enable(gl.DITHER);
        gl.uniform1f(L.uPartId,0);
      }
    }
    applyOutlines(im.data,W,H,ids,c);
    ctx.putImageData(im,0,0);
    this.showComposite(true, true, ground);
  }

  showComposite(on, hasModel = true, ground = null){
    const source=on?this.composite:this.renderCanvas;
    const effects=hasModel&&shadowEnabled(this.cfg);
    if(effects){
      if(!this.effectsCanvas){
        this.effectsCanvas=document.createElement("canvas");
        this.effectsCanvas.style.cssText=this.renderCanvas.style.cssText;
        this.host.appendChild(this.effectsCanvas);
        this.effectsCtx=this.effectsCanvas.getContext("2d");
      }
      const dest=this.effectsCanvas;
      if(dest.width!==source.width||dest.height!==source.height){dest.width=source.width;dest.height=source.height;}
      paintShadows(this.effectsCtx,source,this.cfg,ground);
    }
    this.renderCanvas.style.display=on||effects?"none":"block";
    this.composite.style.display=on&&!effects?"block":"none";
    if(this.effectsCanvas)this.effectsCanvas.style.display=effects?"block":"none";
    this.canvas=effects?this.effectsCanvas:source;
  }

  ensureIdTarget(w,h){
    const gl=this.gl;
    if(this.idTarget?.w===w&&this.idTarget?.h===h)return;
    if(this.idTarget){gl.deleteFramebuffer(this.idTarget.fbo);gl.deleteTexture(this.idTarget.tex);gl.deleteRenderbuffer(this.idTarget.depth);this.idTarget=null;}
    const fbo=gl.createFramebuffer(),tex=gl.createTexture(),depth=gl.createRenderbuffer();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
    const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.bindRenderbuffer(gl.RENDERBUFFER,null);
    gl.bindTexture(gl.TEXTURE_2D,this.tex);
    if(!ok){gl.deleteFramebuffer(fbo);gl.deleteTexture(tex);gl.deleteRenderbuffer(depth);throw new Error("Part ID framebuffer unavailable");}
    this.idTarget={w,h,fbo,tex,depth};
  }
}


export { SkinRig, normalizeSkin, splitLimbMesh, bentLimbMatrix, jointAngle, pushBox, pushVoxelLayer, M4, proportions, partMatrices };
