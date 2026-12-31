// 채광·채집: 2D의 규칙(레벨, 성공 확률, 경험치, 풍부한 광맥, 뜻밖의 재료)을 들판에 심는다
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { height, slope, colliders, pathD, vx, vz } from './world.js';
import { tint, bodyMat, lineMat } from './kali.js';
import { surface } from './surface.js';
import { MAT, gchance, gneed } from './items.js';
const NM = { mine: '채광', herb: '채집' }, geo = {};
let sd = 77; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, s2 = new THREE.Vector2();
function model(k) { // 재료마다 다른 모습. 같은 종류도 세 가지 모양
  if (geo[k]) return geo[k]; const [key, v] = k.split('|'), m = MAT[key], L = [], add = (g, c, x, y, z, r = [0, 0, 0], s = [1, 1, 1]) => L.push(tint(g.scale(...s).rotateX(r[0]).rotateY(r[1]).rotateZ(r[2]).translate(x, y, z), c)), old = sd; sd = 1000 + key.charCodeAt(0) * 97 + key.charCodeAt(key.length - 1) * 31 + v * 511; const R = (a, b) => a + rnd() * (b - a);
  if (m.job === 'mine') { const gem = m.cat === 'gem', n = 3 + v % 2; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + R(0, .8), d = i ? R(.22, .42) : 0; add(new THREE.DodecahedronGeometry(i ? R(.17, .3) : R(.36, .46), 0), i % 2 ? '#6e6a78' : '#827d88', Math.sin(a) * d, i ? .1 : .2, Math.cos(a) * d, [R(0, 3), R(0, 3), 0], [1, R(.75, 1.1), 1]); }
    for (let i = 0; i < (gem ? 7 : 9); i++) { const a = i * 2.4 + v, d = R(.05, .36), h = gem ? R(.26, .56) : R(.09, .17); add(gem ? new THREE.CylinderGeometry(.018, R(.045, .075), h, 5) : new THREE.OctahedronGeometry(h, 0), m.c, Math.sin(a) * d, .3 + (gem ? h * .35 : R(-.04, .16)) - d * .35, Math.cos(a) * d, [Math.cos(a) * d * 1.7, 0, -Math.sin(a) * d * 1.7]); } }
  else { const fib = m.cat === 'fib', n = 5 + v * 2; for (let i = 0; i < 8; i++) { const a = i * .8 + v; add(new THREE.ConeGeometry(.055, R(.3, .5), 4).translate(0, .18, 0), i % 2 ? '#4c8c46' : '#6aa84f', Math.sin(a) * .07, 0, Math.cos(a) * .07, [Math.cos(a) * .85, 0, -Math.sin(a) * .85], [1, 1, .4]); }
    for (let i = 0; i < n; i++) { const a = i * 2.4 + v, d = R(.03, .24), h = fib ? R(.5, .85) : R(.28, .55), x = Math.sin(a) * d, z = Math.cos(a) * d; add(new THREE.CylinderGeometry(.009, .013, h, 4).translate(0, h / 2, 0), '#5a8a4a', x * .4, 0, z * .4, [z * .6, 0, -x * .6]); const X = x * .4 + x * .6 * h, Z = z * .4 + z * .6 * h;
      if (fib) for (let j = 0; j < 3; j++) add(new THREE.IcosahedronGeometry(R(.05, .085), 0), m.c, X + R(-.05, .05), h - j * .07, Z + R(-.05, .05)); else { for (let j = 0; j < 5; j++) { const b = j * 1.2566; add(new THREE.SphereGeometry(.043, 6, 4), m.c, X + Math.sin(b) * .055, h, Z + Math.cos(b) * .055, [0, 0, 0], [1, .5, 1]); } add(new THREE.SphereGeometry(.03, 6, 5), '#ffe9a0', X, h + .015, Z); } } }
  sd = old; return geo[k] = mergeGeometries(L);
}
function rest(job) { const k = 'x' + job; if (geo[k]) return geo[k]; const L = []; if (job === 'mine') for (let i = 0; i < 6; i++) L.push(tint(new THREE.DodecahedronGeometry(.07 + i % 3 * .03, 0).translate(Math.sin(i * 1.1) * .28, .04, Math.cos(i * 1.1) * .28), i % 2 ? '#6e6a78' : '#827d88')); else for (let i = 0; i < 5; i++) L.push(tint(new THREE.CylinderGeometry(.012, .016, .12, 4).translate(Math.sin(i * 1.3) * .1, .06, Math.cos(i * 1.3) * .1), '#7a9a5a')); return geo[k] = mergeGeometries(L); }
let mineMat; const twM = new THREE.SpriteMaterial({ color: '#fff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
export class Gather {
  constructor(scene, B, ui) {
    this.B = B; this.ui = ui; this.act = null; this.nodes = []; this.map = 'land'; mineMat = surface('metal'); { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 5 : 31; x.lineTo(32 + Math.sin(a) * r, 32 - Math.cos(a) * r); } x.fill(); twM.map = new THREE.CanvasTexture(c); }
    for (let i = 0, t = 0; i < 50 && t < 9000; t++) { const E = i >= 32, a = rnd() * 6.28, d = 12 + rnd() * 108, x = E ? 165 + rnd() * 215 : Math.sin(a) * d, z = E ? (rnd() - .5) * 120 : -18 + Math.cos(a) * d * .85, h = height(x, z), g = slope(x, z, s2).length(), job = i % 2 ? 'herb' : 'mine'; if (z > 84 || E && Math.hypot(x - 318, z + 6) < 22 || h < 1.2 || g > (job === 'mine' ? .95 : .6) || pathD(x, z) < 2.6 || colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1.3) || this.nodes.some(n => Math.hypot(n.p.x - x, n.p.z - z) < 11)) continue;
      this.plant(scene, x, z, job, i++, 'land'); }
  }
  plant(scene, x, z, job, i, map) { const n = { i, job, map, node: true, p: new THREE.Vector3(x, height(x, z), z), used: 0, till: 0, seq: 0, tall: 1.1 }; n.g = new THREE.Group(); n.g.position.copy(n.p); n.g.position.y -= .05; n.g.rotation.y = rnd() * 6; n.g.scale.setScalar(.85 + rnd() * .5); n.a = new THREE.Mesh(undefined, job === 'mine' ? mineMat : bodyMat); n.b = new THREE.Mesh(undefined, lineMat); n.a.castShadow = true; n.s = new THREE.Sprite(twM); n.g.add(n.a, n.b, n.s); scene.add(n.g); this.nodes.push(n); this.roll(n); }
  roll(n) { const r = Math.random, far = n.map !== 'land' || n.p.z < 5 || n.p.x > 160, t = r() < (far ? .55 : .12) ? 2 : 1, rare = r() < (far ? .34 : .2), k = (n.job === 'mine' ? rare ? 'gem' : 'ore' : rare ? 'fib' : 'herb') + ((t - 1) * 2 + (r() < .5 ? 0 : 1)); n.k = k; n.m = MAT[k]; n.rich = r() < .12; n.used = 0; n.till = 0; n.v = n.i % 3; this.look(n); }
  look(n) { const g = n.till ? rest(n.job) : model(n.k + '|' + n.v); n.a.geometry = n.b.geometry = g; n.s.visible = !n.till; }
  cap(n) { return n.rich ? 6 : 3; }
  open() { return this.nodes.filter(n => !n.till && n.map === this.map); }
  label(n) { const c = gchance(this.B, n.m); return `${n.rich ? '풍부한 ' : ''}${n.m.n} Lv.${n.m.lv} ${n.job === 'mine' ? '캐기' : '뜯기'}` + (c <= 0 ? ' (레벨 부족)' : ` (성공 ${c}%, ${this.cap(n) - n.used}번)`); }
  begin(n) { if (gchance(this.B, n.m) <= 0) return this.ui.say(`${NM[n.job]} Lv.${n.m.lv - 2}부터 도전할 수 있어요.`); this.act = { n, t: 0, hit: 0, d: 1.74 }; this.ui.start(n); }
  stop() { if (this.act) { this.act = null; this.ui.stop(); } }
  gain(job, v) { const J = this.B.gath[job]; if (J.lv >= 10) return; const f = J.xp >= gneed(J.lv); J.xp = Math.min(gneed(J.lv), J.xp + v); if (!f && J.xp >= gneed(J.lv)) this.ui.full(job); }
  finish() {
    const { n } = this.act, B = this.B, m = n.m, J = B.gath[n.job], up = this.ui, give = (k, q) => { B.mat[k] = (B.mat[k] || 0) + q; }; n.used++;
    if (Math.random() * 100 < gchance(B, m)) { const adv = Math.max(0, J.lv - m.lv); let q = 1 + (Math.random() < .35 ? 1 : 0) + (n.rich ? 1 : 0); const big = Math.random() < .05 + adv * .02; if (big) q *= 2; give(n.k, q); up.got(n, n.k, q, big); const df = J.lv - m.lv; this.gain(n.job, Math.round((df < 0 ? 10 - df * 6 : df === 0 ? 10 : df === 1 ? 5 : 2) * (m.rare ? 1.3 : 1))); if (!m.rare && Math.random() < .06) { const k = (n.job === 'mine' ? 'gem' : 'fib') + ((m.lv - 1) * 2 + (Math.random() < .5 ? 0 : 1)); give(k, 1); up.got(n, k, 1, true); } }
    else { up.fail(n); this.gain(n.job, 3); }
    B.save(); if (n.used >= this.cap(n)) { n.till = performance.now() + 5 * 60000; this.look(n); this.stop(); } else { this.act.t = 0; this.act.hit = 0; this.ui.start(n); }
  }
  update(dt, P, time) {
    for (const n of this.nodes) { if (n.map !== this.map) continue; const d = Math.hypot(P.x - n.p.x, P.z - n.p.z); n.g.visible = d < 75; if (d > 75) continue; n.b.visible = d < 24; n.a.castShadow = d < 28; if (n.till) { if (performance.now() > n.till && d > 9) this.roll(n); continue; } const p = (time * .6 + n.i * .37) % 1, w = Math.sin(p * 3.14); n.s.position.set(Math.sin(n.i * 2 + Math.floor(time * .6 + n.i * .37) * 2.4) * .3, .55 + p * .25, Math.cos(n.i * 3 + Math.floor(time * .6 + n.i * .37) * 1.7) * .3); n.s.scale.setScalar(w * (n.rich ? .5 : n.m.rare ? .38 : .26) * (1 + Math.min(1, d / 40))); }
    const a = this.act; if (a) { a.t += dt; const h = Math.floor(a.t / a.d * 3 + .24); if (h > a.hit) { a.hit = h; this.ui.hit(a.n); } if (a.t >= a.d) this.finish(); }
  }
}
