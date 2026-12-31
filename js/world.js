// 세계: 땅, 풀, 나무, 바위, 물, 하늘
import * as THREE from 'three';
import { groundMat, grain, GU } from './ground.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const CELL = 2, X0 = -200, Z0 = -200, NX = 320, NZ = 200; // 동쪽으로 넓힌 땅: 640 × 400m
let seed = 7;
export const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const rr = (a, b) => a + rnd() * (b - a);
const clamp = THREE.MathUtils.clamp, ss = THREE.MathUtils.smoothstep, mix = THREE.MathUtils.lerp;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j;
  a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
  return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b);
}
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 9, y * 2.1) * .3 + noise(x * 4.3, y * 4.3 + 5) * .15;

export const VC = { x: 0, z: 118 }, vx = c => (c - 16.5) * 2.3, vz = c => VC.z + (c - 13) * 2.25, boxes = [];
const boxes0 = [[7, 6.6, 5.6, 4.6], [24, 6.4, 5.8, 4.8], [7, 18.6, 5.4, 4.4], [24.4, 18.6, 6.8, 5], [31, 4.2, 4, 4], [31.6, 17, 4, 4], [1.8, 22.6, 4, 4], [16.8, 24.3, 4.2, 3.6], [2.6, 11.6, 3.4, 3], [5.2, 24.1, 4.6, 3]];
const inVil = (x, z, m = 0) => Math.abs(x) < 43 + m && Math.abs(z - VC.z) < 32 + m;
export const PLATEAU = { x: 75, z: -70 }, BIGTREE = { x: -72, z: -78 }, POND = { x: -58, z: 45 };
const PATH = [[0, 116], [0, 88], [0, 75], [2, 25], [10, -12], [35, -36], [60, -58]];
// 동쪽: 개울가 방앗간과 고블린 들판
let TEX = {};
export const NGATE = { x: -2, z: -139 }, SCAVE = { x: -134, z: -3 };
let CUR = null; const packs = {}; // 지금 있는 맵. null이면 들판
export const pads = []; // 올라서는 버섯 갓: { x, z, r, top, k 볼록함, b 튀는 힘 }
export const padAt = p => pads.find(o => { const d = Math.hypot(p.x - o.x, p.z - o.z); return d < o.r && Math.abs(p.y - o.top + (o.k || 0) * (d / o.r) ** 2) < .3; });
export function setMap(from, to, m) { packs[from] = [colliders.splice(0), boxes.splice(0), winds.splice(0), mounds.splice(0), pads.splice(0)]; const q = packs[to] || [[], [], [], [], []]; pads.push(...q[4]); mounds.push(...q[3]); colliders.push(...q[0]); boxes.push(...q[1]); winds.push(...q[2]); CUR = m; }
export const ceilAt = (x, z) => CUR ? CUR.ceil(x, z) : 1e6;
export const SOUTH = { x: 13, z: 147.25 }; // 벨로아 마을 남문: 밀밭으로
export const SGATE = { x: 316, z: 72 }; // 고블린 들판 남쪽: 해안으로 내려가는 길
export const MILL = { x: 188, z: -24 }, CAMP = { x: 318, z: -6 }, GCAVE = { x: 385, z: -16 };
const PATH3 = [[2, 25], [48, 20], [98, 12], [140, 3], [184, 0], [226, -3], [262, 6], [300, 0], [336, -2], [364, -11], [379, -15]], PATH8 = [[10, -12], [-2, -52], [-6, -96], [-2, -132], [-2, -160]], PATH7 = [[-25, -10], [-62, -15], [-98, -6], [-128, -3]], PATH4 = [[212, -2], [204, -14], [194, -23]], PATH5 = [[284, 3], [292, 30], [306, 44], [316, 60], [317, 76], [316, 100]], PATH6 = [[306, -1], [300, -26], [308, -44]];
export const riverX = z => 184 + Math.sin(z * .043) * 8 + Math.sin(z * .017 + 2) * 6 - Math.sin(2) * 6;
const edge = (x, z) => Math.min(Math.hypot(x, z) - 150, Math.hypot(x - 204, (z - 2) * 1.05) - 42, Math.hypot((x - 310) * .86, z) - 66); // 0보다 크면 산으로 올라간다
export const landEdge = edge, landTex = () => TEX;
export function bound(p) { if (CUR) return CUR.bound?.(p); let d = edge(p.x, p.z); if (d <= 25) return; const e = .5; for (let i = 0; i < 3 && d > 25; i++) { const gx = edge(p.x + e, p.z) - edge(p.x - e, p.z), gz = edge(p.x, p.z + e) - edge(p.x, p.z - e), l = Math.hypot(gx, gz) || 1; p.x -= gx / l * (d - 25); p.z -= gz / l * (d - 25); d = edge(p.x, p.z); } }
const PATH2 = [[2, 25], [-25, -10], [-50, -48], [-66, -70]];
const ROADS = [[[8, 134], [12, 141], [13, 148], [13, 182]], [[0, 116], [-1, 139]], [[-32, 113], [-14, 116], [14, 116], [30, 113]], [[-21, 110], [-14, 116]], [[14, 116], [17, 111]], [[-1, 131], [-22, 137]], [[-1, 131], [18, 138], [29, 138]]];
function segDist(x, z, P) {
  let d = 1e9;
  for (let i = 0; i < P.length - 1; i++) {
    const [ax, az] = P[i], [bx, bz] = P[i + 1], vx = bx - ax, vz = bz - az;
    const t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz), 0, 1);
    d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t));
  }
  return d;
}
export const pathD = (x, z) => Math.min(segDist(x, z, PATH), segDist(x, z, PATH2), segDist(x, z, PATH3), segDist(x, z, PATH7), segDist(x, z, PATH8), ...(x > 190 ? [segDist(x, z, PATH4) + .4, segDist(x, z, PATH5) + .5, segDist(x, z, PATH6) + .5] : []), ...(z > 80 ? ROADS.map(r => segDist(x, z, r) + .3) : [])) + (noise(x * .2, z * .2) - .5) * 2;

function rawHeight(x, z) {
  let h = 2.2 + fbm(x * .014 + 40, z * .014 + 11) * 13;
  h = mix(5, h, ss(Math.hypot(x, z - 30), 8, 55));
  const bt = Math.hypot(x - BIGTREE.x, z - BIGTREE.z);
  h += 15 * (1 - ss(bt, 8, 62));
  // 절벽 언덕: 한쪽만 완만한 길
  const px = x - PLATEAU.x, pz = z - PLATEAU.z, pr = Math.hypot(px, pz) + (noise(x * .09, z * .09) - .5) * 7;
  const c = Math.max(0, (px * -.77 + pz * .64) / (Math.hypot(px, pz) + .01));
  const k = 1 - ss(pr, 24, 24 + mix(9, 64, c * c * c));
  h = mix(h, 33 + noise(x * .08, z * .08) * 1.6, k);
  const pd = Math.hypot((x - POND.x) * .8, z - POND.z) + (noise(x * .07, z * .07) - .5) * 14;
  h = mix(-3.4, h, ss(pd, 6, 34));
  if (x > 120) { // 동쪽 들판은 낮고 완만하게, 야영지는 살짝 솟은 언덕 위에
    const e = ss(x, 128, 172); h = mix(h, 2.6 + fbm(x * .02 + 7, z * .02) * 5.2 + noise(x * .07, z * .07) * .7, e);
    const c = Math.hypot((x - CAMP.x) * .8, z - CAMP.z) + (noise(x * .06, z * .06) - .5) * 12; h = mix(h, 9.4 + noise(x * .1, z * .1) * .5, 1 - ss(c, 22, 46));
    const m = Math.hypot(x - MILL.x, z - MILL.z); h = mix(h, 4.1, 1 - ss(m, 9, 20));
  }
  h = mix(h, 8, 1 - ss(Math.hypot(x + 128, (z + 3) * .9), 8, 24));
  h = mix(h, 9, 1 - ss(Math.hypot((x + 2) * 1.1, z + 134), 9, 26)); if (x > 260) h = mix(h, 7.5, 1 - ss(Math.hypot((x - SGATE.x) * 1.1, z - SGATE.z - 6), 9, 26));
  const r = edge(x, z) + (noise(x * .03, z * .03) - .5) * 40;
  h += ss(r, 0, 55) * (38 + noise(x * .05, z * .05) * 34) * (z < -90 ? ss(Math.abs(x + 2) + (noise(z * .1, 3) - .5) * 4, 7, 20) : z > 130 && Math.abs(x) < 60 ? ss(Math.abs(x - 13) + (noise(z * .1, 7) - .5) * 4, 7, 19) : z > 30 && x > 250 ? ss(Math.abs(x - SGATE.x) + (noise(z * .1, 5) - .5) * 4, 7, 19) : 1);
  if (x > 120) { const d = Math.abs(x - riverX(z)) + (noise(x * .12, z * .12) - .5) * 2.4; h = mix(-2 + noise(x * .2, z * .2) * .5, mix(3.4, h, ss(d, 9, 30)), ss(d, 3.2, 9.5)); }
  const vd = Math.max(Math.abs(x) - 43, Math.abs(z - VC.z) - 32); h = mix(h, 5.2, 1 - ss(vd, 0, 20));
  return h;
}
const W1 = NX + 1, H = new Float32Array(W1 * (NZ + 1));
for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) H[j * W1 + i] = rawHeight(i * CELL + X0, j * CELL + Z0);

export function height(x, z) { if (CUR) return CUR.height(x, z);
  const u = clamp((x - X0) / CELL, 0, NX - .001), v = clamp((z - Z0) / CELL, 0, NZ - .001);
  const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * W1 + i;
  const h00 = H[k], h10 = H[k + 1], h01 = H[k + W1], h11 = H[k + W1 + 1];
  return a + b < 1 ? h00 + (h10 - h00) * a + (h01 - h00) * b : h11 + (h01 - h11) * (1 - a) + (h10 - h11) * (1 - b);
}
// 지붕·담 위도 밟을 수 있게
const loc = (b, x, z) => { const dx = x - b.x, dz = z - b.z; return [dx * b.c - dz * b.s, dx * b.s + dz * b.c]; };
const roofAt = (b, lz, lx) => b.f ? b.f(lx) : b.eave + b.rise * Math.max(0, 1 - Math.abs(lz) / (b.hd + .75));
// 큰 바위: 위에서 내려다본 높이를 재 두고 땅처럼 밟고 기어오른다
export const mounds = [];
function moundAt(o, x, z) {
  if (!o.t) { const g = o.g, P = g.attributes.position, n = o.n = Math.ceil(o.R * 2 / .25), t = o.t = new Float32Array((n + 1) ** 2).fill(-99), V = []; for (let i = 0; i < P.count; i++) V.push(new THREE.Vector3().fromBufferAttribute(P, i).applyMatrix4(o.m)); const s = o.R * 2 / n;
    for (let i = 0; i < V.length; i += 3) { const [a, b, c] = [V[i], V[i + 1], V[i + 2]], X = q => (q - o.x + o.R) / s, Z = q => (q - o.z + o.R) / s, i0 = Math.max(0, Math.ceil(X(Math.min(a.x, b.x, c.x)))), i1 = Math.min(n, Math.floor(X(Math.max(a.x, b.x, c.x)))), j0 = Math.max(0, Math.ceil(Z(Math.min(a.z, b.z, c.z)))), j1 = Math.min(n, Math.floor(Z(Math.max(a.z, b.z, c.z)))), D = (b.z - c.z) * (a.x - c.x) + (c.x - b.x) * (a.z - c.z); if (Math.abs(D) < 1e-9) continue;
      for (let j = j0; j <= j1; j++) for (let k = i0; k <= i1; k++) { const px = o.x - o.R + k * s, pz = o.z - o.R + j * s, u = ((b.z - c.z) * (px - c.x) + (c.x - b.x) * (pz - c.z)) / D, v = ((c.z - a.z) * (px - c.x) + (a.x - c.x) * (pz - c.z)) / D, w = 1 - u - v; if (u < -1e-6 || v < -1e-6 || w < -1e-6) continue; t[j * (n + 1) + k] = Math.max(t[j * (n + 1) + k], u * a.y + v * b.y + w * c.y); } }
    for (let j = 0; j <= n; j++) for (let k = 0; k <= n; k++) { const q = j * (n + 1) + k, h = height(o.x - o.R + k * s, o.z - o.R + j * s); if (t[q] < h) t[q] = h - .15; } }
  const n = o.n, u = clamp((x - o.x + o.R) / (o.R * 2) * n, 0, n - .001), v = clamp((z - o.z + o.R) / (o.R * 2) * n, 0, n - .001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * (n + 1) + i; return mix(mix(o.t[k], o.t[k + 1], a), mix(o.t[k + n + 1], o.t[k + n + 2], a), b);
}
export function surf(x, z) { let h = height(x, z); for (const o of mounds) if (Math.abs(x - o.x) < o.R && Math.abs(z - o.z) < o.R) h = Math.max(h, moundAt(o, x, z)); return h; }
export function surfSlope(x, z, out) { if (!mounds.some(o => Math.abs(x - o.x) < o.R + .4 && Math.abs(z - o.z) < o.R + .4)) return slope(x, z, out); const e = .22; out.x = (surf(x + e, z) - surf(x - e, z)) / (2 * e); out.y = (surf(x, z + e) - surf(x, z - e)) / (2 * e); return out; }
// 등반: 벽 찾기. 기둥(cyl)과 집 벽(box)
export function wallAt(p, dx, dz) {
  for (const o of colliders) { if (!o.c) continue; const x = p.x - o.x, z = p.z - o.z, d = Math.hypot(x, z), r = o.rad ? o.rad(p.y) : o.r; if (d < r + .62 && p.y < o.top - .3 && -(x * dx + z * dz) / (d || 1) > .5) return { k: 'cyl', o }; }
  for (const b of boxes) { if (b.low || b.nc) continue; const [lx, lz] = loc(b, p.x, p.z), ex = Math.abs(lx) - b.hw, ez = Math.abs(lz) - b.hd; if (ex > .62 || ez > .62 || p.y > roofAt(b, clamp(lz, -b.hd, b.hd), lx) - .9) continue; const ax = ex > ez, s = Math.sign(ax ? lx : lz), n = ax ? [s * b.c, -s * b.s] : [s * b.s, s * b.c]; if (-(n[0] * dx + n[1] * dz) > .5) return { k: 'box', b, ax, s, n }; }
  return null;
}
export const boxTop = (w, p) => { const b = w.b, [lx, lz] = loc(b, p.x, p.z); return roofAt(b, w.ax ? lz : w.s * (b.hd - .5), lx); };
export function boxMove(w, p, side) { const b = w.b; let [lx, lz] = loc(b, p.x, p.z); if (w.ax) { lx = w.s * (b.hw + .34); lz = clamp(lz + side, -b.hd + .1, b.hd - .1); } else { lz = w.s * (b.hd + .34); lx = clamp(lx + side, -b.hw + .1, b.hw - .1); } p.x = b.x + lx * b.c + lz * b.s; p.z = b.z - lx * b.s + lz * b.c; }
export function groundAt(x, z, y) { let h = surf(x, z); for (const o of pads) { const d = Math.hypot(x - o.x, z - o.z); if (d < o.r) { const t = o.top - (o.k || 0) * (d / o.r) ** 2; if (y > t - .6) h = Math.max(h, t); } } for (const o of colliders) if (o.c) { const d = Math.hypot(x - o.x, z - o.z); if (d < (o.cone ? 3.6 : o.r + .05)) { const t = o.cone ? o.cone(d) : o.top; if (y > t - .7) h = Math.max(h, t); } } for (const b of boxes) { if (Math.abs(x - b.x) > b.hw + b.hd + 1 || Math.abs(z - b.z) > b.hw + b.hd + 1) continue; const [lx, lz] = loc(b, x, z); if (Math.abs(lx) < b.hw + .25 && Math.abs(lz) < b.hd + .25) { const r = roofAt(b, lz, lx); if (y > r - .7) h = Math.max(h, r); } } return h; }
export function pushOut(p) { for (const b of boxes) { if (b.f) { const [x] = loc(b, p.x, p.z); if (p.y < b.f(x) - 2.3) continue; } if (Math.abs(p.x - b.x) > b.hw + b.hd + 1 || Math.abs(p.z - b.z) > b.hw + b.hd + 1) continue; const [lx, lz] = loc(b, p.x, p.z), ox = b.hw + .32 - Math.abs(lx), oz = b.hd + .32 - Math.abs(lz); if (ox > 0 && oz > 0 && p.y < roofAt(b, lz, lx) - .7) { let nx = lx, nz = lz; if (ox < oz) nx += Math.sign(lx || 1) * ox; else nz += Math.sign(lz || 1) * oz; p.x = b.x + nx * b.c + nz * b.s; p.z = b.z - nx * b.s + nz * b.c; } } }
// 가시 울타리(nc): 몬스터도 못 지나가고, 붙잡고 오를 수도 없다
export function wallOut(p, r) { for (const b of boxes) { if (!b.nc || Math.abs(p.x - b.x) > b.hw + b.hd + 2 || Math.abs(p.z - b.z) > b.hw + b.hd + 2) continue; const [lx, lz] = loc(b, p.x, p.z), ox = b.hw + r - Math.abs(lx), oz = b.hd + r - Math.abs(lz); if (ox > 0 && oz > 0 && p.y < b.eave - .5) { let nx = lx, nz = lz; if (ox < oz) nx += Math.sign(lx || 1) * ox; else nz += Math.sign(lz || 1) * oz; p.x = b.x + nx * b.c + nz * b.s; p.z = b.z - nx * b.s + nz * b.c; } } }
export function losClear(a, b) { const n = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 1.1); for (let i = 1; i < n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; for (const o of boxes) if (o.nc) { const [lx, lz] = loc(o, x, z); if (Math.abs(lx) < o.hw && Math.abs(lz) < o.hd) return false; } } return true; }
export function insideBox(x, y, z) { for (const b of boxes) { if (b.low || Math.abs(x - b.x) > b.hw + b.hd || Math.abs(z - b.z) > b.hw + b.hd) continue; const [lx, lz] = loc(b, x, z); if (Math.abs(lx) < b.hw + .3 && Math.abs(lz) < b.hd + .3 && y < roofAt(b, lz) + .3) return true; } return false; }
export function slope(x, z, out) { // 오르막 방향 기울기
  out.x = (height(x + .6, z) - height(x - .6, z)) / 1.2; out.y = (height(x, z + .6) - height(x, z - .6)) / 1.2; return out;
}

export const U = { sea: { value: 0 }, time: { value: 0 }, player: { value: new THREE.Vector3() } }; Object.assign(GU, U);
export const colliders = []; // {x,z,r,top}
export const winds = [{ x: 33, z: -92, r: 5, top: 46 }, { x: -25, z: 5, r: 5, top: 34 }, { x: 276, z: -46, r: 5, top: 40 }];

const tmp3 = new THREE.Vector3();
export function buildWorld(scene) {
  const col = new THREE.Color(), tmp = new THREE.Color(), g2 = new THREE.Vector2();
  const pos = [], cols = [], cdata = new Uint8Array(W1 * (NZ + 1) * 4), hd = new Uint16Array(W1 * (NZ + 1));
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const x = i * CELL + X0, z = j * CELL + Z0, k = j * W1 + i, h = H[k];
    slope(x, z, g2); const s = g2.length();
    let dens = 1;
    col.set('#6fae48').lerp(tmp.set('#a3c653'), clamp(fbm(x * .03, z * .03) * 1.7 - .45, 0, 1));
    col.lerp(tmp.set('#3f8f55'), clamp(noise(x * .02 + 8, z * .02) * 1.6 - .8, 0, 1) * .7);
    if (x > 210) { const dry = ss(x + (noise(x * .05, z * .05) - .5) * 40, 236, 272); col.lerp(tmp.set(noise(x * .06, z * .06 + 4) > .5 ? '#c2b062' : '#a9ad58'), dry * .8); dens -= dry * .25; const c = Math.hypot((x - CAMP.x) * .85, z - CAMP.z) + (noise(x * .16, z * .16) - .5) * 9, q = 1 - ss(c, 15, 25); col.lerp(tmp.set('#a98a5e'), q); dens -= q * .95; }
    const p = 1 - ss(pathD(x, z), 1.2, 3.2); col.lerp(tmp.set('#cdb07c'), p * .9); dens -= p;
    if (z > 95) { const pl = Math.hypot(x / 14.5, (z - vz(12.5)) / 13.5); if (pl < 1) { dens = 0; col.set('#b9a27a'); } for (const b of boxes0) if (Math.abs(x - vx(b[0])) < b[2] && Math.abs(z - vz(b[1])) < b[3]) dens = 0; }
    const sand = 1 - ss(h, .5, 1.5); col.lerp(tmp.set('#dfcb95'), sand); dens -= sand * 1.5;
    const rock = ss(s, .85, 1.35); col.lerp(tmp.set(noise(x * .15, h * .4) > .5 ? '#8f8a8c' : '#7c7a86'), rock); dens -= rock * 1.4;
    if (z > 135) { const far = ss(z, 142, 162) * ss(h, 7, 15); col.lerp(tmp.set(noise(x * .09, h * .13) > .48 ? '#b4dcae' : '#cfe3dc'), far * .9); }
    const snow = ss(h, 52, 64); col.lerp(tmp.set('#eef3fb'), snow); dens -= snow;
    pos.push(x, h, z); cols.push(col.r, col.g, col.b);
    tmp.copy(col); cdata.set([tmp.r * 255, tmp.g * 255, tmp.b * 255, clamp(dens, 0, 1) * 255], k * 4);
    hd[k] = THREE.DataUtils.toHalfFloat(h);
  }
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  tg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  { const n = new Float32Array(pos.length), v = new THREE.Vector3(), at = (i, j) => H[clamp(j, 0, NZ) * W1 + clamp(i, 0, NX)]; for (let j = 0, k = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++, k += 3) { v.set(at(i - 1, j) - at(i + 1, j), CELL * 2, at(i, j - 1) - at(i, j + 1)).normalize(); n[k] = v.x; n[k + 1] = v.y; n[k + 2] = v.z; } tg.setAttribute('normal', new THREE.BufferAttribute(n, 3)); }
  // 땅을 조각으로 나눠 보이는 곳만 그린다
  const gm = groundMat(U, TERRA), Q = 40;
  for (let b = 0; b < NZ; b += Q) for (let a = 0; a < NX; a += Q) { const ix = [], bb = new THREE.Box3(); for (let j = b; j < b + Q; j++) for (let i = a; i < a + Q; i++) { const k = j * W1 + i; ix.push(k, k + W1, k + 1, k + 1, k + W1, k + W1 + 1); } for (const k of ix) bb.expandByPoint(tmp3.set(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2])); const g = new THREE.BufferGeometry(); for (const q of ['position', 'normal', 'color']) g.setAttribute(q, tg.attributes[q]); g.setIndex(ix); g.boundingBox = bb; g.boundingSphere = bb.getBoundingSphere(new THREE.Sphere()); const m = new THREE.Mesh(g, gm); m.receiveShadow = true; scene.add(m); }
  const mk = (d, f, t) => { const x = new THREE.DataTexture(d, W1, NZ + 1, f, t); x.magFilter = x.minFilter = THREE.LinearFilter; x.needsUpdate = true; return x; };
  U.org = { value: new THREE.Vector3(X0, Z0, CELL) }; U.dim = { value: new THREE.Vector2(W1, NZ + 1) }; U.hTex = { value: mk(hd, THREE.RedFormat, THREE.HalfFloatType) }; U.cTex = { value: mk(cdata, THREE.RGBAFormat, THREE.UnsignedByteType) }; TEX = { h: U.hTex.value, c: U.cTex.value, org: [X0, Z0, CELL], dim: [W1, NZ + 1] };

  const grass = makeGrass(); scene.add(grass.mesh, grass.flowers);
  makeTrees(scene); makeRocks(scene); makeRuins(scene); makeWater(scene); makeWinds(scene);
  return { grass };
}

export const useGround = t => { t ||= TEX; U.hTex.value = t.h; U.cTex.value = t.c; U.org.value.set(...t.org); U.dim.value.set(...t.dim); };
export const TERRA = `uniform sampler2D hTex,cTex;uniform vec3 org;uniform vec2 dim;uniform float time;uniform vec3 player;
vec2 tuv(vec2 p){return ((p-org.xy)/org.z+.5)/dim;}
float th(vec2 p){return texture2D(hTex,tuv(p)).r;}`;

function makeGrass() {
  const area = 64;
  const make = (n, base, flower, stone) => {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', base.attributes.position);
    g.setAttribute('normal', base.attributes.normal); g.setAttribute('tip', base.attributes.tip); if (base.index) g.setIndex(base.index);
    const o = new Float32Array(n * 4), q = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { o.set([rnd() * area, rnd() * area, rnd() * 6.283, .55 + rnd() ** 2 * 1.15], i * 4); const c = new THREE.Color(['#fff6e0', '#ffd34d', '#e9637c', '#b99cf0', '#ffffff'][rnd() * 5 | 0]); q.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('off', new THREE.InstancedBufferAttribute(o, 4)); g.setAttribute('tint', new THREE.InstancedBufferAttribute(q, 3)); g.instanceCount = n;
    const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
    m.customProgramCacheKey = () => stone ? 'gstone' : flower ? 'gflower' : 'ggrass';
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 off;attribute vec3 tint;attribute float tip;varying vec3 vG;${TERRA}`)
        .replace('#include <beginnormal_vertex>', `
vec2 wp=mod(off.xy-player.xz,${area}.)-${area / 2}.+player.xz;
float gh=th(wp);vec4 gc=texture2D(cTex,tuv(wp));
vec3 objectNormal=normalize(vec3(th(wp-vec2(1.,0.))-th(wp+vec2(1.,0.)),2.,th(wp-vec2(0.,1.))-th(wp+vec2(0.,1.))));
#ifdef USE_TANGENT
vec3 objectTangent=vec3(1.);
#endif`)
        .replace('#include <begin_vertex>', `
float dist=distance(wp,player.xz);
float sc=off.w*smoothstep(${area / 2}.,${area / 2 - 9}.,dist)*smoothstep(.35,.75,gc.a)*smoothstep(.9,2.6,distance(vec3(wp.x,gh+.3,wp.y),cameraPosition));
float ca=cos(off.z),sa=sin(off.z);
vec3 q=position;q.xz=mat2(ca,-sa,sa,ca)*q.xz;q*=vec3(.75+.25*off.w,1.,.75+.25*off.w)*sc;
${flower ? 'sc*=smoothstep(.42,.62,sin(wp.x*.11+cos(wp.y*.07)*2.6)*.5+.5)*1.15;q=position;q.xz=mat2(ca,-sa,sa,ca)*q.xz;q*=sc*vec3(1.25,1.15,1.25);' : ''}
float bend=tip*tip*sc;
float w=sin(time*1.7+wp.x*.22+wp.y*.17)*.5+sin(time*3.1+wp.x*.7-wp.y*.4)*.22;
q.x+=(w+.35)*.2*bend;q.z+=w*.1*bend;
vec2 away=wp-player.xz;float push=(1.-smoothstep(.2,1.1,length(away)))*step(abs(player.y-gh),1.2);
q.xz+=normalize(away+.001)*push*.35*tip;q.y*=1.-push*.55;
${stone ? 'sc=off.w*off.w*.9*smoothstep(32.,22.,dist)*smoothstep(.5,.15,gc.a)*step(.52,sin(wp.x*.31+wp.y*.12)*.5+.5+fract(off.z*7.)*.35);q=position;q.xz=mat2(ca,-sa,sa,ca)*q.xz;q*=sc;' : ''}vec3 transformed=vec3(wp.x,gh-.03,wp.y)+q;
${stone ? 'vG=mix(gc.rgb,vec3(dot(gc.rgb,vec3(.33))),.45)*(.45+tip*1.05)*(.85+.4*fract(off.z*3.));' : flower ? 'vG=mix(gc.rgb*.8,tint,step(.9,tip));' : 'float vr=fract(off.w*37.7+off.z*3.1),pt=sin(wp.x*.13+sin(wp.y*.09)*2.)*.5+.5;vec3 hu=mix(vec3(1.1,1.04,.72),vec3(.8,1.02,1.04),vr);vG=mix(gc.rgb*.7,gc.rgb*mix(vec3(1.),hu,.75)*(1.12+.3*vr)+vec3(.03,.035,.0),tip);transformed.y+=q.y*(pt*.55-.15);'}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;')
        .replace('#include <color_fragment>', 'diffuseColor.rgb=vG;')
        .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
    };
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; return mesh;
  };
  // 풀 한 포기: 길이와 기울기가 다른 잎 여러 장
  const p = [], nn = [], t = [];
  const tri = (...v) => { for (const a of v) { p.push(a[0], a[1], a[2]); nn.push(0, 1, 0); t.push(a[3]); } };
  for (let b = 0; b < 6; b++) {
    const a = rnd() * 6.28, h = rr(.24, .56), l = rr(.04, .2), w = rr(.018, .032), ox = rr(-.19, .19), oz = rr(-.19, .19), cx = Math.cos(a), cz = Math.sin(a);
    const at = (f, s) => [ox + cx * l * f * f - cz * w * s, h * f, oz + cz * l * f * f + cx * w * s, f];
    tri(at(0, -1), at(0, 1), at(.55, .8)); tri(at(0, -1), at(.55, .8), at(.55, -.8)); tri(at(.55, -.8), at(.55, .8), at(1, 0));
  }
  const bg = new THREE.BufferGeometry();
  const fin = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('tip', new THREE.Float32BufferAttribute(t, 1)); p.length = nn.length = t.length = 0; return g; };
  const tuft = fin();
  tri([-.008, 0, 0, 0], [.008, 0, 0, 0], [0, .42, 0, .8]);
  for (let i = 0; i < 5; i++) { const a = i * 1.2566, b = a + .5, c = a - .5; tri([0, .41, 0, 1], [Math.cos(b) * .055, .44, Math.sin(b) * .055, 1], [Math.cos(a) * .09, .45, Math.sin(a) * .09, 1]); tri([0, .41, 0, 1], [Math.cos(a) * .09, .45, Math.sin(a) * .09, 1], [Math.cos(c) * .055, .44, Math.sin(c) * .055, 1]); }
  const fl = fin();
  // 잔돌과 조약돌: 풀이 없는 흙길 위에만
  const sg = new THREE.IcosahedronGeometry(1, 0), sp = sg.attributes.position; sg.computeVertexNormals(); { const n = sg.attributes.normal, q = [], a = [], m = []; for (let i = 0; i < sp.count; i++) { q.push(sp.getX(i) * .11, sp.getY(i) * .062 + .02, sp.getZ(i) * .085); m.push(0, 1, 0); a.push(.5 + n.getY(i) * .5); } var pb = new THREE.BufferGeometry(); pb.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); pb.setAttribute('normal', new THREE.Float32BufferAttribute(m, 3)); pb.setAttribute('tip', new THREE.Float32BufferAttribute(a, 1)); }
  // 늘린 꽃과 돌이 뒤에 놓일 나무 자리를 바꾸지 않게, 난수는 예전만큼만 쓴 자리로 되돌린다
  const mesh = make(20000, tuft, false), s0 = seed; make(420, fl, true); const s1 = seed; seed = s0; const flowers = make(1500, fl, true); flowers.add(make(1500, pb, false, true)); seed = s1; return { mesh, flowers };
}

export function paint(g, c, c2) { // 꼭짓점 색 (아래 c → 위 c2)
  g = g.index ? g.toNonIndexed() : g; g.computeBoundingBox(); const b = g.boundingBox, P = g.attributes.position, a = new THREE.Color(c), d = new THREE.Color(c2 || c), o = [], q = new THREE.Color();
  for (let i = 0; i < P.count; i++) { q.copy(a).lerp(d, (P.getY(i) - b.min.y) / (b.max.y - b.min.y + 1e-6)); o.push(q.r, q.g, q.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(o, 3)); g.deleteAttribute('uv'); return g;
}
export function lump(r, d, amt) { // 울퉁불퉁한 덩어리
  const g = new THREE.IcosahedronGeometry(r, d), P = g.attributes.position, s = rnd() * 50;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + (noise(x / r * 1.6 + s, y / r * 1.6 + z / r * 1.3 + s) - .5) * amt; P.setXYZ(i, x * k, y * k, z * k); }
  g.computeVertexNormals(); return g;
}
export function limb(a, b, r0, r1, seg = 7) {
  const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, d.length(), seg, 1); g.translate(0, d.length() / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return g.translate(a.x, a.y, a.z);
}
function leafTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  for (let i = 0; i < 34; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 44, l = rr(9, 19), v = rr(200, 255) | 0; x.save(); x.translate(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); x.rotate(rnd() * 6.28); x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.moveTo(-l, 0); x.quadraticCurveTo(0, -l * .62, l, 0); x.quadraticCurveTo(0, l * .62, -l, 0); x.fill(); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function broadleaf(o) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), wood = [], cards = { p: [], n: [], uv: [], c: [] };
  let p = V(0, -.5, 0), r = o.r; const lean = rnd() * 6.28, top = []; let trunk;
  const cp = [p.clone()], cr = [r];
  for (let i = 0; i < 5; i++) { const q = V(p.x + Math.cos(lean) * o.bend * i * .16 + rr(-.1, .1) * o.r * 3, p.y + (o.h + .5) / 5, p.z + Math.sin(lean) * o.bend * i * .16 + rr(-.1, .1) * o.r * 3); p = q; r *= .82; cp.push(q.clone()); cr.push(r); }
  { // 이음매 없이 한 줄기로
    const c = new THREE.CatmullRomCurve3(cp), S = 10, G = 9, ps = [], ns = [], cs = [], ph = o.h * 7.3 % 6, A = new THREE.Color(o.b0), B = new THREE.Color(o.b1), C = new THREE.Color(), at = (i, j) => { const t = i / S, q = c.getPoint(t), f = t * 5, e = Math.min(4, f | 0), R = cr[e] + (cr[e + 1] - cr[e]) * (f - e), a = j / G * 6.2832, k = R * (1 + Math.sin(a * 4 + ph + t * 3) * .1) * (1 + (1 - t) ** 7 * .55); ps.push(q.x + Math.cos(a) * k, q.y, q.z + Math.sin(a) * k); ns.push(Math.cos(a), 0, Math.sin(a)); C.copy(A).lerp(B, .15 + t * .6 + Math.sin(a * 4 + ph + t * 3) * .14); cs.push(C.r, C.g, C.b); };
    for (let i = 0; i < S; i++) for (let j = 0; j < G; j++) for (const [u, v] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) at(i + u, j + v); trunk = new THREE.BufferGeometry(); trunk.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); trunk.setAttribute('normal', new THREE.Float32BufferAttribute(ns, 3)); trunk.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); }
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + rr(-.4, .4); wood.push(limb(V(Math.cos(a) * o.r * .5, .35 * o.r, Math.sin(a) * o.r * .5), V(Math.cos(a) * o.r * rr(1.8, 2.8), -.45 * o.r, Math.sin(a) * o.r * rr(1.8, 2.8)), o.r * .42, o.r * .1, 5)); }
  for (let i = 0; i < o.blobs; i++) { const a = i / o.blobs * 6.28 + rr(-.4, .4), d = i ? o.w * rr(.45, 1) : 0, b = V(p.x + Math.cos(a) * d, p.y + (i ? rr(-.35, .5) : .75) * o.w * o.tall, p.z + Math.sin(a) * d); top.push([b, o.w * rr(.55, .85)]); if (i) wood.push(limb(p.clone().multiplyScalar(rr(.75, .95)), b, r * .7, r * .2, 5)); }
  const cen = V(p.x, p.y - o.w * .3, p.z), dark = new THREE.Color(o.c0), light = new THREE.Color(o.c1), k = new THREE.Color(), cores = [];
  for (const [b, R] of top) {
    const g = lump(R * .8, 1, .4); g.translate(b.x, b.y, b.z); cores.push(paint(g, dark, dark.clone().lerp(light, .25)));
    for (let i = 0; i < o.cards; i++) {
      const y = 1 - 2 * (i + .5) / o.cards, a = i * 2.4 + rnd(), s = Math.sqrt(1 - y * y), n = V(Math.cos(a) * s, y, Math.sin(a) * s), q = b.clone().addScaledVector(n, R * rr(.78, 1.02)), sz = o.leaf * rr(.7, 1.35);
      const f = n.clone().add(V(rr(-.6, .6), rr(-.2, .8), rr(-.6, .6))).normalize(), u = V(0, 1, 0).cross(f).normalize().applyAxisAngle(f, rnd() * 6.28), v = f.clone().cross(u), nn = q.clone().sub(cen).normalize().lerp(n, .45).normalize();
      k.copy(dark).lerp(light, clamp(.5 + nn.y * .45 + rr(-.15, .15), 0, 1));
      for (const [i1, j1] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { cards.p.push(q.x + (u.x * i1 + v.x * j1) * sz, q.y + (u.y * i1 + v.y * j1) * sz, q.z + (u.z * i1 + v.z * j1) * sz); cards.n.push(nn.x, nn.y, nn.z); cards.uv.push(i1 * .5 + .5, j1 * .5 + .5); cards.c.push(k.r, k.g, k.b); }
    }
  }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(cards.p, 3)); lg.setAttribute('normal', new THREE.Float32BufferAttribute(cards.n, 3)); lg.setAttribute('uv', new THREE.Float32BufferAttribute(cards.uv, 2)); lg.setAttribute('color', new THREE.Float32BufferAttribute(cards.c, 3));
  return { wood: mergeGeometries([trunk, ...[...wood.map(g => paint(g, o.b0, o.b1)), ...cores].map(g => g.index ? g.toNonIndexed() : g)]), leaf: lg };
}
function conifer(h, w, layers) {
  const parts = [paint(new THREE.CylinderGeometry(w * .05, w * .13, h * .5, 6).translate(0, h * .25 - .4, 0), '#4f3a33')];
  for (let i = 0; i < layers; i++) {
    const f = i / layers, r = w * (1 - f * .82) * rr(.85, 1.12), g = new THREE.ConeGeometry(r, h / layers * 1.9, 11, 2), P = g.attributes.position;
    for (let q = 0; q < P.count; q++) { const x = P.getX(q), z = P.getZ(q), a = Math.atan2(z, x), R = Math.hypot(x, z); if (R > r * .3) { const j = 1 + Math.sin(a * 5 + i * 2) * .14; P.setX(q, x * j); P.setZ(q, z * j); P.setY(q, P.getY(q) - (R / r) ** 2 * h * .035 * (1 + Math.sin(a * 7 + i))); } }
    g.translate(rr(-.1, .1), h * (.26 + f * .7), rr(-.1, .1)); g.computeVertexNormals(); parts.push(paint(g, '#1f5a4c', '#4c9a68'));
  }
  return mergeGeometries(parts);
}
export function scatter(scene, all, geo, mat, tint) { // 구역별로 나눠 두어 안 보이는 곳은 그리지 않는다
  const cells = {}; for (const t of all) (cells[Math.floor((t.x + 200) / 58) + '_' + Math.floor((t.z + 200) / 58)] ||= []).push(t);
  for (const list of Object.values(cells)) {
    const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D(), c = new THREE.Color();
    list.forEach((t, i) => { o.position.set(t.x, t.y, t.z); o.rotation.set(t.rx || 0, t.ry, t.rz || 0); o.scale.set(t.s * t.sx, t.s * t.sy, t.s * t.sz); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (tint) m.setColorAt(i, c.setHSL(...t.hsl)); });
    m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); scene.add(m);
  }
}
export const spot = (x, z, s) => ({ x, z, y: height(x, z), ry: rnd() * 6.28, s, sx: rr(.85, 1.2), sy: rr(.8, 1.25), sz: rr(.85, 1.2), hsl: [rr(.08, .22), rr(.1, .5), rr(.78, .97)] });
export function free(x, z, gap) {
  const g = slope(x, z, new THREE.Vector2()).length();
  return !inVil(x, z, 3) && height(x, z) > 1.6 && g < .75 && pathD(x, z) > 4 && Math.hypot(x, z - 32) > 13 && Math.hypot(x - BIGTREE.x, z - BIGTREE.z) > 19 && !(Math.hypot(x - PLATEAU.x, z - PLATEAU.z) < 24) && Math.hypot(x - NGATE.x, z - NGATE.z) > 13 && Math.hypot(x - SCAVE.x, z - SCAVE.z) > 17 && winds.every(w => Math.hypot(x - w.x, z - w.z) > 9) && colliders.every(c => Math.hypot(x - c.x, z - c.z) > gap + c.r);
}
export const TREE = {};
function makeTrees(scene) {
  const wm = grain(new THREE.MeshLambertMaterial({ vertexColors: true }), 'bark');
  const lm = new THREE.MeshLambertMaterial({ vertexColors: true, map: leafTex(), alphaTest: .5, side: THREE.DoubleSide });
  lm.onBeforeCompile = s => {
    s.uniforms.time = U.time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float time;')
      .replace('#include <begin_vertex>', 'vec3 transformed=position;float w0=time*1.4+position.x*.9+position.z*.7;transformed+=vec3(sin(w0),sin(w0*1.7)*.5,cos(w0*.8))*.05;');
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
  };
  const G = [['#2f7440', '#9ccb55'], ['#2b6b4b', '#6fbb62'], ['#4b7f34', '#c2d460'], ['#357a3c', '#86c45a'], ['#b0566c', '#ffc2cf']];
  const kinds = G.map(([c0, c1], i) => broadleaf({ h: [4.2, 6.6, 3, 5.2, 3.6][i], r: [.3, .4, .24, .34, .24][i], bend: [.5, .2, 1.3, .8, 1][i], blobs: [6, 7, 5, 8, 6][i], w: [2, 2.1, 1.7, 2.6, 1.9][i], tall: [.8, 1.35, .6, .7, .75][i], cards: 30, leaf: .72, c0, c1, b0: '#5a4036', b1: '#8a6a52' }));
  const cons = [conifer(9, 2.4, 6), conifer(13, 2.8, 8), conifer(6, 2.2, 4)];
  Object.assign(TREE, { wm, lm, kinds, cons }); const L = kinds.map(() => []), C = cons.map(() => []);
  for (let i = 0, n = 0; i < 4000 && n < 190; i++) {
    const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 172, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (noise(x * .025 + 3, z * .025 + 3) < .43 || !free(x, z, 3.6)) continue;
    const h = height(x, z), con = noise(x * .015 + 70, z * .015) > .54 || h > 22, s = rr(.6, 1) * (rnd() < .12 ? rr(1.5, 2) : rr(.8, 1.35)), t = spot(x, z, s);
    if (con) C[rnd() * 3 | 0].push(t); else { const k = rnd() < .1 ? 4 : rnd() * 4 | 0; L[k].push(t); }
    colliders.push({ x, z, r: .42 * s, top: 99 }); n++;
  }
  // 마을을 두르는 숲과 마을 안 나무
  for (let i = 0; i < 700; i++) { const a = rnd() * 6.28, x = Math.cos(a) * rr(46, 62), z = VC.z + Math.sin(a) * rr(35, 47); if (inVil(x, z, 1.5) || Math.abs(x) < 7 && z < VC.z || Math.abs(x - 13) < 6 && z > VC.z || colliders.some(c => Math.hypot(x - c.x, z - c.z) < 3.4 + c.r) || slope(x, z, new THREE.Vector2()).length() > .9) continue; const s = rr(.75, 1.7), t = spot(x, z, s); if (rnd() < .35) C[rnd() * 3 | 0].push(t); else L[rnd() * 5 | 0].push(t); colliders.push({ x, z, r: .42 * s, top: 99 }); }
  for (const [a, b, k, s] of [[1.6, 3, 3, 1.15], [12.4, 5, 4, .95], [20.9, 3.4, 0, .8], [27.8, 4.6, 1, .75], [32, 12.6, 3, .9], [1.3, 16.6, 1, 1], [13.2, 21, 4, .75], [31.8, 24.4, 0, 1.1], [20.2, 23.8, 2, .9], [3.4, 6.6, 0, .75], [32.2, 8, 2, .85], [11.2, 25, 1, .7]]) { const x = vx(a), z = vz(b); L[k].push(spot(x, z, s)); colliders.push({ x, z, r: .42 * s, top: 99 }); }
  kinds.forEach((k, i) => { scatter(scene, L[i], k.wood, wm); scatter(scene, L[i], k.leaf, lm, true); });
  cons.forEach((g, i) => scatter(scene, C[i], g, wm));
  // 언덕 위 아주 큰 나무
  const big = broadleaf({ h: 17, r: 2.3, bend: 2.4, blobs: 13, w: 10, tall: .55, cards: 95, leaf: 1.75, c0: '#2c6f4a', c1: '#b7d862', b0: '#54403a', b1: '#8d705a' });
  const t = [{ ...spot(BIGTREE.x, BIGTREE.z, 1), sx: 1, sy: 1, sz: 1, hsl: [.15, .3, .95] }]; scatter(scene, t, big.wood, wm); scatter(scene, t, big.leaf, lm, true); colliders.push({ x: BIGTREE.x, z: BIGTREE.z, r: 2.9, top: 99 });
  // 덤불
  const bush = [0, 1, 2].map(i => broadleaf({ h: .15, r: .06, bend: .1, blobs: 3 + i, w: .5 + i * .12, tall: .5, cards: 13, leaf: .32, c0: '#2d6d40', c1: ['#8cc257', '#b3cf5b', '#6db868'][i], b0: '#5a4036', b1: '#5a4036' }));
  bush.forEach(b => { const l = []; for (let i = 0; i < 400 && l.length < 36; i++) { const x = rr(-150, 150), z = rr(-150, 150); if (free(x, z, .8)) l.push(spot(x, z, rr(.6, 1.9))); } scatter(scene, l, b.wood, wm); scatter(scene, l, b.leaf, lm, true); });
  // 버섯: 갓 모양과 키가 제각각
  for (let v = 0; v < 4; v++) {
    const cap = new THREE.SphereGeometry(rr(.13, .24), 10, 6, 0, 6.29, 0, 1.6 + v * .12).scale(1, rr(.5, 1.3), 1).translate(rr(-.03, .03), .22 + v * .05, 0);
    const g = mergeGeometries([paint(new THREE.CylinderGeometry(.035, .06, .3 + v * .05, 7).translate(0, .1, 0), '#efe2cb'), paint(cap, ['#c8443f', '#d98a3d', '#8b5fa8', '#e8dcc0'][v], ['#ef7f63', '#f3c06a', '#c79be0', '#fff6e4'][v])]), l = [];
    for (const c of colliders) if (rnd() < .22 && l.length < 40) for (let i = 0; i < 3; i++) { const a = rnd() * 6.28, d = c.r + rr(.3, 1.3); l.push({ ...spot(c.x + Math.cos(a) * d, c.z + Math.sin(a) * d, rr(.5, 2.1)), rx: rr(-.2, .2), rz: rr(-.2, .2) }); }
    if (l.length) scatter(scene, l, g, wm);
  }
}
export function mound(g, t) { const o = new THREE.Object3D(); o.position.set(t.x, t.y, t.z); o.rotation.set(t.rx || 0, t.ry, t.rz || 0); o.scale.set(t.s * t.sx, t.s * t.sy, t.s * t.sz); o.updateMatrix(); mounds.push({ x: t.x, z: t.z, R: t.s * 1.75, g, m: o.matrix.clone() }); }
function makeRocks(scene) {
  const m = grain(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 'rock');
  for (let v = 0; v < 5; v++) {
    const g = paint(lump(1, 2, 1.1).scale(1, rr(.55, 1.1), rr(.7, 1)), '#74727e', '#b1abab'), l = [];
    for (let i = 0; i < 300 && l.length < 20; i++) { const x = rr(-160, 160), z = rr(-160, 160), s = rnd() < .2 ? rr(1.6, 3.4) : rr(.25, 1.1); if (!free(x, z, s + .5)) continue; const t = spot(x, z, s); t.y -= s * .15; t.rx = rr(-.3, .3); l.push(t); if (s > .5) colliders.push({ x, z, r: s * .92, top: 99, m: s > 1.1 }); if (s > 1.1) mound(g, t); }
    scatter(scene, l, g, m);
  }
}
function makeRuins(scene) { // 절벽 위 무너진 돌기둥
  const m = grain(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 'rock'), parts = [];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 6.28, x = PLATEAU.x + 4 + Math.cos(a) * 11, z = PLATEAU.z - 2 + Math.sin(a) * 11, h = [7, 2.2, 5.4, 1.1, 6.6, 3.3, 7.4, .8, 4.4][i], y = height(x, z);
    if (Math.hypot(x - 60, z + 58) < 6) continue;
    for (let k = 0, q = 0; q < h; k++) { const s = Math.min(rr(.8, 1.2), h - q + .2), g = new THREE.CylinderGeometry(.62 - k * .012, .66 - k * .012, s, 9).rotateY(rnd()).translate(x + rr(-.05, .05), y + q + s / 2 - .2, z + rr(-.05, .05)); parts.push(paint(g, '#8d8a93', '#c4bdb6')); q += s; }
    parts.push(paint(new THREE.CylinderGeometry(.95, 1.05, .5, 9).translate(x, y, z), '#7e7b86')); colliders.push({ x, z, r: .7, top: y + h - .2, c: 1 });
  }
  for (let i = 0; i < 12; i++) { const a = rnd() * 6.28, d = rr(5, 16), x = PLATEAU.x + 4 + Math.cos(a) * d, z = PLATEAU.z - 2 + Math.sin(a) * d; parts.push(paint(lump(rr(.25, .8), 1, .9).translate(x, height(x, z), z), '#85828c', '#bdb6b0').clone()); }
  const g = mergeGeometries(parts.map(p => { p.computeVertexNormals(); return p; })), r = new THREE.Mesh(g, m); r.castShadow = r.receiveShadow = true; scene.add(r);
}
export const sky = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sun: { value: new THREE.Vector3(0, 1, 0) }, sunC: { value: new THREE.Color() }, night: { value: 0 }, time: U.time };
let seaM = null; export const seaMat = f => { const m = seaM.clone(); m.uniforms = { ...U, ...sky, fogD: { value: f } }; return m; };
function makeWater(scene) {
  const g = new THREE.PlaneGeometry(130, 120).rotateX(-Math.PI / 2);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, ...sky, fogD: { value: .0042 } },
    vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `${TERRA}uniform vec3 top,hor,sunC,sun;uniform float fogD;varying vec3 w;
float r(vec2 p){return sin(p.x*1.3+time*1.1+sin(p.y*.9+time*.6)*1.4)*sin(p.y*1.1-time*.8+sin(p.x*.7)*1.6);}
void main(){float d=-th(w.xz);if(d<0.)discard;vec3 V=normalize(cameraPosition-w);
vec3 n=normalize(vec3(r(w.xz*.9)*.09+r(w.zx*2.3)*.04,1.,r(w.zx*.8+4.)*.09));
float f=pow(1.-max(dot(V,n),0.),3.);vec3 c=mix(vec3(.25,.72,.68),vec3(.06,.33,.47),smoothstep(0.,2.6,d))*(.35+.65*length(hor)/1.5);
c=mix(c,mix(hor,top,.35),f*.75+.08);
c+=sunC*smoothstep(.985,.997,dot(reflect(-V,n),sun))*.9;
float foam=smoothstep(.22,.0,d-.06*sin(time*1.3+w.x*.8+w.z*.6)-.05)+smoothstep(.05,.0,abs(d-.45-.12*sin(time*.9+w.x*.5)))*.45;
c=mix(c,vec3(1.)*(.4+.6*length(hor)/1.5),clamp(foam,0.,.85));
float fg=1.-exp(-pow(distance(w,cameraPosition)*fogD,2.));c=mix(c,hor,fg);
gl_FragColor=vec4(c,mix(.62,.94,smoothstep(0.,1.8,d)));
#include <colorspace_fragment>
}` });
  seaM = m; const w = new THREE.Mesh(g, m); w.position.set(POND.x, 0, POND.z); scene.add(w); const r = new THREE.Mesh(new THREE.PlaneGeometry(70, 340).rotateX(-Math.PI / 2), m); r.position.set(184, 0, 0); scene.add(r);
}
export function makeWinds(scene) { // 활공 중 떠오르는 바람길
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { time: U.time },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float time;varying vec2 u;void main(){float k=floor(u.x*26.);float s=fract(sin(k*91.7)*437.5);float y=fract(u.y*2.2-time*(.35+s*.4)+s*7.);float l=smoothstep(.0,.35,y)*smoothstep(.42,.36,y)*step(.45,s)*smoothstep(.5,.2,abs(fract(u.x*26.)-.5));gl_FragColor=vec4(.88,1.,.97,(l*.75+.05)*smoothstep(0.,.05,u.y)*smoothstep(1.,.6,u.y));}' });
  for (const w of winds) { w.base = height(w.x, w.z); const h = w.top - w.base; for (const k of [1, .62]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(w.r * k, w.r * k * .8, h, 26, 1, true).translate(w.x, w.base + h / 2, w.z), m); scene.add(c); } }
}
export function makeSky(scene) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...sky, sea: U.sea },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `uniform vec3 top,hor,sun,sunC;uniform float night,time,sea;varying vec3 d;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3)*.15+n(p*8.7)*.08;}
void main(){if(sea>0.){gl_FragColor=vec4(hor,1.);
#include <colorspace_fragment>
return;}vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.75,y),.65));
float s=max(dot(v,sun),0.);c+=sunC*(pow(s,9.)*.16+smoothstep(.9988,.9993,s)*1.2+pow(s,260.)*.5);
vec2 p=v.xz/(y+.16)*1.25+time*.006;float q=fb(p),a=smoothstep(.47,.62,q)*smoothstep(.02,.2,v.y);
float lit=smoothstep(.0,.16,q-fb(p+sun.xz*.16));vec3 cl=mix(mix(hor,top,.38)*.98,mix(hor,vec3(1.),.75-.65*night)+sunC*.12,.35+.65*lit);c=mix(c,cl,a*.92);
vec2 g=v.xz/(y+.3)*85.;float st=step(.9945,h(floor(g)))*smoothstep(.45,.1,length(fract(g)-.5));c+=st*night*(1.-a)*smoothstep(.05,.3,v.y);
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), m); s.frustumCulled = false; s.renderOrder = -1; scene.add(s);
}
