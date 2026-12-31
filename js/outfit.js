// 칼리의 갑옷과 옷: 어깨 갑옷, 주름치마, 치마 갑옷, 털 망토(활공하면 날개로 펼쳐짐)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { surface, restUV } from './surface.js';
import { buildArmor, plateMat, uvCell } from './armor.js';
import { std } from './sword.js';
import { tint, toon, bodyMat, fineLine as lineMat } from './kali.js';
const C0 = { steel: '#4b4e60', light: '#98a5ba', dark: '#23212b', red: '#b92a3c', gold: '#d8ac55', cloak: '#d5d9e4', shade: '#8c94ab', lining: '#8f1f30', fur: '#f3f5fa', fur2: '#c9cfdd', band: '#7c869c', in: '#2f313e', out: '#454859', pa: '#2f2c39', pb: '#22202a' };
// 방어구마다 다른 겉모습. c: 천과 치마판 색, a: 몸에 두르는 판금, 없으면 수습 갑주
export const LOOKS = {
  none: { bare: 1, c: { pa: '#26232e', pb: '#1b1922', red: '#3a3644' } },
  // 수습 갑주: 가죽 코르셋에 강철 어깨. 붉은 안감 망토
  0: { cloak: { len: .86 }, fur: 1, sk: { n: 7 }, c: { steel: '#8d97aa', light: '#dfe6f2', dark: '#2a2630', red: '#a8293a', gold: '#d8ac55', in: '#4b5062', out: '#7e889c', band: '#c4ccda', rim: '#d5dbe6', rim2: '#a8293a', trim: '#8a2434' }, a: { corset: 3, style: 'layer', pads: 3, arm: 1, greave: .5, mat: [.88, .3], cell: { corset: 9 }, pal: { steel: '#8d97aa', deep: '#59617a', edge: '#d9e0ec', gold: '#b5303f', leather: '#2e2429', gem: '#e03048' } } },
  // 전사의 흉갑: 짐승 가죽 어깨 한쪽, 바느질한 가죽, 짧은 한쪽 망토
  1: { cloak: { len: .56, side: 1, torn: .12 }, sk: { n: 5, t0: .3, t1: .1, len: .15 }, c: { steel: '#7a5a40', light: '#c0a27a', dark: '#33241c', red: '#6d3a24', gold: '#c9a25a', cloak: '#7d3529', shade: '#4d211c', lining: '#3d2a24', in: '#4f3625', out: '#7a5538', band: '#b08c5e', rim: '#b99a6c', rim2: '#8d6b48', pa: '#3a2c26', pb: '#2a201c', trim: '#b99a6c' }, a: { corset: 4, style: ['pelt', 'layer'], pads: [4, 2], arm: 1, boot: 9, mat: [.25, .55], cell: { corset: 9, arm: 9, elbow: 0 }, pal: { steel: '#80583a', deep: '#573a28', edge: '#b99a6c', gold: '#cda65c', gem: '#d8602e' } } },
  // 강철 판금: 목 보호대가 솟은 정통 기사 갑옷, 긴 치마판
  2: { cloak: { len: .98, wide: 1.12 }, sk: { n: 6, t0: .1, t1: .06, len: .2, full: 1 }, c: { steel: '#c2cbd9', light: '#f2f6fc', dark: '#2b3550', red: '#3a5590', gold: '#dcc478', cloak: '#35508c', shade: '#1f3058', lining: '#c9d2e4', band: '#f2f6fc', in: '#8e9bb2', out: '#c2cbd9', rim: '#dcc478', rim2: '#f2f6fc', pa: '#33466e', pb: '#263558', trim: '#dcc478' }, a: { corset: 4, breast: 1, style: 'knight', pads: 3, arm: 1, greave: 1, mat: [.96, .17], pal: { steel: '#c2cbd9', deep: '#93a0b6', edge: '#f2f6fc', gold: '#dcc478', leather: '#2b3550', gem: '#4a8aff' } } },
  // 흑철 갑주: 깃털처럼 겹친 칼날 어깨, 찢어진 망토, 뾰족한 치마판
  3: { cloak: { len: 1, torn: .3 }, fur: 1, sk: { n: 9, t0: .75, t1: .6, len: .175 }, c: { steel: '#3c3946', light: '#8a859c', dark: '#17151b', red: '#a01c2c', gold: '#8d8798', cloak: '#29262f', shade: '#121015', lining: '#a01c2c', fur: '#3b3742', fur2: '#24212a', band: '#6d687a', in: '#25232c', out: '#403d4a', rim: '#b0202c', rim2: '#7a7488', pa: '#1f1c25', pb: '#151319', trim: '#a01c2c' }, a: { corset: 4, breast: 1, style: 'feather', pads: 5, arm: 2, greave: 1, mat: [.92, .24], cell: { corset: 0 }, pal: { steel: '#4a4757', deep: '#2b2933', edge: '#b9283a', gold: '#8d8798', leather: '#17151b', gem: '#ff2a40' } } },
  // 진홍 갑옷: 위로 뻗은 금빛 날개 어깨, 두 갈래 연미복 망토
  4: { cloak: { len: 1.04, split: 1, wide: .95 }, sk: { n: 5, t0: .5, t1: .35, len: .15, open: 1 }, c: { steel: '#b52a3e', light: '#ffb0a0', dark: '#2a1418', red: '#e0b050', gold: '#efc668', cloak: '#8e1d30', shade: '#560f1e', lining: '#f0e2c4', band: '#efc668', in: '#7c1c2a', out: '#b52a3e', rim: '#efc668', rim2: '#efc668', pa: '#f0e6d6', pb: '#cdbfa8', trim: '#efc668' }, a: { corset: 3, breast: 1, style: 'wing', pads: 4, arm: 1, greave: 1, mat: [.9, .2], pal: { steel: '#b52a3e', deep: '#7c1c2a', edge: '#efc668', gold: '#f4d07c', leather: '#2a1418', gem: '#fff0c8' } } },
  // 구리 사슬 흉갑: 비늘 몸통, 둥근 방패 어깨, 짧은 청록 망토
  cu: { cloak: { len: .5 }, sk: { n: 8, t0: .22, t1: .2, len: .165 }, c: { steel: '#c67b48', light: '#ffd8b0', dark: '#3a261c', red: '#5aa08a', gold: '#e8ac6a', band: '#ffd8b0', in: '#8a5230', out: '#c67b48', rim: '#5fb09a', rim2: '#ffd8b0', pa: '#3f5a50', pb: '#2c4039', cloak: '#3f8573', shade: '#234c42', lining: '#8a5230', trim: '#e8ac6a' }, a: { corset: 4, breast: 1, style: 'disc', pads: 2, arm: 1, boot: 7, mat: [.94, .26], cell: { corset: 7, breast: 7, back: 7 }, pal: { steel: '#c67b48', deep: '#94572f', edge: '#ffd8b0', gold: '#5fb09a', leather: '#3a261c', gem: '#5ae0be' } } },
  // 검댕 철갑: 각진 무쇠 상자 어깨, 망치 자국, 불씨 틈
  iron: { cloak: { len: .7, torn: .1 }, sk: { n: 4, t0: 0, t1: 0, len: .17, box: 1 }, c: { steel: '#5a5d68', light: '#aeb4c0', dark: '#1c1b1e', red: '#d8662a', gold: '#d8662a', cloak: '#403c3e', shade: '#211f21', lining: '#8a3a1c', band: '#8d93a2', in: '#3a3c45', out: '#5a5d68', rim: '#8d93a2', rim2: '#d8662a', pa: '#2a2729', pb: '#1d1b1d', trim: '#d8662a' }, a: { corset: 3, breast: 1, style: 'box', pads: 3, arm: 1, greave: 1, mat: [.86, .42], cell: { corset: 10, breast: 10, back: 10, arm: 10, greave: 10, thigh: 10 }, pal: { steel: '#5e616d', deep: '#3b3d47', edge: '#a4aab8', gold: '#8d93a2', leather: '#1c1b1e', gem: '#ff8a34' } } },
};
const metalMat = std({ metalness: .9, roughness: .3 }), metal2 = metalMat, furMat = surface('fur');
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
export class Outfit {
  constructor(vrm, id) {
    const o = this.o = LOOKS[id], C = this.C = { ...C0, ...o.c }; this.all = [];
    const at = n => { const g = new THREE.Group(); if (vrm.meta?.metaVersion === '0') g.rotation.y = PI; vrm.humanoid.getRawBoneNode(n).add(g); this.all.push(g); return g; };
    this.t = 0; this.k = 0; const parts = [];
    const add = (l, g, c, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], f) => { g.scale(...s).rotateX(r[0]).rotateY(r[1]).rotateZ(r[2]).translate(...p); l.push(tint(g, c, f)); };
    const put = (g, l) => { const m = mergeGeometries(l), a = new THREE.Mesh(m, metalMat), b = new THREE.Mesh(m, lineMat); a.castShadow = true; a.frustumCulled = b.frustumCulled = false; g.add(a, b); };
    if (o.a) this.tuck = buildArmor(vrm, at, o.a);
    // 어깨 갑옷: 세 장이 겹친 판
    if (o.pads) {
    for (const [n, k] of [['leftUpperArm', 1], ['rightUpperArm', -1]]) {
      const l = []; [[.018, .078, .012], [.062, .068, .004], [.1, .058, -.002]].forEach(([x, r, y], i) => {
        add(l, new THREE.SphereGeometry(r, 20, 10, 0, PI * 2, 0, 1.45), C.steel, [x * k, y, 0], [1, .86, 1.04], [0, 0, -.22 * k], (q, X, Y) => { if (Y > r * .62 + y) q.set(C.light); });
        add(l, new THREE.TorusGeometry(r * .995, .0062, 6, 28), C.red, [(x + .002) * k, y + r * .1, 0], [1, 1.04, 1], [PI / 2, 0, -.22 * k]);
      });
      put(at(n), l);
    }
    for (const n of ['leftLowerArm', 'rightLowerArm']) { const k = n[0] === 'l' ? 1 : -1, l = []; for (const x of [.05, .165]) add(l, new THREE.TorusGeometry(x < .1 ? .034 : .027, .0055, 6, 20), C.red, [x * k, 0, 0], [1, 1, 1], [0, PI / 2, 0]); put(at(n), l); }
    for (const n of ['leftUpperLeg', 'rightUpperLeg']) { const l = []; add(l, new THREE.TorusGeometry(.0655, .0055, 6, 24), C.red, [0, -.222, .003], [1, 1, 1], [PI / 2, 0, 0]); put(at(n), l); }
    }
    this.hips = at('hips'); if (!o.bare) {
    // 허리: 벨트, 버클, 치마 갑옷
    const h = [];
    add(h, new THREE.CylinderGeometry(.130, .141, .036, 32, 1, true), C.dark, [0, .012, .004], [1, 1, .74]); for (const y of [-.007, .031]) add(h, new THREE.TorusGeometry(.137, .0052, 6, 32), C.red, [0, y, .004], [1, .74, 1], [PI / 2, 0, 0]);
    add(h, new THREE.CylinderGeometry(.0185, .0225, .012, 8).rotateY(PI / 8).rotateX(PI / 2), C.gold, [0, .012, .108], [1, 1, 1]); add(h, new THREE.TorusGeometry(.0135, .0022, 8, 28), C.light, [0, .012, .115]); add(h, new THREE.SphereGeometry(.0115, 22, 14), C.red, [0, .012, .114], [1, 1, .55]); for (let i = 0; i < 8; i++) add(h, new THREE.SphereGeometry(.0021, 8, 6), C.light, [cos(i * PI / 4) * .0172, .012 + sin(i * PI / 4) * .0172, .1145]);
    { const m = mergeGeometries(h), a = new THREE.Mesh(m, metal2); a.castShadow = true; a.frustumCulled = false; this.hips.add(a); }
    }
    this.skirt = this.cloth(this.hips, 240, 4, (u, v, q) => q.set(v > .9 ? C.red : sin(u * PI * 48) > 0 ? C.pa : C.pb), THREE.DoubleSide); if (o.bare) return; this.plates();
    // 가슴: 털 깃, 브로치, 망토
    this.chest = at(vrm.humanoid.getRawBoneNode('upperChest') ? 'upperChest' : 'chest'); const f = [];
    if (o.fur) f.push(...furCollar(C));
    if (o.fur) { const m = mergeGeometries(f), a = new THREE.Mesh(m, furMat); a.castShadow = true; a.frustumCulled = false; this.chest.add(a); }
    if (!o.cloak) return; const br = []; for (const k of [-1, 1]) { add(br, new THREE.SphereGeometry(.0165, 24, 14), C.gold, [.062 * k, .07, .104], [1, 1, .42]); add(br, new THREE.TorusGeometry(.0158, .0024, 8, 30), C.gold, [.062 * k, .07, .1055]); add(br, new THREE.SphereGeometry(.0078, 18, 12), C.red, [.062 * k, .07, .1105], [1, 1, .5]); for (let i = 0; i < 6; i++) add(br, new THREE.SphereGeometry(.0019, 7, 5), C.light, [.062 * k + cos(i * PI / 3) * .0115, .07 + sin(i * PI / 3) * .0115, .1095]); } for (const [R, w] of [[.064, .0026], [.057, .0016]]) add(br, new THREE.TorusGeometry(R, w, 8, 40, PI), C.gold, [0, .068, .112], [1, .42, 1], [0, 0, PI]); add(br, new THREE.OctahedronGeometry(.011, 0), C.red, [0, .036, .118]); put(this.chest, br);
    const [om, im] = cloakMaps(C, o.cloak); this.cloak = this.cloth(this.chest, 38, 16, null, THREE.FrontSide, om);
    const g2 = this.cloak.g.clone(); g2.setAttribute('position', this.cloak.g.attributes.position);
    const lin = new THREE.Mesh(g2, surface('cloth', { side: THREE.BackSide, rest: 1, map: im, vertexColors: false, alphaTest: .5 })); lin.frustumCulled = false; this.chest.add(lin); this.lining = g2;
  }
  show(v) { for (const g of this.all) g.visible = v; }
  plates() { const C = this.C; // 겹쳐 두른 강철판. 치마와 같은 곡면 위에 얹혀 함께 움직인다
    const X = [-1, -.89, -.885, -.12, -.115, 0, .115, .12, .885, .89, 1], Yv = [0, .06, .065, .4, .7, .905, .91, 1], L = []; const Z = this.o.sk || {}, n = Z.n || 7; this.LEN = Z.len || .128;
    for (let t = 0; t < 2; t++) for (let i = 0; i < n; i++) { const c = (i + (t ? .5 : 0)) / n + (t ? 0 : 0), front = !t && i === 0; if (Z.open && !t && i === 0) continue; const W0 = .511 / n; L.push({ u: c, w: W0 * (t ? .95 : 1), v0: t ? .1 : -.02, v1: t ? 1.08 : Z.full ? .98 : front ? 1 : .74, off: t ? .006 : .02, tip: t ? Z.t0 ?? .3 : Z.t1 ?? (front ? .36 : .16), t }); }
    const pos = [], col = [], puv = [], idx = [], q = new THREE.Color(); this.pl = [];
    for (const p of L) { const b = pos.length / 3; Yv.forEach((y, j) => X.forEach((x, i) => { this.pl.push([p.u + x * p.w, p.v0 + (p.v1 - p.v0) * y * (1 - Math.abs(x) ** 1.15 * p.tip), p.off + (1 - Math.abs(x)) * .016 + (y > .85 ? .003 : 0)]); pos.push(0, 0, 0); puv.push(...uvCell(Math.abs(x) > .92 || y > .92 ? 0 : Z.box ? 10 : 6, x * .5 + .5, y)); const rim = Math.abs(x) > .887 || y > .907; q.set(rim ? p.t ? C.rim2 : C.rim : p.t ? C.in : C.out); col.push(q.r, q.g, q.b); if (i < X.length - 1 && j < Yv.length - 1) { const k = b + j * X.length + i; idx.push(k, k + X.length, k + 1, k + 1, k + X.length, k + X.length + 1); } })); }
    const g = this.pg = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('rp', new THREE.Float32BufferAttribute(this.pl.flatMap(([u, v, o]) => [u * .9, v * .13, o]), 3)); g.setIndex(idx); g.setAttribute('uv', new THREE.Float32BufferAttribute(puv, 2)); const m = new THREE.Mesh(g, plateMat(this.o.a?.mat)), o = new THREE.Mesh(g, lineMat); m.castShadow = true; m.frustumCulled = o.frustumCulled = false; this.hips.add(m, o);
  }
  color(g, nx, ny, f) { const o = [], q = new THREE.Color(); for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { f(i / nx, j / ny, q); o.push(q.r, q.g, q.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(o, 3)); }
  cloth(parent, nx, ny, f, side, map) { const g = restUV(new THREE.PlaneGeometry(1, 1, nx, ny), .9, ny > 5 ? .86 : .13); if (f) this.color(g, nx, ny, f); const m = new THREE.Mesh(g, surface('cloth', { side, rest: 1, ...(map ? { map, vertexColors: false, alphaTest: .5 } : {}) })); m.castShadow = true; m.frustumCulled = false; parent.add(m); return { g, nx, ny, m }; }
  update(dt, kali, speed) {
    this.t += dt; const t = this.t, S = kali.swing, k = kali.wingK, run = Math.min(1, speed / 6), J = kali.J;
    // 치마: 앞으로 든 다리만큼 밀려 나옴
    const legL = Math.max(0, -J.legL.rotation.x), legR = Math.max(0, -J.legR.rotation.x), bL = Math.max(0, J.legL.rotation.x), bR = Math.max(0, J.legR.rotation.x), K = this.skirt, P = K.g.attributes.position; let n = 0;
    const LEN = this.LEN || .128, surf = (u, v, off, pleat, A, i) => {
      const a = u * PI * 2, s = sin(a), c = cos(a), back = .5 - .5 * c, len = (pleat ? Math.min(LEN, .15) : LEN) + .022 * back, pl = pleat ? sin(u * PI * 48) * .0055 * v - .0075 * Math.min(1, v * 3) : 0, wl = Math.min(1, Math.max(0, .5 + s * .9)), wr = Math.min(1, Math.max(0, .5 - s * .9));
      const push = Math.max(0, c) * (wl * legL + wr * legR) * .12 * v - Math.max(0, -c) * (wl * bL + wr * bR) * .085 * v, fl = kali.lift * v * v * (pleat ? .025 : .026), R = off + pl + fl;
      A.setXYZ(i, s * (.139 + v * .046 + R) + S.x * v * v * .06, -.004 - v * len * (1 - kali.lift * .16 * v) + Math.abs(push) * .42, c * (.112 + v * .05 + R) + push + S.z * v * v * .05 * back + .002);
    };
    for (let j = 0; j <= K.ny; j++) for (let i = 0; i <= K.nx; i++) surf(i / K.nx, j / K.ny * 1.12, 0, 1, P, n++);
    if (this.pg) { const Q = this.pg.attributes.position; this.pl.forEach(([u, v, o], i) => surf(u, v, o, 0, Q, i)); Q.needsUpdate = true; this.pg.computeVertexNormals(); }
    P.needsUpdate = true; K.g.computeVertexNormals();
    // 망토 ↔ 날개
    if (!this.cloak) return; const O = this.o.cloak, CW = O.wide || 1, CLn = O.len || .86, G = this.cloak, W = G.g.attributes.position; n = 0; const e = k * k * (3 - 2 * k), bz = Math.max(-.62, S.z), hang = 1 - Math.min(.42, Math.hypot(S.x, bz) * .5);
    const gw = this.gw = (this.gw || 0) + ((kali.bob ? .45 + kali.bob.run * .55 : 0) - (this.gw || 0)) * (1 - Math.exp(-7 * dt)), ph = kali.phase, fl = Math.min(1, speed / 9); // 걸음에 맞춰 망토가 좌우로 쓸리고 물결친다
    for (let j = 0; j <= G.ny; j++) for (let i = 0; i <= G.nx; i++) {
      const u = 1 - i / G.nx * 2, v = j / G.ny, cu = O.side ? u * .52 - .42 : u, a = cu * (1.25 - .12 * v), fold = cos(u * 15 + sin(t * .7) * .3) * .034 * v, rx = (.148 + .06 * Math.min(1, v * 2.6) + v * .15) * (1 + (CW - 1) * v) + fold, rz = .092 + .115 * Math.min(1, v * 2.6) ** 1.3 + v * .05 + fold, wave = sin(t * (2 + run * 5) - v * 4.5 + u * 2.2) * (.008 + run * .03) * v;
      const x0 = sin(a) * rx + (O.split ? Math.sign(u) * v * v * .07 : 0) + S.x * v * v * .6 + gw * sin(ph - .6 - v * 1.9) * .1 * v ** 1.5 + gw * sin(ph * 2 - v * 5 + u * 3) * .014 * v, y0 = .098 - v * CLn * (1 - (1 - hang) * v) + S.y * v * v * .5 - u * u * .012, z0 = -cos(a) * rz + bz * v * v * .85 - .012 - wave - gw * (sin(ph * 2 - .5 - v * 3.4) * (.035 + fl * .03) * v + Math.max(0, sin(ph - .6 - v * 1.9) * u) * .07 * v * v);
      const x1 = u * 1.3 * (1 - v * .2), y1 = .74 - u * u * .42 - v * .1 + sin(t * 8 + u * 5 + v * 3) * .02 * v, z1 = -.1 - v * (.95 - .16 * Math.abs(sin(u * 7.8))) - u * u * .12;
      W.setXYZ(n++, x0 + (x1 - x0) * e, y0 + (y1 - y0) * e, z0 + (z1 - z0) * e);
    }
    W.needsUpdate = true; G.g.computeVertexNormals(); this.lining.setAttribute('normal', G.g.attributes.normal);
  }
}

// 털깃: 도톰한 바탕 위에 끝이 가늘게 휜 털 다발을 겹겹이 심는다. 법선은 바탕을 따라가서 부드럽게 물든다
function furCollar(C) {
  let sd = 3; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + R() * (b - a), out = [], c0 = new THREE.Color(C.fur), c1 = new THREE.Color(C.fur2).multiplyScalar(.72), q = new THREE.Color(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const mid = a => { const b = .5 - .5 * cos(a); return V(sin(a) * .118, .108 + b * .014 - (1 - b) * .012, cos(a) * (.09 + b * .008) + .012); }, thick = a => .03 + .008 * Math.abs(sin(a)) - .008 * Math.max(0, cos(a)), sur = (a, e, k = 1) => { const m = mid(a), o = V(sin(a), 0, cos(a)), n = o.multiplyScalar(cos(e)).add(V(0, sin(e), 0)); return [m.addScaledVector(n, thick(a) * k), n]; };
  const mk = (P, N, K, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); return g.toNonIndexed(); };
  { const P = [], N = [], K = [], I = [], A = 48, B = 12; for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const a = .52 + i / A * (2 * PI - 1.04), [p, n] = sur(a, j / B * 2 * PI, .82 * Math.min(1, Math.sin(i / A * PI) * 6 + .02)); P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); K.push(c1.r, c1.g, c1.b); if (i < A && j < B) { const k = i * (B + 1) + j; I.push(k, k + B + 1, k + 1, k + 1, k + B + 1, k + B + 2); } } out.push(mk(P, N, K, I)); }
  const P = [], N = [], K = [], I = []; const rows = 9, per = 46; for (let r = 0; r < rows; r++) for (let i = 0; i < per; i++) {
    const a = .5 + (i + (r % 2) / 2 + rr(-.3, .3)) / per * (2 * PI - 1), e = 1.75 - r / (rows - 1) * 2.75 + rr(-.12, .12), [p, n] = sur(a, e, .8), out_ = V(sin(a), 0, cos(a)), L = rr(.03, .046) * (1 - .15 * Math.abs(sin(a))), w = rr(.0052, .0082), side = V(cos(a), 0, -sin(a)), fl = n.clone().multiplyScalar(.75).add(V(0, -.55 - .2 * r / rows, 0)).addScaledVector(out_, .35).addScaledVector(side, rr(-.35, .35)).normalize(), cu = V(0, -1, 0).addScaledVector(side, rr(-.5, .5)), b0 = P.length / 3, S = 5;
    for (let s = 0; s <= S; s++) { const t = s / S, c = p.clone().addScaledVector(fl, L * t).addScaledVector(cu, L * .38 * t * t), ww = w * (s === S ? .04 : Math.sin(Math.min(1, t * .8 + .24) * PI) ** .7), up = n.clone().addScaledVector(fl, -n.dot(fl)).normalize(), sd2 = V().crossVectors(fl, up).normalize(), sh = .5 + .5 * t; q.copy(c1).lerp(c0, Math.min(1, t * 1.5)).multiplyScalar(.9 + .1 * ((i * 7 + r * 3) % 5) / 4);
      for (const [x, y, k] of [[-1, 0, .82], [0, .62, 1], [1, 0, .82]]) { P.push(c.x + sd2.x * x * ww + up.x * y * ww, c.y + sd2.y * x * ww + up.y * y * ww, c.z + sd2.z * x * ww + up.z * y * ww); const m = n.clone().addScaledVector(sd2, x * .55).addScaledVector(up, .3).normalize(); N.push(m.x, m.y, m.z); K.push(q.r * k, q.g * k, q.b * k); } if (s < S) for (const x of [0, 1]) { const k = b0 + s * 3 + x; I.push(k, k + 1, k + 3, k + 1, k + 4, k + 3); I.push(k, k + 3, k + 1, k + 1, k + 3, k + 4); } } }
  out.push(mk(P, N, K, I)); return out;
}
const crest = (x, cx, cy, s, c) => { x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = c; x.beginPath(); for (const p of [[0, 150], [13, 118], [13, -62], [46, -62], [52, -78], [13, -82], [10, -122], [0, -136], [-10, -122], [-13, -82], [-52, -78], [-46, -62], [-13, -62], [-13, 118]]) x.lineTo(...p); x.fill(); for (const k of [1, -1]) for (let i = 0; i < 5; i++) { x.save(); x.scale(k, 1); x.translate(24, -34 + i * 23); x.rotate(-.75 + i * .21); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(62 - i * 5, -24, 128 - i * 17, 0); x.quadraticCurveTo(62 - i * 5, 4, 0, 15); x.fill(); x.restore(); } x.restore(); };
function cloakMaps(C, O) { // 망토 겉·안 무늬: 테두리 자수, 문장, 찢긴 끝단
  let sd = 9; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, tear = Array.from({ length: 34 }, () => rnd()), mk = (a, b, em) => { const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.beginPath(); x.moveTo(0, 0); x.lineTo(1024, 0); for (let i = 33; i >= 0; i--) x.lineTo(i / 33 * 1024, 1024 - (O.torn || 0) * 1024 * (i % 2 ? tear[i] : tear[i] * .25)); x.closePath(); x.clip(); if (O.split) { x.beginPath(); x.moveTo(0, 0); x.lineTo(1024, 0); x.lineTo(1024, 1024); x.lineTo(560, 1024); x.lineTo(512, 420); x.lineTo(464, 1024); x.lineTo(0, 1024); x.clip(); }
    const g = x.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024); if (!O.split) crest(x, 512, 540, 1.35, em); else for (const k of [230, 794]) crest(x, k, 620, .8, em);
    x.strokeStyle = C.trim || C.gold; const B = (m, w) => { x.lineWidth = w; x.strokeRect(m, -80, 1024 - 2 * m, 1104 - m); }; if (!O.torn) { B(18, 26); B(52, 6); B(70, 3); for (let i = 0; i < 22; i++) { x.save(); x.translate(90 + i * 40.2, 988); x.rotate(PI / 4); x.fillStyle = x.strokeStyle; x.fillRect(-6, -6, 12, 12); x.restore(); } } else { for (const m of [16]) { x.lineWidth = 18; x.beginPath(); x.moveTo(m, 0); x.lineTo(m, 1024); x.moveTo(1024 - m, 0); x.lineTo(1024 - m, 1024); x.stroke(); } } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const mix = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString(); return [mk(C.cloak, C.shade, mix(C.cloak, C.trim || C.gold, .75)), mk(mix(C.lining, '#000', .3), C.lining, mix(C.lining, C.gold, .7))];
}
