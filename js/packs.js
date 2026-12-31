// 몬스터 무리: 2D처럼 비슷한 녀석끼리 모여 있고, 함께 돌아다니고, 하나가 알아채면 다 같이 덤빈다
import { height, slope, colliders, pads } from './world.js';
const SWARM = /slime|rat|imp|goblin|monkey|vsnake|gull|crab|mush|star|jelly|snail|crow|bee|fox|frog|moth|wisp|swolf|rspider|harpy|gale|kobold|puffer|seahorse|squid|urchin|cherub/, STILL = /^(plava|rafla|nepenth|kelpv)$/, HEAVY = /^(gshaman|nepenth|rafla|hmush|zmush|ram|mossent|golem|ghost|thsnake|rgolem|basil|hcrab|garg|flag|rknight|rotpil|meltman)$/;
const g2 = { x: 0, y: 0, set(a, b) { this.x = a; this.y = b; return this; } }, sin = Math.sin, cos = Math.cos;
// list: 몬스터 목록, make(k, x, z, i, lv): 모자란 자리를 채울 때, ok(x, z): 서도 되는 자리인지
export function packify(list, make, ok = () => true, { seed = 7, tight = 0, solo = 4 } = {}) {
  let sd = seed * 7919 + 17; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, dist = (a, b) => Math.hypot(a.home.x - b.home.x, a.home.z - b.home.z);
  const good = (x, z, y) => { const h = height(x, z); if (h < .55 || Math.abs(h - y) > 1.5 || !ok(x, z)) return false; slope(x, z, g2); if (Math.hypot(g2.x, g2.y) > .75) return false; for (const o of colliders) if (Math.hypot(x - o.x, z - o.z) < o.r + .75) return false; for (const o of pads) if (Math.hypot(x - o.x, z - o.z) < o.r * .5) return false; return true; };
  const pool = list.filter(f => f.home && !f.boss && !f.king && !f.minion && f.k !== 'kslime' && f.k !== 'king' && f.k !== 'gtent'), room = Math.round(pool.length * .8), packs = [], alone = []; let extra = 0;
  solo = Math.min(solo, Math.round(pool.length / 7)); const free = pool.slice().sort((a, b) => (HEAVY.test(b.k) ? 1 : 0) - (HEAVY.test(a.k) ? 1 : 0)); for (let i = 0; i < solo && free.length > 6; i++) alone.push(free.splice(3 + (rnd() * (free.length - 3) | 0), 1)[0]);
  const near = (x, z) => packs.some(p => Math.hypot(p.ax - x, p.az - z) < (tight ? 11 : 17));
  while (free.length) {
    let li = free.findIndex(f => !near(f.home.x, f.home.z)); const lead = free.splice(Math.max(0, li), 1)[0], lv = lead.lv || 1; let n = STILL.test(lead.k) ? 3 : SWARM.test(lead.k) && !HEAVY.test(lead.k) ? 4 + (rnd() * 3 | 0) : 3 + (rnd() * 2 | 0); if (lv < 4) n = Math.min(n, 3); else if (lv < 8) n = Math.min(n, 4);
    if (li < 0 && packs.length) { let b = packs[0]; for (const p of packs) if (Math.hypot(p.ax - lead.home.x, p.az - lead.home.z) < Math.hypot(b.ax - lead.home.x, b.az - lead.home.z)) b = p; if (b.m.length < (lv < 8 ? 4 : 6)) { b.m.push(lead); continue; } }
    const p = { ax: lead.home.x, az: lead.home.z, m: [lead], w: rnd() * 4, still: STILL.test(lead.k) }; p.cx = p.tx = p.ax; p.cz = p.tz = p.az; packs.push(p);
    // 같은 종류를 먼저 부르고, 가까이 있던 다른 종류는 둘까지만 낀다. 모자란 자리는 새로 채운다
    const call = (same, far, max) => { for (let c = 0; c < max && p.m.length < n;) { let bi = -1, bd = far; free.forEach((q, j) => { if (((q.vk || q.k) === (lead.vk || lead.k)) !== same || STILL.test(q.k) !== p.still || Math.abs((q.lv || 1) - lv) > 3) return; const d = dist(q, lead); if (d < bd) { bd = d; bi = j; } }); if (bi < 0) return; p.m.push(free.splice(bi, 1)[0]); c++; } };
    call(true, 40, 9); call(false, 24, 2); const base = p.m.slice(); for (let i = 0; p.m.length < n && extra < room; i++) { const heavy = HEAVY.test(lead.k) && !p.still, o = heavy ? base.find(q => !HEAVY.test(q.k)) || lead : lead, f = make(o.vk || o.k, p.ax, p.az, p.m.length + packs.length, Math.max(1, lv)); list.push(f); p.m.push(f); extra++; }
  }
  for (const f of alone) { const p = { ax: f.home.x, az: f.home.z, cx: f.home.x, cz: f.home.z, tx: f.home.x, tz: f.home.z, m: [f], w: rnd() * 4, still: STILL.test(f.k) }; packs.push(p); }
  for (const p of packs) { // 무리 가운데 둘레로 모은다
    const y = height(p.ax, p.az), R = (tight ? 2.5 : 3.1) + p.m.length * .22, at = [];
    p.m.forEach((f, i) => { let o = null; if (i || !good(p.ax, p.az, y)) for (let t = 0; t < 60 && !o; t++) { const a = rnd() * 6.283, r = R * (.42 + rnd() * .62) * (1 + t * .012), x = p.ax + sin(a) * r, z = p.az + cos(a) * r; if (good(x, z, y) && !at.some(q => Math.hypot(q[0] - sin(a) * r, q[1] - cos(a) * r) < 1.55)) o = [sin(a) * r, cos(a) * r]; } o ||= i ? [sin(i * 2.4) * 1.5, cos(i * 2.4) * 1.5] : [0, 0]; at.push(o); f.pk = p; f.po = o; f.home = { x: p.ax + o[0], z: p.az + o[1] }; f.p.x = f.home.x; f.p.z = f.home.z; f.p.y = height(f.p.x, f.p.z); }); p.good = good; }
  return packs;
}
export function packTick(packs, P, dt) {
  for (const p of packs) {
    const d = Math.hypot(P.x - p.cx, P.z - p.cz); if (d > 62) continue; let al = false; for (const f of p.m) if (f.hp > 0 && f.seen) { al = true; break; }
    if (al) { for (const f of p.m) if (f.hp > 0 && !f.seen && Math.hypot(P.x - f.p.x, P.z - f.p.z) < 17) f.seen = 1; }
    else if (!p.still && p.m.length > 1 && (p.w -= dt) < 0) { // 쉬었다가 다 같이 옮겨 간다
      if (p.go) { p.go = 0; p.w = 2 + Math.random() * 3.5; } else { const a = Math.random() * 6.283, r = 2 + Math.random() * 4.5, x = p.ax + sin(a) * r, z = p.az + cos(a) * r; if (p.good(x, z, height(p.cx, p.cz))) { p.tx = x; p.tz = z; p.go = 1; p.w = 6; } else p.w = .4; } }
    if (p.go && !al) { const x = p.tx - p.cx, z = p.tz - p.cz, l = Math.hypot(x, z), s = Math.min(l, .95 * dt); if (l < .1) p.go = 0; else { p.cx += x / l * s; p.cz += z / l * s; for (const f of p.m) { f.home.x = p.cx + f.po[0]; f.home.z = p.cz + f.po[1]; } } }
    if (d < 34) for (let i = 0; i < p.m.length; i++) for (let j = i + 1; j < p.m.length; j++) { const a = p.m[i], b = p.m[j]; if (a.hp <= 0 || b.hp <= 0 || a.air || b.air) continue; const x = b.p.x - a.p.x, z = b.p.z - a.p.z, l = Math.hypot(x, z), r = (a.r + b.r) * .95 + .12; if (l < r && l > .001) { const q = (r - l) / l * Math.min(1, dt * 7) * .5; if (!STILL.test(a.k)) { a.p.x -= x * q; a.p.z -= z * q; } if (!STILL.test(b.k)) { b.p.x += x * q; b.p.z += z * q; } } }
  }
}
