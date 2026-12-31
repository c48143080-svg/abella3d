// 스킬 단추 셋: 무기에 따라 그림이 바뀌고, 다시 쓸 때까지 남은 시간이 시계처럼 걷힌다
import { ULT, SHORT } from './ults.js';
import { WPN } from './moves.js';
const I = {
  gs: ['M3 17c8 1 15-5 15-15 6 8 1 20-9 19-3 0-5-2-6-4ZM2 10c5 1 8-3 8-8 4 5 1 11-4 11-2 0-3-1-4-3Z', 'M12 2v4.4a5.6 5.6 0 1 0 5.6 5.6H22A10 10 0 1 1 12 2Zm2-1 7 5.5-7 4ZM12 9.5a2.5 2.5 0 1 0 .01 0Z', 'M12 1a11 11 0 1 0 .01 0Zm0 2a9 9 0 1 1-.01 0ZM11 2h2v4h3v2h-2.3v9L12 22l-1.7-5V8H8V6h3Z'],
  axe: ['M3 2c4 6 5 13 1 20 7-6 7-14-1-20ZM10 1c4 7 5 14 1 22 7-7 7-16-1-22ZM17 2c4 6 5 13 1 20 7-6 7-14-1-20Z', 'M4 22 12 9.5l-2-2L14 2c5 1 9 6 8 12l-7-.5-1-2L6.5 23.5Z', 'M2 2h20l-2.5 3.5H4ZM5 7.5h15L17 11H7.5ZM8 13h9l-3 3.5h-4.5ZM11 18.5h4L11 24Z'],
  ham: ['M1 22 4.5 14 8 22ZM7 22 11.5 8 16 22ZM14 22l5-20 4 20Z', 'M4 3h16v8H4Zm6.5 8h3v11h-3Z', 'M8 9a7 7 0 1 0 7 7 7 7 0 0 0-7-7Zm4.5-1L23 1l-6 10.5ZM8 7l7-6-4 7ZM17 15l6-6-5 9Z'],
  hal: ['M1 15C3 6 11 2 22 3l-5 3 6 3-6 2 3 5-7-2c-1 5-6 7-12 7 4-2 5-4 4-6ZM12 7a1.2 1.2 0 1 0 .01 0Z', 'M1 13 10 4H7l8-3-3 8V6l-9 9ZM5 18l9-9h-3l8-3-3 8v-3l-9 9ZM10 22l8-8h-3l8-3-3 8v-3l-8 8Z', 'M14 1 4 14h6L7 23 20 9h-7Z'],
};
const $ = i => document.getElementById(i), last = {};
export function skillHud(C) {
  const w = C.wt, X = C.ex; if (last.w !== w) { last.w = w; [['bShort', SHORT[w].n, 0], ['bSkill', WPN[w].sk, 1], ['bUlt', ULT[w].n, 2]].forEach(([id, n, i]) => { const b = $(id); b.innerHTML = `<svg viewBox="0 0 24 24" fill-rule="evenodd"><path d="${I[w][i]}"/></svg><i></i>`; b.title = n; b.setAttribute('aria-label', n); }); $('bUlt').style.setProperty('--u', ULT[w].c[1]); $('bUlt').style.setProperty('--v', ULT[w].c[2]); last.a = last.b = last.c = null; }
  for (const [id, k] of [['bShort', 'short'], ['bSkill', 'skill'], ['bUlt', 'ult']]) { const l = C.M.lv(k); if (last['l' + k] !== l) { last['l' + k] = l; $(id).dataset.l = '◆'.repeat(l); } }
  for (const [k, id, t, m] of [['a', 'bShort', C.M.lv('short') > 3 && !(X.s2 > 0) ? 0 : C.M.lv('short') > 3 ? Math.min(X.scd, X.s2) : X.scd, X.scdM], ['b', 'bSkill', C.cool, C.coolM], ['c', 'bUlt', X.ucd, X.ucdM]]) { const n = Math.ceil(t), p = t > 0 ? Math.round(t / (m || t) * 60) : 0, key = n + '/' + p; if (last[k] === key) continue; const b = $(id); if (last[k] && !n) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } last[k] = key; b.style.setProperty('--p', p * 6 + 'deg'); b.lastElementChild.textContent = n || ''; b.classList.toggle('wait', n > 0); }
}
