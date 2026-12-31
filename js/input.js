// 조작: 키보드·마우스와 터치
export const input = { x: 0, y: 0, jump: false, dash: false, dashHeld: false, atk: false, skill: false, short: false, ult: false, talk: false, lookX: 0, lookY: 0, zoom: 0, on: false };
const keys = new Set(), stick = { id: null, x: 0, y: 0 }, looks = new Map();
let pinch = 0, down = null;
export function setupInput(canvas) {
  const $ = i => document.getElementById(i);
  addEventListener('keydown', e => {
    if (!input.on || e.target.closest?.('button')&&e.code==='Enter') return;
    if (/^(Key[WASDCJEKFXVLU]|Arrow|Space|Shift)/.test(e.code)) e.preventDefault(); if (e.repeat) return; keys.add(e.code);
    if (e.code === 'Space') input.jump = true; if (/^Shift|KeyC/.test(e.code)) { input.dash = true; } if (e.code === 'KeyJ') input.atk = true; if (/KeyF|Enter/.test(e.code)) input.talk = true; if (/Key[EK]/.test(e.code)) input.skill = true; if (/Key[XL]/.test(e.code)) input.short = true; if (/Key[VU]/.test(e.code)) input.ult = true;
  });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); btn = false; });
  let btn = false;
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('wheel', e => { e.preventDefault(); input.zoom += Math.sign(e.deltaY) * .6; }, { passive: false });
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); looks.set(e.pointerId, [e.clientX, e.clientY]); down = e.pointerType === 'mouse' && e.button === 0 ? [e.clientX, e.clientY, performance.now()] : null; if (e.button === 2 && input.on) input.skill = true; pinch = 0; });
  canvas.addEventListener('pointermove', e => {
    const p = looks.get(e.pointerId); if (!p) return; const k = e.pointerType === 'touch' ? .0062 : .0042;
    if (looks.size === 1) { input.lookX += (e.clientX - p[0]) * k; input.lookY += (e.clientY - p[1]) * k; }
    p[0] = e.clientX; p[1] = e.clientY;
    if (looks.size === 2) { const [a, b] = [...looks.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) input.zoom -= (d - pinch) * .02; pinch = d; }
  });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => { if (down && n === 'pointerup' && performance.now() - down[2] < 260 && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 7) input.atk = true; down = null; looks.delete(e.pointerId); pinch = 0; });
  // 왼쪽 조이스틱
  const pad = $('pad'), nub = $('nub'), base = $('base'); let ox = 0, oy = 0;
  pad.addEventListener('pointerdown', e => { if (stick.id !== null) return; stick.id = e.pointerId; pad.setPointerCapture(e.pointerId); const r = pad.getBoundingClientRect(); ox = e.clientX; oy = e.clientY; base.style.left = ox - r.left + 'px'; base.style.top = oy - r.top + 'px'; });
  pad.addEventListener('pointermove', e => { if (e.pointerId !== stick.id) return; let x = e.clientX - ox, y = e.clientY - oy; const l = Math.hypot(x, y), m = 52; if (l > m) { x *= m / l; y *= m / l; } stick.x = x / m; stick.y = -y / m; nub.style.transform = `translate(${x}px,${y}px)`; });
  for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, e => { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; nub.style.transform = base.style.left = base.style.top = ''; });
  $('bJump').addEventListener('pointerdown', e => { e.preventDefault(); input.jump = true; });
  $('bDash').addEventListener('pointerdown', e => { e.preventDefault(); e.target.setPointerCapture(e.pointerId); input.dash = btn = true; });
  for (const n of ['pointerup', 'pointercancel']) $('bDash').addEventListener(n, () => btn = false);
  $('bAtk').addEventListener('pointerdown', e => { e.preventDefault(); input.atk = true; }); $('bSkill').addEventListener('pointerdown', e => { e.preventDefault(); input.skill = true; }); for (const [i, k] of [['bShort', 'short'], ['bUlt', 'ult']]) $(i).addEventListener('pointerdown', e => { e.preventDefault(); if (input.on) input[k] = true; });
  input.read = () => {
    const K = (...a) => a.some(k => keys.has(k)) ? 1 : 0; let x = K('KeyD', 'ArrowRight') - K('KeyA', 'ArrowLeft') + stick.x, y = K('KeyW', 'ArrowUp') - K('KeyS', 'ArrowDown') + stick.y;
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } input.x = l < .12 ? 0 : x; input.y = l < .12 ? 0 : y; input.dashHeld = btn || !!K('ShiftLeft', 'ShiftRight', 'KeyC');
  };
}
