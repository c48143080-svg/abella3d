// 임시 칼리: 코드로 만든 모델과 동작. 나중에 진짜 3D 모델로 바꿔 끼운다.
import * as THREE from 'three';
import { surface } from './surface.js';
import { makePick, makeSickle } from './armor.js';
import { makeSword } from './sword.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const C = { arm: '#565a6c', dark: '#2d2c38', lite: '#a3b1c4', red: '#c23243', hair: '#262333', skin: '#f9d9c6', sock: '#24222c', cloth: '#a82739' };
const V = (x, y, z) => new THREE.Vector3(x, y, z), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const ramp = new THREE.DataTexture(new Uint8Array([150, 150, 235, 255].flatMap(v => [v, v, v, 255])), 4, 1); ramp.magFilter = ramp.minFilter = THREE.NearestFilter; ramp.needsUpdate = true;
export const toon = o => new THREE.MeshToonMaterial({ gradientMap: ramp, ...o });
export const bodyMat = toon({ vertexColors: true }), clothMat = toon({ vertexColors: true, side: THREE.DoubleSide });
export const lineMat = new THREE.MeshBasicMaterial({ color: '#17131d', side: THREE.BackSide });
lineMat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', 'vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);mvPosition.xyz+=normalize(normalMatrix*normal)*clamp(-mvPosition.z*.0016,.004,.02);gl_Position=projectionMatrix*mvPosition;'); };
lineMat.customProgramCacheKey = () => 'line';
// 칼리 장비용 가는 선: 얼굴·몸의 선 굵기에 맞춘다
export const fineLine = new THREE.MeshBasicMaterial({ color: '#1f1620', side: THREE.BackSide });
fineLine.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', 'vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);mvPosition.xyz+=normalize(normalMatrix*normal)*clamp(-mvPosition.z*.00085,.0011,.011);gl_Position=projectionMatrix*mvPosition;'); };
fineLine.customProgramCacheKey = () => 'fine';
export const tint = (g, c, f) => { g = g.index ? g.toNonIndexed() : g; const P = g.attributes.position, o = [], k = new THREE.Color(c), q = new THREE.Color(); for (let i = 0; i < P.count; i++) { q.copy(k); f && f(q, P.getX(i), P.getY(i), P.getZ(i)); o.push(q.r, q.g, q.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(o, 3)); g.deleteAttribute('uv'); return g; };

const LEG = [.356, .405, .036, .103]; // 허벅지, 종아리, 골반 아래 간격, 발목 높이
// 걸음새: 속도별 값 [걷기 2.1, 달리기 5.2, 질주 8.6]
const mix3 = (v, a) => v < 5.2 ? a[0] + (a[1] - a[0]) * Math.max(0, Math.min(1, (v - 2.1) / 3.1)) : a[1] + (a[2] - a[1]) * Math.min(1.3, (v - 5.2) / 3.4);
const cadence = v => v < 2.1 ? 1.5 * Math.sqrt(Math.max(.2, v / 2.1)) : mix3(v, [1.56, 1.86, 2.3]);
const smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const BALL = .115;
export class Kali {
  constructor(scene) {
    this.root = new THREE.Group(); scene.add(this.root); this.J = {}; this.parts = {}; this.pose = {}; this.t = 0; this.phase = 0; this.swing = V(0, 0, 0); this.sv = V(0, 0, 0);
    const J = (n, p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); (p ? this.J[p] : this.root).add(g); this.J[n] = g; this.parts[n] = []; this.pose[n] = [0, 0, 0]; };
    J('hips', null, 0, .9, 0); J('chest', 'hips', 0, .16, 0); J('head', 'chest', 0, .37, 0);
    for (const [s, k] of [['L', 1], ['R', -1]]) { J('arm' + s, 'chest', .17 * k, .27, 0); J('fore' + s, 'arm' + s, 0, -.25, 0); J('leg' + s, 'hips', .085 * k, -.04, 0); J('shin' + s, 'leg' + s, 0, -.42, 0); J('foot' + s, 'shin' + s, 0, -.38, 0); }
    J('sword', 'chest', .02, .16, -.2);
    const cap = (r, l, c) => new THREE.CapsuleGeometry(r, l, 4, 12), sph = r => new THREE.SphereGeometry(r, 16, 12);
    const add = (j, g, c, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], f) => { g.scale(...s).rotateX(r[0]).rotateY(r[1]).rotateZ(r[2]).translate(...p); this.parts[j].push(tint(g, c, f)); };
    const lathe = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 20);
    // 몸통
    add('hips', sph(.135), C.sock, [0, -.03, 0], [1.05, .85, .85]);
    add('hips', lathe([[.118, .16], [.12, .1], [.15, .03], [.158, 0]]), C.arm, [0, 0, 0], [1, 1, .8]);
    add('hips', new THREE.TorusGeometry(.125, .016, 8, 24), C.red, [0, .1, 0], [1, .8, 1], [Math.PI / 2, 0, 0]);
    add('hips', sph(.026), C.lite, [0, .1, .108]);
    for (const k of [-1, 1]) { add('hips', sph(.1), C.arm, [.142 * k, -.055, .015], [.42, 1.15, .95], [0, 0, .32 * k]); add('hips', sph(.1), C.red, [.15 * k, -.077, .012], [.36, 1.12, 1], [0, 0, .32 * k]); }
    add('hips', new THREE.CylinderGeometry(.045, .062, .2, 4, 1), C.lite, [0, -.055, .128], [1, 1, .22], [-.2, 0, 0]);
    add('chest', lathe([[.112, -.02], [.118, .05], [.147, .15], [.15, .21], [.125, .285], [.05, .32]]), C.arm, [0, 0, 0], [1.05, 1, .78]);
    add('chest', sph(.105), C.arm, [0, .165, .052], [1.25, .82, .8]); add('chest', sph(.08), C.lite, [0, .2, .082], [1.35, .35, .72]);
    add('chest', new THREE.TorusGeometry(.118, .013, 8, 24), C.red, [0, .055, .004], [1.05, .82, 1], [Math.PI / 2, 0, 0]);
    add('chest', new THREE.TorusGeometry(.06, .018, 8, 18), C.red, [0, .315, 0], [1, .95, 1], [Math.PI / 2, 0, 0]);
    add('chest', new THREE.CylinderGeometry(.04, .046, .12, 12), C.skin, [0, .355, 0]);
    for (const [s, k] of [['L', 1], ['R', -1]]) {
      add('arm' + s, sph(.082), C.arm, [.02 * k, .015, 0], [1, .88, 1.02]); add('arm' + s, sph(.082), C.red, [.026 * k, -.016, 0], [1.02, .72, 1.05]); add('arm' + s, sph(.05), C.lite, [.045 * k, .05, .02], [1, .5, 1]);
      add('arm' + s, cap(.042, .16), C.dark, [0, -.13, 0]);
      add('fore' + s, sph(.05), C.red, [0, 0, 0]); add('fore' + s, lathe([[.036, -.22], [.045, -.17], [.053, -.05], [.046, .01]]), C.arm);
      add('fore' + s, new THREE.TorusGeometry(.043, .009, 6, 16), C.red, [0, -.18, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
      add('fore' + s, sph(.043), C.dark, [0, -.255, .006], [.8, 1.15, 1]);
      add('leg' + s, lathe([[.05, -.4], [.066, -.27], [.083, -.12], [.084, 0], [.05, .05]]), C.skin, [0, 0, 0], [1, 1, 1], [0, 0, 0], (q, x, y) => { if (y < -.2) q.set(C.sock); });
      add('leg' + s, new THREE.TorusGeometry(.073, .008, 6, 18), C.sock, [0, -.2, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
      add('shin' + s, sph(.066), C.arm, [0, .005, .018], [.95, 1.15, .95]); add('shin' + s, sph(.062), C.red, [0, -.04, .014], [1.06, .7, 1.06]);
      add('shin' + s, lathe([[.046, -.38], [.044, -.32], [.063, -.15], [.06, -.03], [.05, .02]]), C.arm); add('shin' + s, cap(.012, .22), C.lite, [0, -.18, .055]);
      add('shin' + s, new THREE.TorusGeometry(.05, .011, 6, 16), C.red, [0, -.335, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
      add('foot' + s, sph(.062), C.arm, [0, -.045, .045], [.85, .72, 1.75]); add('foot' + s, sph(.05), C.dark, [0, -.04, -.01], [1, .95, 1]);
    }
    // 대검
    const sh = new THREE.Shape([[0, -1.12], [.095, -.96], [.095, -.04], [.125, .03], [-.125, .03], [-.095, -.04], [-.095, -.96]].map(p => new THREE.Vector2(...p)));
    add('sword', new THREE.ExtrudeGeometry(sh, { depth: .02, bevelSize: .012, bevelThickness: .008, bevelSegments: 1 }), C.lite, [0, 0, -.01], [1, 1, 1], [0, 0, 0], (q, x) => { if (Math.abs(x) < .075) q.set('#4a4b5c'); });
    add('sword', cap(.018, .34), C.red, [0, .055, 0], [1.6, 1, 1.4], [0, 0, Math.PI / 2]); add('sword', cap(.02, .26), C.dark, [0, .22, 0]); add('sword', sph(.034), C.arm, [0, .38, 0], [1, 1.25, 1]); add('sword', cap(.016, .22), C.red, [0, -.1, .016]);
    this.J.sword.rotation.set(.05, Math.PI, -.62); this.arms = {};
    // 머리
    const R = .138, hg = new THREE.SphereGeometry(R, 32, 24), P = hg.attributes.position, uv = hg.attributes.uv;
    for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const d = Math.max(0, -y / R); uv.setXY(i, x / (2 * R) + .5, y / (2 * R) + .5); x *= 1 - .42 * d ** 1.6; z = z * (1 - .25 * d ** 2) * .95 + d * .018; y *= 1 + .05 * d; P.setXYZ(i, x, y, z); }
    hg.translate(0, .13, .01); hg.computeVertexNormals();
    this.face = [face(false), face(true)]; this.faceMat = toon({ map: this.face[0] }); this.outlined(this.J.head, hg, this.faceMat);
    const gloss = (q, x, y, z) => { const b = y - .19 - Math.sin(x * 60) * .006; if (Math.abs(b) < .013) q.set('#5d5876'); };
    add('head', new THREE.SphereGeometry(.156, 28, 20, 0, 6.2832, 0, 1.25), C.hair, [0, .142, -.006], [1, 1, 1], [-.42, 0, 0], gloss);
    add('head', new THREE.SphereGeometry(.153, 24, 16, Math.PI, Math.PI, 0, 2.4), C.hair, [0, .135, -.004], [1, 1, 1], [0, 0, 0], gloss);
    for (let i = 0; i < 9; i++) { const a = (i - 4) * .235, l = [.155, .125, .105, .098, .118, .1, .108, .128, .16][i], g = new THREE.SphereGeometry(.034, 8, 8).scale(1, l / .068, 1); g.translate(0, -l * .3, 0); add('head', g, C.hair, [Math.sin(a) * .139, .238 - Math.abs(i - 4) * .006, Math.cos(a) * .139 - .004], [1, 1, .5], [.02, a, 0], gloss); }
    for (const [n, l] of Object.entries(this.parts)) if (l.length) this.outlined(this.J[n], mergeGeometries(l), n === 'sword' ? surface('metal') : bodyMat);
    // 긴 머리카락, 치마, 망토 날개: 매 프레임 휘는 천
    const locks = []; for (let i = 0; i < 11; i++) { const a = Math.PI + (i - 5) * .36; locks.push([Math.sin(a) * .13, .17, Math.cos(a) * .13 - .005, .062 + .01 * Math.sin(i * 2.3), .74 + .1 * Math.sin(i * 1.9) - Math.abs(i - 5) * .035, a]); }
    locks.push([.142, .17, .045, .023, .4, 1.3], [-.142, .17, .045, .023, .44, -1.3]);
    this.hair = this.strips(this.J.head, locks, C.hair);
    this.skirt = this.cloth(this.J.hips, 26, 5, C.cloth, clothMat);
    this.wing = this.cloth(this.J.chest, 16, 6, C.cloth, clothMat); this.wing.mesh.visible = false; this.wingK = 0;
    this.blink = 2; this.own = new Set(); this.root.traverse(o => { if (o.isMesh && o !== this.wing.mesh && o.parent !== this.J.sword) this.own.add(o); });
  }
  showBody(v) { this.root.traverse(o => { if (o.isMesh && this.own.has(o)) o.visible = v; }); }
  wield(k) { // 손에 드는 것 바꾸기: 대검 종류, 곡괭이, 낫, 없음
    const S = this.J.sword, A = this.arms; if (!A.orb) { S.clear(); A.orb = makeSword('orb'); S.add(A.orb); } if (k === this.arm) return; this.arm = k;
    if (k && !A[k]) { A[k] = k === 'pick' ? makePick() : k === 'sickle' ? makeSickle() : makeSword(...k.split(':')); S.add(A[k]); } for (const n in A) A[n].visible = n === k;
  }
  outlined(j, g, m) { const a = new THREE.Mesh(g, m), b = new THREE.Mesh(g, lineMat); a.castShadow = true; a.frustumCulled = b.frustumCulled = false; j.add(a, b); return a; }
  strips(j, L, c) {
    const seg = 8, ring = 5, p = [], idx = []; let n = 0;
    for (let s = 0; s < L.length; s++) { for (let i = 0; i <= seg; i++) for (let k = 0; k < ring; k++) p.push(0, 0, 0); for (let i = 0; i < seg; i++) for (let k = 0; k < ring; k++) { const a = n + i * ring + k, b = n + i * ring + (k + 1) % ring; idx.push(a, a + ring, b, b, a + ring, b + ring); } n += (seg + 1) * ring; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); const k = new THREE.Color(c), o = []; for (let i = 0; i < n; i++) o.push(k.r, k.g, k.b); g.setAttribute('color', new THREE.Float32BufferAttribute(o, 3));
    this.outlined(j, g, bodyMat); return { g, L, seg, ring };
  }
  cloth(j, nx, ny, c, m) {
    const g = new THREE.PlaneGeometry(1, 1, nx, ny), P = g.attributes.position, o = [], q = new THREE.Color();
    for (let i = 0; i < P.count; i++) { const u = P.getX(i) + .5, v = .5 - P.getY(i); q.set(c); if (v > .85 || (nx < 20 && (u < .05 || u > .95))) q.set('#3a2130'); else if (nx < 20 && Math.abs(u - .5) < .12 && v > .3) q.set('#e8c766'); o.push(q.r, q.g, q.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(o, 3)); const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.frustumCulled = false; j.add(mesh); return { g, nx, ny, mesh };
  }
  soft(w) {
    const S = this.swing, t = this.t, { g, L, seg, ring } = this.hair, P = g.attributes.position; let n = 0;
    L.forEach(([x, y, z, r, len, a], s) => { for (let i = 0; i <= seg; i++) { const f = i / seg, b = f * f, wob = Math.sin(t * 2.4 + s * 1.1 - f * 2.6) * (.012 + w * .018) * f, out = .035 * Math.sin(f * 2.4);
      const cx = x * (1 + f * .25) + Math.sin(a) * out + S.x * b * len + wob, cz = z - (s < 11 ? .035 * f : -.015 * f) + Math.cos(a) * out + S.z * b * len + wob * .6, cy = y - f * len * (1 - Math.min(.55, Math.hypot(S.x, S.z) * .42) * f) + S.y * b * len;
      const rr = r * (1 - f ** 3 * .93) * (i ? 1 : .6); for (let k = 0; k < ring; k++) { const q = k / ring * 6.283, e = Math.cos(q) * rr, h = Math.sin(q) * rr * .5; P.setXYZ(n++, cx + Math.cos(a) * e + Math.sin(a) * h, cy, cz - Math.sin(a) * e + Math.cos(a) * h); } } });
    P.needsUpdate = true; g.computeVertexNormals();
    const K = this.skirt, Q = K.g.attributes.position; n = 0;
    for (let j = 0; j <= K.ny; j++) for (let i = 0; i <= K.nx; i++) { const u = i / K.nx, v = j / K.ny, a = .42 + u * (6.283 - .84), back = .5 - .5 * Math.cos(a), len = .2 + .2 * back, r = .135 + v * (.1 + .035 * back) + Math.cos(u * 6.283 * 9) * .013 * v, lift = this.lift * v * v;
      Q.setXYZ(n++, Math.sin(a) * r * 1.05 + S.x * v * v * .3, .005 - v * len * (1 - lift * .35) + S.y * v * .2, Math.cos(a) * r * .92 + S.z * v * v * .32 * back - lift * .04 + Math.sin(t * 5 + u * 14) * .01 * v * (1 + w)); }
    Q.needsUpdate = true; K.g.computeVertexNormals();
    const G = this.wing; G.mesh.visible = this.wingK > .02 && !this.noWing; if (!G.mesh.visible) return;
    const W = G.g.attributes.position, k = this.wingK; n = 0;
    for (let j = 0; j <= G.ny; j++) for (let i = 0; i <= G.nx; i++) { const u = i / G.nx * 2 - 1, v = j / G.ny, sp = (.12 + 1.18 * k), sc = 1 + Math.abs(Math.sin(u * 9.42)) * -.18 * v;
      W.setXYZ(n++, u * sp * (1 - v * .22), .3 + k * (.62 - u * u * .42) - v * .12 + Math.sin(t * 9 + u * 5 + v * 3) * .02 * v, -.13 - v * .85 * sc * (.3 + .7 * k) + u * u * -.12); }
    W.needsUpdate = true; G.g.computeVertexNormals();
  }
  // 디딘 발은 땅에 붙어 뒤로 밀리고, 뗀 발은 뒤로 접혔다가 무릎부터 앞으로 나온다
  gait(s, T) {
    const v = s.speed, m = a => mix3(v, a), f = cadence(v), duty = m([.57, .26, .2]), S = Math.min(.8, v * duty / f), mid = m([.0, -.075, -.1]), arm = this.carry || 0, run = smooth(2.3, 4.6, v), fast = smooth(5.6, 8.4, v), u0 = this.phase / 6.2832, cs = Math.cos, TAU = 6.2832, L1 = LEG[0], L2 = LEG[1], h0 = LEG[3], slope = this.slope || 0;
    const off = m([.42, .3, .25]), push = m([.7, 1, 1.15]), hit = m([-.2, .02, .12]);
    const ground = q => { const a = q < .5 ? hit * (1 - smooth(0, .22, q)) : push * smooth(off, 1.04, q) ** 1.2 + 0, th = q < off ? hit * (1 - smooth(0, .22, q)) : a, z = mid + S * (.5 - q); return [z + h0 * Math.sin(th) - BALL * cs(th) + BALL, th > 0 ? h0 * cs(th) + BALL * Math.sin(th) : h0 * cs(th) - .045 * Math.sin(th), th]; };
    const g1 = ground(1), g1b = ground(.97), g0 = ground(0), g0b = ground(.03), r = (1 - duty) / duty / .03;
    const K = [[0, ...g1], [.28, m([-.27, -.42, -.5]), m([.22, .42, .54]), m([.85, 1.45, 1.6])], [.56, m([.0, -.03, .0]), m([.165, .39, .48]), m([.35, .95, 1.1])], [.8, m([.24, .24, .31]), m([.16, .3, .38]), m([.0, .4, .45])], [1, ...g0]];
    const swing = q => { let i = 0; while (i < 3 && q > K[i + 1][0]) i++; const A = K[i], B = K[i + 1], w = B[0] - A[0], x = (q - A[0]) / w, o = []; for (let c = 1; c < 4; c++) { const ta = i ? (B[c] - K[i - 1][c]) / (B[0] - K[i - 1][0]) : (g1[c - 1] - g1b[c - 1]) * r * .6, tb = i < 3 ? (K[i + 2][c] - A[c]) / (K[i + 2][0] - A[0]) : (g0b[c - 1] - g0[c - 1]) * r * .6, x2 = x * x, x3 = x2 * x; o.push(A[c] * (2 * x3 - 3 * x2 + 1) + ta * w * (x3 - 2 * x2 + x) + B[c] * (3 * x2 - 2 * x3) + tb * w * (x3 - x2)); } return o; };
    const c1 = cs(TAU * (u0 - duty / 2)), c2 = cs(2 * TAU * (u0 - duty / 2)), str = cs(TAU * u0), bank = this.push || 0;
    const hy = m([.852, .828, .812]) + c2 * m([.012, -.03, -.034]) - Math.abs(slope) * .05, hz = m([0, .055, .085]), hx = m([.06, .31, .46]) + bank - c2 * .02 * run, yaw = -str * m([.1, .15, .2]), roll = c1 * m([.06, .06, .05]);
    T.hips = [hx, yaw, roll];
    for (const [n, k, o] of [['L', 1, 0], ['R', -1, .5]]) {
      const u = (((u0 + o) % 1) + 1) % 1, [z, y, pit] = u < duty ? ground(u / duty) : swing((u - duty) / (1 - duty));
      const fz = z - hz, fy = hy - LEG[2] + k * roll * .08 - y - z * slope, d = Math.max(.16, Math.min(Math.hypot(fz, fy), (L1 + L2) * .997)), c = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))), kn = Math.PI - Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2)))), th = -Math.atan2(fz, fy) - c;
      T['leg' + n] = [th - hx, -yaw * .9 + k * .06, -roll + k * m([.045, .035, .02])]; T['shin' + n] = [kn, 0, 0]; T['foot' + n] = [pit - th - kn - (u < duty ? slope * .8 : 0), 0, 0];
      const w = cs(TAU * (u - .04)), amp = m([.2, .46, .78]), lag = cs(TAU * (u - .13)), fw = -w; // 팔은 다리와 반대로
      T['arm' + n] = [-fw * amp + m([.06, .42, .4]), -k * (m([.12, .3, .4]) + fw * m([.04, .16, .2])), k * m([.17, .3, .32])]; T['fore' + n] = [-m([.34, 1.22, 1.5]) + lag * m([.1, .2, .26]), 0, 0];
    }
    const tw = m([.16, .27, .36]) * (1 - arm * .55) * cs(TAU * (u0 - .06)); T.chest = [m([.04, .2, .25]) + bank * .4 + cs(2 * TAU * (u0 - duty / 2 - .06)) * .04 * run, tw, -roll * 1.35]; T.head = [-(hx + T.chest[0]) * .66 + m([0, .02, .06]), -(yaw + tw) * .85, roll * .5];
    this.bob = { y: hy - m([.852, .828, .812]), s: cs(TAU * (u0 - .03)), run }; return { hy, hz };
  }
  // s: {mode, speed, vy, vel(로컬), rollT, land}
  update(dt, s) {
    this.t += dt; const t = this.t, T = {}, set = (n, x, y = 0, z = 0) => T[n] = [x, y, z], sin = Math.sin, run = Math.min(1, s.speed / 5), fast = Math.max(0, Math.min(1, (s.speed - 5.5) / 3));
    let hy = .9, hx = 0, hz = 0, k = 14; if (s.speed > .15) this.phase += dt * 6.2832 * cadence(s.speed); if (s.atk || s.mode !== 'ground' || s.speed <= .15) this.gk = 0;
    const br = sin(t * 1.9) * .02; this.acc = damp(this.acc || 0, Math.max(-14, Math.min(14, (s.speed - (this.sp0 ?? s.speed)) / Math.max(dt, .004))), 10, dt); this.sp0 = s.speed; this.push = this.acc * .012; this.slope = damp(this.slope || 0, s.slope || 0, 9, dt); this.bob = null;
    if (s.atk) {
      k = 38; const o = s.atk, q = o.lead ?? 1, a = Math.min(1, o.up * 1.1), g = 1 - a, w = Math.max(0, -o.step), st = Math.max(0, o.step), hx0 = o.lean * .32, pass = (1 - q * q) * g; hx = o.flip; hz = (st * .1 - w * .1 + o.lean * .05) * g;
      set('hips', hx0, (o.hipT ?? o.twist) * .42, o.roll); set('chest', o.lean * .62, o.twist * .62, o.roll * .5); set('head', -o.lean * .7, -o.twist * .8, -o.roll);
      // 발 디딜 자리를 먼저 정하고 무릎을 맞춘다. 앞뒤 발을 바꿀 때는 든 발이 한 걸음 지나간다
      const low = .845 - .2 * st - .12 * w - Math.max(0, o.lean) * .035 - .1 * pass, L1 = LEG[0], L2 = LEG[1];
      for (const [n, m, sw] of [['L', (1 + q) / 2, q > (this.q0 ?? q) ? 1 : 0], ['R', (1 - q) / 2, q < (this.q0 ?? q) ? 1 : 0]]) {
        const heel = (1 - m) * (.055 + .06 * st), fz = -.13 - .33 * st - .06 * w + m * (.29 + .64 * st + .2 * w) - hz, fy = low - LEG[2] - LEG[3] - heel - sw * pass * .11;
        let d = Math.min(Math.hypot(fz, fy), (L1 + L2) * .995); const c = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))), kn = Math.PI - Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2))));
        const th = -Math.atan2(fz, fy) - c, tuck = m > .5 ? [-1.55, 1.9] : [-.75, 1.7]; set('leg' + n, (th - hx0) * g + tuck[0] * a, 0, (n === 'L' ? 1 : -1) * .13 - o.roll * g); set('shin' + n, kn * g + tuck[1] * a); set('foot' + n, (heel * 4.5 + sw * pass * .4 - th - kn) * g + .5 * a);
      }
      this.q0 = q; const plant = low;
      if (o.whirl > .5 && a < .3) { // 회전: 다리를 벌리고 번갈아 디딘다. 엉덩이는 앞으로, 상체는 뒤로
        const s1 = sin(o.spin * .5), l = Math.max(0, s1), r = Math.max(0, -s1); hz = .1; set('hips', o.lean * .15, o.twist * .4, .07); set('chest', o.lean * .7, o.twist * .4, .05); set('head', -o.lean * .55, -.35);
        set('legL', -.42 - l * .5, .15, .3); set('shinL', .5 + l * .75); set('footL', l * .4); set('legR', -.3 - r * .5, -.15, -.32); set('shinR', .5 + r * .75); set('footR', r * .4);
      }
      set('armL', 0, 0, .3); set('armR', 0, 0, -.3); set('foreL', -.5); set('foreR', -.5); hy = o.whirl > .5 ? .815 - (.2 * st + .07 * w + Math.max(0, o.lean) * .05) * g : plant * g + .9 * a; this.lift = .2 + a * .5 + Math.min(.6, o.whirl || 0);
    } else if (s.mode === 'dash') { // 낮게 몸을 던져 미끄러진다
      k = 34; const e = 1 - s.rollT * .35; set('hips', .5 * e, -.32, -.08); set('chest', .3 * e, -.25); set('head', -.6 * e, .5); set('legL', -1.5 * e, 0, .1); set('shinL', 1.2 * e); set('footL', -.15); set('legR', .35 * e, 0, -.12); set('shinR', .75 * e); set('footR', .5); set('armL', .55, 0, .5); set('armR', .7, 0, -.3); set('foreL', -.55); set('foreR', -.25); hy = .9 - .2 * e; this.lift = .85;
    } else if (s.down) {
      k = 7; set('hips', .5, 0, 0); set('chest', .35); set('head', .55); set('legL', -1.75, 0, .1); set('shinL', 1.75); set('footL', .2); set('legR', -.35); set('shinR', 1.95); set('footR', .6); set('armL', -.3, 0, .15); set('armR', -.7, 0, -.1); set('foreL', -.4); set('foreR', -.5); hy = .5; this.lift = 0;
    } else if (s.mode === 'ground' && s.speed > .15) {
      this.gk = Math.min(1, (this.gk || 0) + dt / .2); k = this.gk < 1 ? 13 / (1.02 - this.gk) : 1e4; const G = this.gait(s, T); hy = G.hy; hz = G.hz; this.lift = run * .4 + fast * .4;
    } else if (s.mode === 'ground') {
      k = 9; set('hips', 0, .1, .02); set('chest', br, .05); set('head', -br, -.1 + sin(t * .5) * .12); set('armL', .08 + br, 0, .17); set('armR', -.05 - br, 0, -.2); set('foreL', -.22); set('foreR', -.3); set('legL', -.05, .15, .05); set('legR', .05, -.2, -.07); set('shinL', .06); set('shinR', .06); set('footL', 0); set('footR', -.08); hy = .895 + br * .2; this.lift = 0;
    } else if (s.mode === 'air') {
      const up = s.vy > 0; if (s.flip) { hx = s.flip; k = 24; const c = sin(Math.min(1, s.flip / 6.283) * Math.PI); set('hips', 0); set('chest', .55 * c); set('head', .3 * c); for (const n of 'LR') { const q = n === 'L' ? 1 : -1; set('leg' + n, -1.7 * c - .1); set('shin' + n, 1.9 * c + .3); set('foot' + n, .5); set('arm' + n, -.7 * c, 0, .5 * q); set('fore' + n, -1.2 * c); } this.lift = .4; } else { set('hips', up ? .12 : -.02); set('chest', up ? -.05 : .12); set('head', up ? -.1 : .15); set('legL', up ? -1 : -.45); set('shinL', up ? 1.3 : .6); set('legR', up ? .15 : .2); set('shinR', up ? .5 : .75); set('footL', .4); set('footR', .5); set('armL', up ? -.5 : -.3, 0, up ? .7 : 1.25); set('armR', up ? .5 : -.1, 0, up ? -.6 : -1.2); set('foreL', -.6); set('foreR', -.6); this.lift = up ? .1 : 1; }
    } else if (s.mode === 'climb') { // 벽 타기: 손과 발이 벽의 한 점을 짚고 버티는 동안 몸이 올라가고, 뗀 손발은 벽에서 떨어져 다음 자리로 뻗는다
      const c = s.climb, u = c.leap, M = c.man, mv = c.mv, W = c.w ?? .25, dy = c.y ?? 1, dx = -c.x, st = .58, F = x => x - Math.floor(x), step = p => { const q = F(p); if (q < st) return [1 - 2 * q / st, 0]; const e = (q - st) / (1 - st); return [2 * e * e * (3 - 2 * e) - 1, sin(e * Math.PI)]; }; k = M ? 16 : 18;
      const f = c.ph / 6.2832, G = this.grab ||= { L: V(), R: V(), l: V(), r: V(), k: 0 }, l0 = Math.hypot(dx, dy) || 1, ux = dx / l0 * mv, uy = dy / l0 * mv; let sway = 0; G.on = !M;
      for (const [n, q, o] of [['L', 1, 0], ['R', -1, .5]]) {
        const [h, a] = step(f + o), [g, b] = step(f + o + .5), rest = (1 - mv) * q; sway += q * h * mv * .5;
        G[n].set(q * .25 + ux * h * .26, 1.47 + rest * .13 + uy * h * .33 + u * .3, W + .01 - a * mv * .17); G[n.toLowerCase()].set(q * (.2 + .05 * b * mv) + ux * g * .24, .33 - rest * .12 + uy * g * .27 - u * .3, W - .07 - b * mv * .13);
        set('arm' + n, -2.3, 0, q * .4); set('fore' + n, -.8); set('leg' + n, -1.1 + u * .8, q * .4, q * .5); set('shin' + n, 1.4 - u); set('foot' + n, -.3); }
      set('hips', .1, sway * .1, -sway * .13); set('chest', .06 - u * .12, -sway * .2, sway * .17); set('head', -.42 - u * .15, -dx * .5 * mv + sway * .15, 0); hy = .84 + u * .06; hz = W - .36; this.lift = .2;
      if (M) { const w = sin(M * Math.PI); set('hips', .75 * w); set('chest', .4 * w); set('head', -.3); for (const [n, q] of [['L', 1], ['R', -1]]) { set('arm' + n, -1.7 + M * 1.7, 0, q * .25); set('fore' + n, -.5 * w); } set('legL', -1.7 * w); set('shinL', 1.8 * w); set('legR', -.5 * w); set('shinR', .9 * w); }
    } else if (s.mode === 'glide') {
      k = 7; const f = sin(t * 2.2) * .06; set('hips', .55 + f * .4); set('chest', .1); set('head', -.5); set('armL', -.35, 0, 2.15 + f); set('armR', -.35, 0, -2.15 - f); set('foreL', -.25); set('foreR', -.25); set('legL', .3 + f); set('legR', .42 - f); set('shinL', .35 + f); set('shinR', .6); set('footL', .7); set('footR', .7); this.lift = .9;
    } else if (s.mode === 'swim' && (s.deep || s.prone)) { // 물 위는 자유형, 물속은 평영. 멈추면 천천히 선헤엄
      const mag = Math.hypot(s.speed, s.deep ? s.vy : 0), go = this.sw = damp(this.sw || 0, mag > 1.1 ? 1 : 0, 5, dt), pi = Math.PI, ez = (a, b, x) => smooth(a, b, x); this.sph = (this.sph || 0) + dt * (s.deep ? 3.6 + Math.min(6, mag) * .42 : 3 + s.speed * .75); const w = this.sph, id = {}, sv = {}, I = (n, x, y = 0, z = 0) => id[n] = [x, y, z], A = (n, x, y = 0, z = 0) => sv[n] = [x, y, z]; let y1 = .9; k = 16;
      { const q = t * 2.1; I('hips', .16, 0, 0); I('chest', .08); I('head', -.16); for (const [n, m] of [['L', 1], ['R', -1]]) { I('arm' + n, -.75 + sin(q) * .16, m * .2, m * (.85 + Math.cos(q) * .25)); I('fore' + n, -.65 - Math.cos(q) * .2); I('leg' + n, -.4 + sin(q * 1.5 + m) * .34, 0, m * .12); I('shin' + n, .65 - sin(q * 1.5 + m - .9) * .4); I('foot' + n, .7); } }
      if (s.deep) { // 평영: 팔을 모아 뻗고 미끄러지다가, 양옆으로 물을 밀고, 다리를 접었다 찬다
        const f = w / 6.2832 % 1, pull = ez(.3, .56, f) * (1 - ez(.62, .84, f)), tuck = ez(.5, .7, f) * (1 - ez(.76, .9, f)), dir = mag > .3 ? Math.atan2(Math.max(0, s.speed), s.vy) : 1.4; this.sd = damp(this.sd ?? 1.4, dir, 6, dt);
        A('hips', Math.min(2.05, this.sd * .97) - pull * .14, 0, 0); A('chest', -.1 - pull * .14); A('head', -.62 - pull * .2);
        for (const [n, m] of [['L', 1], ['R', -1]]) { A('arm' + n, -2.98 + pull * 1.35, 0, m * (.06 + pull * (1 - tuck * .55) * 1.05)); A('fore' + n, -.06 - tuck * 1.75 - pull * .35); A('leg' + n, .1 - tuck * 1.15, m * tuck * .5, m * (.05 + tuck * .55 + ez(.76, .84, f) * (1 - ez(.86, .98, f)) * .4)); A('shin' + n, .1 + tuck * 1.75); A('foot' + n, .85 - tuck * 1.3); } }
      else { // 자유형: 한 팔이 물을 당기는 동안 다른 팔이 물 위로 넘어온다. 몸통이 좌우로 구른다
        const r = sin(w); A('hips', 1.44, r * .34, 0); A('chest', -.14, r * .2); A('head', -.62, -r * .3 - Math.max(0, -sin(w + .5)) * .35);
        for (const [n, m, o] of [['L', 1, 0], ['R', -1, pi]]) { let a = (w + o) % (2 * pi); if (a > pi) a -= 2 * pi; const rec = Math.max(0, sin(a)), kick = sin(w * 3 + o); A('arm' + n, a, 0, m * (.12 + rec * .5)); A('fore' + n, -rec * 1.25 - Math.max(0, -sin(a)) * .75); A('leg' + n, .1 + kick * .24, 0, m * .04); A('shin' + n, .18 - Math.min(0, sin(w * 3 + o - .8)) * .4); A('foot' + n, .95); } y1 = 1.04; }
      for (const n in sv) { const a = sv[n], b = id[n]; if (n[0] === 'a') { const P = this.pose[n]; P[0] += 6.28319 * Math.round((a[0] - P[0]) / 6.28319); } set(n, ...a.map((v, i) => v * go + b[i] * (1 - go))); if (n[0] === 'a' && go > .6) { T[n][0] = a[0]; k = 22; } } hy = .9 + (y1 - .9) * go; this.lift = .3 + go * .3;
    } else if (s.mode === 'swim') {
      const D = s.deep ? Math.min(1, s.speed / 3) : 0; set('hips', .3 + D * .85); set('chest', .05); set('head', -.3 - D * .55); const q = sin(t * 3.4); set('armL', -.9 + q * .3, 0, .7 + q * .5); set('armR', -.9 + q * .3, 0, -.7 - q * .5); set('foreL', -.4); set('foreR', -.4); set('legL', sin(t * 6) * .4); set('legR', -sin(t * 6) * .4); set('shinL', .4); set('shinR', .4); set('footL', .6); set('footR', .6); this.lift = .4;
    } else { // roll
      k = 26; hx = s.rollT * Math.PI * 2; hy = .52 + .38 * Math.abs(Math.cos(s.rollT * Math.PI)) ** 3; const c = sin(s.rollT * Math.PI); set('hips', 0); set('chest', .7 * c); set('head', .6 * c); for (const n of 'LR') { const q = n === 'L' ? 1 : -1; set('leg' + n, -1.9 * c); set('shin' + n, 2 * c); set('foot' + n, .3); set('arm' + n, -1 * c, 0, .3 * q); set('fore' + n, -1.5 * c); } this.lift = .3;
    }
    if (s.mode !== 'climb' && this.grab) this.grab.on = false; if (this.grab) this.grab.k = damp(this.grab.k, this.grab.on ? 1 : 0, this.grab.on ? 16 : 20, dt); if (s.mode !== 'swim') { this.sw = 0; for (const n of ['armL', 'armR']) if (Math.abs(this.pose[n][0]) > Math.PI) this.pose[n][0] -= 6.28319 * Math.round(this.pose[n][0] / 6.28319); }
    if (s.land > 0) { hy -= s.land * .17; for (const n of 'LR') { T['leg' + n][0] -= s.land * .6; T['shin' + n][0] += s.land * 1.1; } T.chest[0] += s.land * .3; }
    for (const n in T) { const a = this.pose[n], b = T[n]; for (let i = 0; i < 3; i++) a[i] = damp(a[i], b[i], k, dt); this.J[n].rotation.set(a[0] + (n === 'hips' ? hx : 0), a[1], a[2]); }
    this.J.hips.position.y = damp(this.J.hips.position.y, hy, Math.max(22, this.gk ? k : 0), dt);
    this.J.hips.position.z = damp(this.J.hips.position.z, hz, Math.max(26, this.gk ? k : 0), dt);
    this.wingK = damp(this.wingK, s.mode === 'glide' ? 1 : 0, s.mode === 'glide' ? 9 : 14, dt); this.J.sword.visible = true;
    // 머리카락 관성
    const tx = -s.vel.x * .055, tz = -Math.max(-2, s.vel.z) * .062, ty = Math.max(-.2, Math.min(.7, -s.vy * .05)) + (s.mode === 'glide' ? .15 : 0);
    const wh = s.atk?.whirl || 0; const st = Math.min(dt, .033); for (const [a, g] of [['x', wh ? tx * (1 - wh) - .38 * wh : tx], ['y', ty + wh * .5], ['z', wh ? tz * (1 - wh) - .62 * wh : tz]]) { this.sv[a] += ((g - this.swing[a]) * 70 - this.sv[a] * 10) * st; this.swing[a] += this.sv[a] * st; }
    this.swing.z = Math.min(.12, this.swing.z); this.soft(run);
    this.blink -= dt; if (this.blink < 0) this.blink = 1.8 + Math.random() * 3.5; this.faceMat.map = this.face[this.blink < .12 ? 1 : 0];
  }
}
function face(shut) { // 얼굴 그림
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = C.skin; x.fillRect(0, 0, 512, 512);
  for (const k of [-1, 1]) {
    x.save(); x.translate(256 + k * 92, 282); x.scale(k, 1);
    x.fillStyle = 'rgba(238,130,120,.28)'; x.beginPath(); x.ellipse(18, 62, 34, 15, 0, 0, 7); x.fill();
    if (!shut) {
      x.save(); x.beginPath(); x.moveTo(-42, 4); x.quadraticCurveTo(-26, -44, 14, -42); x.quadraticCurveTo(46, -36, 48, -6); x.quadraticCurveTo(38, 38, 2, 40); x.quadraticCurveTo(-32, 38, -42, 4); x.clip();
      x.fillStyle = '#fffaf8'; x.fillRect(-60, -60, 130, 120); const g = x.createLinearGradient(0, -40, 0, 40); g.addColorStop(0, '#4a0a1c'); g.addColorStop(.5, '#b81e38'); g.addColorStop(1, '#ff7a72'); x.fillStyle = g; x.beginPath(); x.ellipse(0, -2, 29, 40, 0, 0, 7); x.fill();
      x.fillStyle = '#2b0712'; x.beginPath(); x.ellipse(0, -4, 11, 17, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(40,8,24,.4)'; x.fillRect(-60, -50, 130, 22); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-11 * k, -17, 9, 11, 0, 0, 7); x.ellipse(12 * k, 16, 5, 6, 0, 0, 7); x.fill(); x.restore();
    }
    x.strokeStyle = '#1d1420'; x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 11; x.beginPath();
    if (shut) { x.moveTo(-40, 14); x.quadraticCurveTo(4, 34, 50, 8); } else { x.moveTo(-42, 2); x.quadraticCurveTo(-26, -45, 14, -43); x.quadraticCurveTo(46, -38, 58, -16); } x.stroke();
    x.lineWidth = 7; x.beginPath(); x.moveTo(-40, -66); x.quadraticCurveTo(8, -86, 54, -74); x.stroke(); x.restore();
  }
  x.strokeStyle = '#a8544e'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(238, 392); x.quadraticCurveTo(258, 400, 276, 388); x.stroke();
  x.fillStyle = '#e5a892'; x.beginPath(); x.ellipse(256, 344, 5, 4, 0, 0, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
