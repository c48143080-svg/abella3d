// 균열 너머: 검은 만(rgrom). 심해 크라켄 그롬이 올라온 바위섬
import * as THREE from 'three';
import { outdoor, V, PI, ss, mix } from './zones.js';
import { limb, U } from './world.js';
import { kit } from './east.js';
import { BOAT } from './coast.js';
import { SEA } from './sea.js';
import { tent } from './tent.js';
import { riftGate } from './raid.js';
const { box, stick } = kit, sin = Math.sin, cos = Math.cos, clamp = THREE.MathUtils.clamp, AY = 3, RL = 30, B = [0, -15];
export function makeBay({ mist }) {
  const rgrom = outdoor({
    id: 'rgrom', seed: 613, name: '검은 만', lv: 'Lv.38~39', song: 'b_sea', R: 46, hide: 1, caus: .35, tone: [90, 100, 130], road: '#5a5a70', rock: ['#3c4058', '#2e3248'], moss: '#3a5a5a', mud: '#3a4050', water: ['#152a5a', '#7ac8e0'], view: 130, fog: .0088, glow: '#2a9aa8',
    sky: mist([['#1e2c5c', '#5c7a9c', '#d8f0ff', '#a0b8d8', '#50586e'], ['#2c2450', '#8a6884', '#ffc0a8', '#b898c0', '#58506a'], ['#0a1030', '#2c4468', '#a8d8ff', '#7894c8', '#343c56']], [.35, .5, 1]), sea: () => 1,
    base: (x, z, n) => { const d = Math.hypot(x, z) + (n(x * .12 + 9, z * .12) - .5) * 2.4, q = Math.hypot(x - B[0], z - B[1]); return mix(mix(AY - .9, AY + (n(x * .2, z * .2) - .5) * .14, ss(q, 5.4, 7.6)), -5.5, ss(d, RL + 2.4, RL + 7)); },
    gates: [], start: [0, 24, PI], ways: [[[900, 900], [901, 900]]], mesas: [], ponds: [], lake: [[...B, 5, AY + .14]],
    soil(c, q, x, z, h, n) { c.set('#4c5068').lerp(q.set('#6e7086'), clamp(n(x * .1, z * .1) * 1.8 - .4, 0, 1)); const v = n(x * .32, z * .32); if (v > .62) c.lerp(q.set('#33384e'), Math.min(1, (v - .62) * 8)); if (h < 1.6) c.lerp(q.set('#2c3a48'), .7); const r = Math.abs(Math.hypot(x, z) - 21); c.lerp(q.set('#8a86a0'), .35 * (1 - ss(r, .2, .9))); return .02; },
    notes: [{ x: 5.8, z: 28.4, bare: 2, portal: 1, name: '돌아가는 균열', text: [] }], foes: { grom: [[...B, 39]], gtent: [[8, 16, 39], [-14, 4, 39], [14, 4, 39]] }, minions: ['squid', ...B, 37], boss: { k: 'grom', name: '심해 크라켄 그롬', lv: '레이드', song: 'b_sea' }, chests: [], mines: 0, winds: [], keep: [[0, 0, RL]],
    make(X) { X.R = 46; const { S, F, T, L, rr, rnd, pick, paint, lump } = X, D = S.userData;
      // 웅덩이 둘레와 섬 가장자리의 젖은 바위
      const rock = (x, z, s, y = F(x, z), h = 1) => T.add(x, z, paint(lump(s, 2, .8).scale(1, rr(.6, 1.1) * h, rr(.7, 1)).rotateY(rnd() * 6).translate(x, y, z), pick(['#2e3248', '#383c54', '#2a3446']), pick(['#6a7090', '#5a6884', '#7a7694'])));
      for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283 + rr(-.08, .08), r = 7.4 + rr(-.3, .5); if (cos(a) > .25) continue; rock(B[0] + sin(a) * r, B[1] + cos(a) * r, rr(.5, 1.3), AY - .3); } for (let i = 0; i < 62; i++) { const a = i / 62 * 6.283, d = RL + rr(2.6, 5); if (Math.hypot(sin(a) * d - 6, cos(a) * d - 29) < 4.5) continue; rock(sin(a) * d, cos(a) * d, rr(.8, 2.2), rr(.6, 2.2)); }
      for (const [a, d, s, h] of [[.5, 58, 8, 3.2], [1.25, 50, 5, 4.4], [2.1, 62, 10, 2.6], [2.75, 54, 5.5, 4.8], [3.6, 60, 9, 3.4], [4.35, 50, 5, 3.6], [5.1, 64, 11, 2.4], [5.75, 52, 4.5, 4.4]]) { const x = sin(a) * d, z = cos(a) * d; for (let i = 0; i < 4; i++) { const k = i * 1.7; rock(x + sin(k) * s * .5 * (i > 0), z + cos(k) * s * .5 * (i > 0), s * (i ? rr(.35, .6) : .8), -1, h * (i ? rr(.5, .8) : 1)); } }
      // 끌려 들어간 배들
      const put = (g, x, y, z, ry, tilt, roll, s = 1) => T.add(x, z, ...g.map(e => e.scale(s, s, s).rotateX(tilt).rotateZ(roll).rotateY(ry).translate(x, y, z)));
      const hulk = (x, y, z, ry, tilt, roll, s, c) => { const g = BOAT.hull(10.2, 3.1, 4.4, c, { stern: 1, trim: '#8a785c', rail: 2.4 }); for (const [t, h, r] of [[1.2, 11, .26], [-3.6, 7, .2]]) { g.push(stick(V(0, 1.4, t), V(rr(-.8, .8), 3.4 + h, t), r, r * .5, '#5a4636', 7), stick(V(-2.6, 3.4 + h * .62, t + .1), V(2.6, 3.4 + h * .66, t + .1), .09, .09, '#6a5442', 5)); const f = []; for (let i = 0; i < 7; i++) { if (i === 3) continue; const a = -2.4 + i * .68, b = a + .68, l = 2 + sin(i * 2.2) * 1.1; f.push([a, 3.4 + h * .62, t + .16], [a, 3.4 + h * .62 - l, t + .5], [b, 3.4 + h * .62, t + .16], [b, 3.4 + h * .62, t + .16], [a, 3.4 + h * .62 - l, t + .5], [b, 3.4 + h * .62 - l * .8, t + .45]); } X.B.add(x, z, kit.tris(f, '#8a92a0', '#c8ccd8').scale(s, s, s).rotateX(tilt).rotateZ(roll).rotateY(ry).translate(x, y, z)); } put(g, x, y, z, ry, tilt, roll, s); };
      hulk(-40, .6, -20, .9, -.5, .3, 1.15, ['#3a4458', '#5a5048', '#443c40']); hulk(43, -1, -8, -1.2, .55, -.35, 1.05, ['#4a3a38', '#6a5a48', '#3e3a44']); hulk(20, -2.4, -52, 2.4, -.9, .1, 1.2, ['#3a3a48', '#54484a', '#3e3438']); hulk(-30, -1.6, 38, -.5, .35, .6, .9, ['#4a4458', '#5e5248', '#443c40']);
      // 바치던 흰 배들: 부서진 채 바위에 걸려 있다
      for (const [x, z, r, t] of [[-23, 13, .8, .5], [24, 10, 2.4, -.7], [-17, 23, 2, .9], [21, 20, 1, .4], [-27, -4, .3, -.6]]) put(BOAT.rowboat(X, x, z, r, { c: ['#dcdce8', '#f4f4fa', '#c8c8d8'], trim: '#a8a8bc', oar: 0 }), x, AY + .1, z, r, 0, t, 1.15);
      // 꺼진 등잔과 해바라기: 정원에서 떠내려온 것
      for (const [x, z, on] of [[-9, 26, 1], [12, 25, 0], [-25, 6, 0], [26, 2, 1], [-21, -13, 0], [22, -13, 0]]) { SEA.lamp(X, x, z, on ? '#ffd86a' : '#4a6a8a'); if (on) { const y = F(x, z); T.add(x, z, paint(limb(V(x + .5, y, z), V(x + .55, y + 1.3, z + .1), .035, .03, 5), '#4a7a3a', '#7aa84a'), paint(new THREE.CylinderGeometry(.15, .15, .06, 12).rotateX(PI / 2 - .3).translate(x + .55, y + 1.36, z + .16), '#6a4224')); for (let i = 0; i < 13; i++) { const a = i * .4833; L.add(x, z, paint(new THREE.ConeGeometry(.055, .24, 5).scale(1, 1, .3).translate(0, .24, 0).rotateZ(a).rotateX(-.3).translate(x + .55, y + 1.36, z + .16), '#e8a020', '#ffe070')); } } }
      for (const [x, z, r, s] of [[-26, 17, .6, 1.3], [27, -9, 2.2, 1.6]]) SEA.anchor(X, x, z, r, s, .5);
      // 바다에서 흔들리는 거대한 촉수
      D.tn = [[-37, -30, 24, 1.5], [-20, -43, 28, 1.7], [15, -42, 25, 1.5], [36, -31, 29, 1.8], [44, 12, 21, 1.3], [-45, 6, 23, 1.4], [30, 38, 18, 1.1], [-14, 47, 20, 1.2]].map(([x, z, l, r], i) => tent.prop(S, x, -3, z, Math.atan2(-x, -z) + (i % 3 - 1) * .5, l, r, ['#5a4a9e', '#4c4690', '#63509e'][i % 3], 1.5)); D.tb = [0, 1, 2, 3, 4, 5].map(i => { const a = (i - 2.5) * .62 + PI, x = B[0] + sin(a) * 5.4, z = B[1] + cos(a) * 5.4; return tent.prop(S, x, AY - 1.3, z, Math.atan2(sin(a), cos(a)) + PI, 8.5 + (i * 5 % 4), .62, '#5a4a9e', 1.7); });
      riftGate(X, 6, 29.2, PI + .2, S); },
    tick(X) { const D = X.S.userData, l = SEA.spray(X); return (dt, P) => { const t = U.time.value, f = D.boss, a = f && f.st === 'wind' ? 1 - f.t / f.tw : 0; D.tn.forEach((e, i) => { e.u.lean.value = -.25 + sin(t * .45 + i * 1.9) * .22; e.u.curl.value = 1.5 + sin(t * .6 + i * 2.3) * .8; }); D.tb.forEach((e, i) => { const k = f && f.hp <= 0 ? 0 : 1; e.k0 = (e.k0 ?? 1) + (k - (e.k0 ?? 1)) * Math.min(1, dt * 1.2); e.u.L.value = Math.max(.1, e.len * e.k0); e.u.lean.value = -.35 + sin(t * .8 + i * 1.7) * .16 - a * .25; e.u.curl.value = 1.7 + sin(t * .9 + i * 2.1) * .6 - a * 1.1; }); D.tn.forEach(e => { e.o.visible = !(f && f.hp <= 0) || (e.sink = (e.sink || 0) + dt * 6) < 30; e.o.position.y = -3 - (f && f.hp > 0 ? (e.sink = 0) : e.sink || 0); }); l(dt, P); const q = Math.hypot(P.x, P.z), M = RL + 2; if (q > M) { P.x *= M / q; P.z *= M / q; } }; }
  });
  return { rgrom };
}
