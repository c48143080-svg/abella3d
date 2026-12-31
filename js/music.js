// 배경음악: 2D 아벨라의 곡을 지역마다 이어서 튼다. 파일은 music 폴더에 있다
const VOL = { village: .3, mtown: .3, goblin: .34, b_rock: .4, b_beast: .4, catac: .32, cave: .28, swamp: .25 }; let on = true, want = null, cur = null, ready = false; const A = {}, bad = new Set();
const get = k => { if (!A[k]) { const a = A[k] = new Audio(`music/${k}.mp3`); a.loop = true; a.preload = 'auto'; a.volume = 0; a.addEventListener('error', () => { bad.add(k); if (cur === k) cur = null; }); } return A[k]; };
export const music = {
  get now() { return cur; }, bad,
  start() { ready = true; this.sync(); }, set(v) { on = v; this.sync(); },
  play(k) { if (k === want) return; want = k; this.sync(); },
  sync() { if (!ready || !want) return; if (on && !document.hidden && !bad.has(want)) { cur = want; const a = get(want); if (a.paused) a.play().catch(() => {}); } },
  tick(dt) { for (const k in A) { const a = A[k], t = on && k === want && !document.hidden ? VOL[k] || .34 : 0, v = a.volume; if (v !== t) a.volume = Math.max(0, Math.min(1, v + Math.sign(t - v) * Math.min(Math.abs(t - v), dt * .28))); if (!t && a.volume < .004 && !a.paused) { a.pause(); if (k !== want) a.currentTime = 0; } } }
};
document.addEventListener('visibilitychange', () => { if (document.hidden) for (const k in A) A[k].pause(); else music.sync(); });
