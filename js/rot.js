// 폰 가로·세로 전환: 전체 화면으로 바꾼 뒤 방향을 고정한다. 막힌 곳에서는 직접 돌리는 법을 알려 준다
const KEY = 'abella3d_rot', B = [document.getElementById('bRot'), document.getElementById('tRot')], tip = document.getElementById('rtip'), get = () => { try { return localStorage.getItem(KEY); } catch { return null; } }, put = v => { try { localStorage.setItem(KEY, v); } catch { } };
let on = 0, tm = 0; const wide = () => innerWidth > innerHeight, label = () => { for (const b of B) if (b) b.textContent = wide() ? '세로로' : '가로로'; }, say = t => { tip.textContent = t; tip.hidden = false; clearTimeout(tm); tm = setTimeout(() => { tip.hidden = true; }, 6000); }, full = () => document.fullscreenElement || document.webkitFullscreenElement;
const HELP = '이 화면에서는 버튼으로 돌릴 수 없어요. 폰의 자동 회전을 켜고 눕히면 가로로 바뀌어요.';
export async function turn(w, quiet) { // w: 1 가로, 0 세로
  put(w ? 'w' : 'h'); const O = screen.orientation; if (!w) { on = 0; try { O?.unlock?.(); } catch { } try { if (full()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch { } if (wide()) try { await O.lock('portrait'); } catch { } setTimeout(() => { if (wide() && !quiet) say('폰을 세우면 세로로 바뀌어요.'); }, 700); return; }
  try { const E = document.documentElement; if (!full()) await (E.requestFullscreen || E.webkitRequestFullscreen).call(E, { navigationUI: 'hide' }); await O.lock('landscape'); on = 1; } catch { on = 0; if (!wide()) { try { if (full()) await document.exitFullscreen(); } catch { } if (!quiet) say(HELP); } } label();
}
for (const b of B) b?.addEventListener('click', e => { e.stopPropagation(); b.blur(); turn(wide() ? 0 : 1); });
// 지난번에 가로로 했으면 시작할 때 다시 가로로
document.getElementById('go')?.addEventListener('click', () => { if (get() === 'w' && document.body.classList.contains('touch') && !wide()) turn(1, 1); });
document.addEventListener('fullscreenchange', () => { if (!full()) on = 0; setTimeout(() => { label(); dispatchEvent(new Event('resize')); }, 250); }); screen.orientation?.addEventListener?.('change', () => setTimeout(() => { label(); dispatchEvent(new Event('resize')); }, 250)); addEventListener('resize', label); label();
