// 무기 느낌: 겉모습(강철·얼음·불…)마다 궤적 색과 무늬, 날리는 조각, 맞는 순간의 번쩍임, 휘두르고 때리는 소리가 다르다
import * as THREE from 'three';
import { U } from './world.js';
const PI = Math.PI, rr = (a, b) => a + Math.random() * (b - a), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// 바탕색, 본색, 뜨거운 가장자리, 무늬 번호
export const LOOK = {
  orb: { c: ['#7c0414', '#f8203a', '#fff2ec'], s: 0 }, ice: { c: ['#1a50d8', '#7ad8ff', '#f4fdff'], s: 1 }, fire: { c: ['#b81400', '#ff8a14', '#fff2a8'], s: 2 }, bolt: { c: ['#4a18e0', '#ffd000', '#fffbd0'], s: 3 },
  dark: { c: ['#0c0206', '#a80418', '#ff5a60'], s: 4 }, wind: { c: ['#06805a', '#6affb8', '#f2fff8'], s: 5 }, cu: { c: ['#8a2a00', '#ff8a28', '#fff0c8'], s: 6 }, iron: { c: ['#24242e', '#ff5a10', '#ffe0a0'], s: 7 },
};
const NZ = 'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}';
// 궤적: x 는 남은 수명(1 방금 → 0), y 는 손잡이 → 날 끝
export const trailMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: U.time, st: { value: 0 }, c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 c0,c1,c2;uniform float t,st;varying vec2 u;${NZ}
void main(){float x=u.x,y=u.y,a=pow(x,1.35)*smoothstep(0.,.65,y),m=smoothstep(.15,.75,y),hot=smoothstep(.8,1.08,y*.78+x*.34);vec3 c;
if(st<.5){float w=n(vec2(x*5.,y*17.));float ed=smoothstep(.0,.16,y-(1.-pow(x,.42))*.86);a=ed*pow(x,.55)*mix(.62+.38*w,1.,smoothstep(.45,.8,y));m=smoothstep(.55,.93,y+w*.12-(1.-x)*.12);hot=smoothstep(.86,.97,y+x*.05)*smoothstep(.12,.5,x);}
else if(st<1.5){vec2 g=vec2(x*9.,y*7.);vec2 i=floor(g),f=fract(g);float k=h(i+step(f.x+f.y,1.)*7.);a*=smoothstep(.15,.75,x+k*.55-.12);m=clamp(m*.6+k*.6,0.,1.);hot=max(hot,step(.9,k)*x);}
else if(st<2.5){float f=n(vec2(x*7.+t*5.,y*5.-t*3.))*.6+n(vec2(x*17.+t*9.,y*11.))*.4;a=smoothstep(.12,.42,x*1.25+f*.75-.62+y*.12)*smoothstep(0.,.35,y+f*.3-.1);m=clamp(x*.75+f*.65-.2,0.,1.);hot=smoothstep(.72,1.05,x*.7+y*.25+f*.3);}
else if(st<3.5){float z=0.;for(int i=0;i<3;i++){float e=float(i);float w=.28+e*.27+(n(vec2(x*11.+e*9.,floor(t*22.)+e))-.5)*.42;z+=smoothstep(.07,.0,abs(y-w))+smoothstep(.2,.0,abs(y-w))*.45;}a=pow(x,.8)*(z*1.1+smoothstep(.8,1.,y)*.9+.34*smoothstep(0.,.5,y));m=clamp(z*1.3+smoothstep(.75,.95,y),0.,1.);hot=smoothstep(1.05,1.5,z)*x;}
else if(st<4.5){float f=n(vec2(x*5.+t*2.,y*4.))*.6+n(vec2(x*13.,y*9.-t*4.))*.4;a=smoothstep(.1,.5,x*1.1+f*.7-.4)*smoothstep(.0,.4,y);m=smoothstep(.62,.95,y+f*.18-.1);hot=smoothstep(.93,1.06,y+x*.09);}
else if(st<5.5){float s=pow(.5+.5*sin(y*34.+sin(x*7.+t*6.)*1.6),2.5);a=pow(x,.95)*smoothstep(.05,.5,y)*(.22+.85*s);m=.35+.65*s;}
else if(st<6.5){float l=.85+.15*sin(y*30.);a=pow(x,.8)*smoothstep(0.,.4,y)*l;hot=smoothstep(.93,1.1,y*.78+x*.34);}
else{float f=n(vec2(x*16.,y*13.));a=pow(x,.75)*smoothstep(0.,.4,y);m=smoothstep(.6,.85,y+f*.3-.12);hot=max(smoothstep(.98,1.12,y*.78+x*.34),step(.8,f)*step(.3,y)*x);}
c=mix(c0,c1,m);if(st>5.5&&st<6.5)c=mix(vec3(.02,.42,.34),c,smoothstep(.12,.5,y));c=mix(c,c2,clamp(hot,0.,1.));gl_FragColor=vec4(c,clamp(a*1.08,0.,1.));
#include <colorspace_fragment>
}` });

export class Feel {
  constructor(C, scene) {
    this.C = C; this.scene = scene; this.look = 'orb'; this.L = LOOK.orb; this.vt = 0; this.voice = []; const g = new THREE.PlaneGeometry(2, 2);
    this.fl = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, w: { value: 0 }, sd: { value: 0 }, c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() } }, vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float k,w,sd;uniform vec3 c0,c1,c2;varying vec2 q;${NZ}
void main(){float r=length(q),an=atan(q.y,q.x),e=1.-pow(1.-k,3.),f=1.-k,a=0.,b=0.;
if(w<.5){float L=.45+.55*e;float th=.17*f*f;for(int i=0;i<2;i++){float s=float(i);vec2 p=i==0?q:mat2(.42,-.907,.907,.42)*q*1.5;float d=abs(p.y)/max(.002,th*pow(max(0.,1.-abs(p.x)/L),.8)*(1.-s*.45));a=max(a,smoothstep(1.,.75,d)*step(abs(p.x),L));b=max(b,smoothstep(.55,.2,d)*step(abs(p.x),L));}}
else if(w<1.5){float y=pow(abs(cos(an*4.+sd)),7.)*.55+pow(abs(cos(an*7.+sd*2.)),13.)*.45;float R=(.32+.68*y)*(.45+.55*e);a=smoothstep(R,R-.12,r)*step(.35*e*e,r+.0)*f*1.6;b=smoothstep(R*.55,R*.3,r)*f*1.4;}
else{float L=.35+.65*e;float th=.1*f;float d=abs(q.y)/max(.002,th*pow(max(0.,1.-abs(q.x)/L),.6));a=smoothstep(1.,.7,d)*step(abs(q.x),L);b=smoothstep(.6,.2,d)*step(abs(q.x),L);vec2 p=(q+vec2(.15,0.))*vec2(2.6,1.);float rr=length(p);a=max(a,smoothstep(.07,.0,abs(rr-e*.62))*f);}
float R2=e*.92;float ri=smoothstep(.09*f+.01,0.,abs(r-R2))*f*f*(w>1.5?0.:.9);a=max(a,ri);vec3 c=mix(mix(c0,c1,smoothstep(.0,.6,a)),c2,clamp(b,0.,1.));gl_FragColor=vec4(c,clamp(a,0.,1.));
#include <colorspace_fragment>
}` })); m.visible = false; m.frustumCulled = false; m.renderOrder = 5; scene.add(m); return { m, t: 1 }; }); this.i = 0;
  }
  wear(k) { const l = (k || 'orb').split(':')[0]; this.look = LOOK[l] ? l : 'orb'; this.L = LOOK[this.look]; const u = this.C.trail.m.material.uniforms; ['c0', 'c1', 'c2'].forEach((n, i) => u[n].value.set(this.L.c[i])); u.st.value = this.L.s; }
  get two() { return this.L.c; }
  paint(u) { ['c0', 'c1', 'c2'].forEach((n, i) => u[n]?.value.set(this.L.c[i])); }
  // 휘두를 때 날 끝에서 떨어지는 조각
  mote(a, b, dt) {
    const s = this.L.s, fx = this.C.fx, q = ({ 0: 10, 1: 34, 2: 60, 3: 44, 4: 40, 5: 34, 6: 22, 7: 46 })[s] * dt; if (Math.random() > q) return; const f = rr(.55, 1), x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f, z = a.z + (b.z - a.z) * f, S = (vx, vy, vz, sz, t, g, c) => fx.emit(fx.star, { x, y, z, vx, vy, vz, s: sz, t, g, dir: 1 }, c), c = this.L.c;
    if (s === 2) { S(rr(-.6, .6), rr(1.5, 3.6), rr(-.6, .6), rr(.4, .9), rr(.25, .5), -2, Math.random() < .5 ? '#ffb030' : '#ff5a10'); if (Math.random() < .25) fx.emit(fx.puff, { x, y, z, vx: 0, vy: 1.4, vz: 0, s: rr(.5, 1), t: .35, g: 0, soft: 1 }, '#ff7a20'); }
    else if (s === 1) { if (Math.random() < .45) fx.emit(fx.rock, { x, y, z, vx: rr(-1, 1), vy: rr(0, 1.4), vz: rr(-1, 1), s: rr(.12, .28), t: rr(.3, .55), g: 9, spin: rr(-9, 9) }, '#d8f6ff'); else S(rr(-.5, .5), rr(-.6, .3), rr(-.5, .5), rr(.3, .6), .35, 0, '#ffffff'); }
    else if (s === 3) S(rr(-7, 7), rr(-5, 7), rr(-7, 7), rr(.8, 1.7), rr(.06, .13), 0, Math.random() < .7 ? '#ffe84a' : '#b8a0ff'); else if (s === 4) fx.emit(fx.puff, { x, y, z, vx: rr(-.5, .5), vy: rr(.3, 1.2), vz: rr(-.5, .5), s: rr(.6, 1.3), t: rr(.25, .45), g: 0, soft: 1 }, Math.random() < .6 ? '#1a0408' : '#8a0818');
    else if (s === 5) S(rr(-3, 3), rr(-.4, 1.6), rr(-3, 3), rr(.7, 1.4), rr(.15, .3), 0, Math.random() < .5 ? '#c8ffe4' : '#5af0a8'); else S(rr(-2, 2), rr(.4, 2.6), rr(-2, 2), rr(.3, .7), rr(.2, .4), 11, s === 7 ? (Math.random() < .5 ? '#ffb040' : '#ff5a10') : c[1]);
  }
  // 맞는 순간
  hit(s, o) {
    const C = this.C, fx = C.fx, W = o.body ? 'ham' : C.wt, st = this.L.s, c = this.L.c, y = s.hh ? s.hh * .62 : s.r * .8, dx = o.dx, dz = o.dz, x = s.p.x - dx * s.r * .5, Y = s.p.y + y, z = s.p.z - dz * s.r * .5, big = o.crit || o.kill || o.heavy;
    if (!o.quiet) {
      const q = this.fl[this.i = (this.i + 1) % 9], u = q.m.material.uniforms, cam = C.ui.camera; q.t = 0; q.T = big ? .26 : .19; q.sz = (W === 'ham' ? 1.6 : W === 'hal' ? 1.85 : W === 'gs' ? 1.75 : 1.7) * (o.crit ? 1.45 : big ? 1.25 : 1) * Math.min(2.2, .75 + s.r * .6); u.w.value = W === 'ham' ? 1 : W === 'hal' ? 2 : 0; u.sd.value = rr(0, 6); this.paint(u); if (o.crit) { u.c0.value.set('#ff7a00'); u.c1.value.set('#ffd84a'); } q.m.position.set(x, Y, z); const to = cam.position.clone().sub(q.m.position).normalize(); q.m.position.addScaledVector(to, .35 + s.r * .5); q.a = W === 'hal' ? null : W === 'ham' ? rr(0, 6) : (this.flip = !this.flip) ? rr(.35, .85) : rr(-.85, -.35); q.d = V(dx, 0, dz); q.m.visible = true;
      const n = big ? 9 : 5, E = (P, vx, vy, vz, sz, t, g, k, e) => fx.emit(P, { x, y: Y, z, vx, vy, vz, s: sz, t, g, ...e }, k); for (let i = 0; i < n; i++) { const a = rr(0, 6.28), v = rr(2, 6), vx = Math.cos(a) * v + dx * 3, vz = Math.sin(a) * v + dz * 3; if (st === 1) E(fx.rock, vx * .7, rr(2, 5), vz * .7, rr(.2, .5), rr(.35, .6), 15, i % 2 ? '#e8fbff' : '#8adcff', { spin: rr(-12, 12) }); else if (st === 2) { E(fx.star, vx * .5, rr(2, 6), vz * .5, rr(.6, 1.3), rr(.25, .5), -1, i % 2 ? '#ffb030' : '#ff5210', { dir: 1 }); if (i < 3) E(fx.puff, vx * .2, rr(1, 2), vz * .2, rr(1, 1.8), .3, 0, '#ff8a28', { soft: 1 }); } else if (st === 3) E(fx.star, vx * 2.4, rr(-6, 9), vz * 2.4, rr(1.4, 2.8), rr(.07, .15), 0, i % 3 ? '#ffec5a' : '#c8b0ff', { dir: 1 }); else if (st === 4) E(fx.puff, vx * .5, rr(.5, 2), vz * .5, rr(1, 2), rr(.25, .45), 0, i % 2 ? '#14040a' : '#a00a20', { soft: 1 }); else if (st === 5) E(fx.star, -Math.sin(a) * 6 + dx * 3, rr(-1, 3), Math.cos(a) * 6 + dz * 3, rr(1, 2), rr(.14, .26), 0, i % 2 ? '#d8ffec' : '#4af0a0', { dir: 1 }); else E(fx.star, vx, rr(1, 5), vz, rr(.5, 1.1), rr(.25, .5), 14, st === 7 ? (i % 2 ? '#ffc050' : '#ff5a10') : st === 6 ? '#ffc070' : i % 2 ? '#ffffff' : '#ffc8b8', { dir: 1 }); }
      if (o.crit) C.kick = Math.max(C.kick, .9); if (document.body.classList.contains('touch') && performance.now() - this.vt > 90) { this.vt = performance.now(); try { navigator.vibrate?.(o.crit ? 26 : big ? 20 : 9); } catch {} }
    }
    if (!o.mute) this.thump(s, o, big);
  }
  update(raw) { const cam = this.C.ui.camera; for (const q of this.fl) if (q.m.visible) { q.t += raw / q.T; if (q.t >= 1) { q.m.visible = false; continue; } q.m.material.uniforms.k.value = q.t; q.m.scale.setScalar(q.sz * (.8 + .35 * q.t)); q.m.quaternion.copy(cam.quaternion); let a = q.a; if (a === null) { const v = q.d.clone().transformDirection(cam.matrixWorldInverse); a = Math.hypot(v.x, v.y) < .25 ? .9 : Math.atan2(v.y, v.x); } q.m.rotateZ(a); } }

  // ---------- 소리 ----------
  // 낮게 깔리는 바람, 날이 우는 소리, 재질의 꼬리를 겹친다
  kit(vol = 1) {
    const B = this.bus?.(); if (!B) return null; const { ac, noise, out, room } = B, t = ac.currentTime, g = ac.createGain(); g.gain.value = vol; g.connect(out); if (room) g.connect(room); const env = (p, v, a, d, at) => { p.setValueAtTime(.0001, t + at); p.exponentialRampToValueAtTime(Math.max(.0002, v), t + at + a); p.exponentialRampToValueAtTime(.0001, t + at + d); };
    return { nz: (fs, d, v, q = 1, o = {}) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), e = ac.createGain(), at = o.at || 0; s.buffer = noise; f.type = o.type || 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(fs[0], t + at); fs.slice(1).forEach((h, i) => f.frequency.exponentialRampToValueAtTime(h, t + at + d * (i + 1) / (fs.length - 1))); env(e.gain, v, d * (o.a ?? .3), d, at); s.connect(f).connect(e).connect(g); s.start(t + at, Math.random() * .4, d + .02); },
      tn: (f0, f1, d, v, o = {}) => { const s = ac.createOscillator(), e = ac.createGain(), at = o.at || 0; s.type = o.type || 'sine'; s.frequency.setValueAtTime(f0, t + at); s.frequency.exponentialRampToValueAtTime(f1, t + at + d); env(e.gain, v, o.a ?? .004, d, at); s.connect(e).connect(g); s.start(t + at); s.stop(t + at + d + .02); } };
  }
  swing(pow = 1, p = 1) { // pow 1 보통, 1.4 마무리
    const k = this.kit(.9), W = this.C.wt, s = this.L.s; if (!k) return; p *= rr(.94, 1.06) / (pow > 1.2 ? 1.18 : 1); const v = .8 + pow * .25, F = a => a.map(f => f * p), d = pow > 1.2 ? 1.25 : 1;
    if (W === 'gs') { k.nz(F([180, 900, 1500, 420]), .3 * d, .5 * v, 1.1, { a: .5 }); k.nz(F([1400, 4600, 2000]), .2 * d, .12 * v, 2.2, { a: .5, at: .03 }); k.tn(110 * p, 52 * p, .24, .2 * v, { a: .06 }); }
    if (W === 'axe') { k.nz(F([140, 620, 1050, 240]), .32 * d, .62 * v, 1.4, { a: .55 }); k.nz(F([700, 2400, 900]), .16, .14 * v, 2.5, { a: .5, at: .06 }); k.tn(92 * p, 44 * p, .28, .3 * v, { a: .08 }); }
    if (W === 'ham') { k.nz(F([80, 300, 520, 110]), .42 * d, .95 * v, 1.2, { a: .6 }); k.tn(64 * p, 34 * p, .4, .42 * v, { a: .12 }); k.nz(F([400, 1100, 500]), .24, .1 * v, 1.5, { a: .6, at: .06 }); }
    if (W === 'hal') { k.nz(F([700, 2600, 5200, 1500]), .19 * d, .36 * v, 1.8, { a: .4 }); k.nz(F([260, 900, 400]), .22 * d, .26 * v, 1.2, { a: .4 }); }
    if (s === 0) k.tn(2350 * p, 2300 * p, .32, .018 * v, { a: .05 }), k.tn(3710 * p, 3650 * p, .22, .012 * v, { a: .05 });
    if (s === 1) for (let i = 0; i < 3; i++) k.tn(rr(2600, 5200), rr(2500, 5000), rr(.18, .34), .028 * v, { at: i * .04 + rr(0, .03) }); if (s === 2) { k.nz([260, 700, 380], .42, .5 * v, .7, { type: 'lowpass', a: .3 }); for (let i = 0; i < 5; i++) k.nz([rr(1800, 4200), 1500], .025, .3, 3, { at: rr(.03, .32), a: .1 }); }
    if (s === 3) { for (let i = 0; i < 5; i++) k.nz([rr(3500, 7500), 2500], .022, .34, 2, { at: i * .035 + rr(0, .02), a: .1 }); k.tn(118, 96, .2, .06, { type: 'sawtooth', a: .02 }); } if (s === 4) { k.tn(74, 41, .42, .3 * v, { type: 'triangle', a: .16 }); k.tn(78, 43, .42, .12 * v, { type: 'sawtooth', a: .2 }); k.nz([2200, 300], .3, .1, 1.5, { a: .7 }); }
    if (s === 5) { k.nz(F([1200, 2700, 1700]), .42, .3 * v, 9, { a: .4 }); k.nz(F([1900, 3900, 2400]), .36, .14 * v, 11, { a: .5, at: .04 }); } if (s === 6) for (const [f, a] of [[610, .03], [975, .022], [1640, .014]]) k.tn(f * p, f * p * .995, .5, a * v, { a: .03 }); if (s === 7) k.nz([900, 420], .28, .24 * v, 4, { a: .3 }), k.tn(148 * p, 120 * p, .24, .05, { type: 'square', a: .03 });
  }
  thump(s, o, big) {
    const now = performance.now(); this.voice = this.voice.filter(v => now - v < 70); const m = this.voice.length; if (m > 4) return; this.voice.push(now); const k = this.kit((o.quiet ? .42 : 1) * (1 - m * .17)); if (!k) return; const W = o.body ? 'ham' : this.C.wt, st = this.L.s, p = rr(.92, 1.08) * (o.quiet ? 1.25 : 1) / (big ? 1.1 : 1), b = big ? 1.25 : 1, n = s.k || '';
    k.nz([6500, 2600], .018, .7, .7, { type: 'highpass', a: .08 }); // 닿는 순간의 딱 소리
    if (W === 'gs') { k.nz([5600 * p, 2400 * p, 520 * p], .15, .62, 1, { a: .06 }); k.tn(150 * p, 36, .27, 1.05 * b); k.tn(320 * p, 70, .07, .4, { type: 'triangle' }); k.nz([1100 * p, 180], .22, .62, 1, { a: .06 }); k.nz([2600, 700], .05, .45, 2.4, { at: .035, a: .1 }); }
    if (W === 'axe') { k.nz([3600 * p, 1100 * p, 260], .19, .8, 1, { a: .05 }); k.tn(136 * p, 34, .3, 1.15 * b); k.tn(420 * p, 90, .05, .45, { type: 'triangle' }); k.nz([1500, 500], .07, .85, 3, { at: .03, a: .1 }); k.nz([1200, 420], .06, .5, 3, { at: .065, a: .1 }); }
    if (W === 'ham') { k.tn(100 * p, 24, .52 * b, 1.35 * b); k.nz([900 * p, 120], .34, .7, .9, { at: .03, a: .1 }); k.tn(290 * p, 60, .09, .65, { type: 'triangle' }); k.nz([1400 * p, 90], .3, .9, .6, { type: 'lowpass', a: .03 }); k.nz([2600, 700], .05, .45, 1.6, { a: .06 }); }
    if (W === 'hal') { k.nz([7200 * p, 3000 * p, 1500], .1, .6, 2, { a: .05 }); k.tn(540 * p, 130, .09, .42, { type: 'triangle' }); k.tn(150 * p, 44, .2, .8 * b); k.nz([2400 * p, 600], .1, .55, 1.6, { at: .025, a: .1 }); k.tn(2900 * p, 2750 * p, .2, .035); }
    // 맞는 쪽 재질
    if (/slime|jelly|mush|frog|toad|snail|myco|nepenth|star|^king$/.test(n)) { k.tn(330 * p, 95, .13, .34); k.nz([700, 1500, 340], .15, .4, 2.6, { type: 'bandpass', at: .02, a: .3 }); } else if (/crab|golem|colossus/.test(n)) { for (const [f, a] of [[640, .13], [1510, .09], [2480, .06], [3620, .035]]) k.tn(f * p, f * p * .99, .2 + .1 * a, a * b); k.nz([3000, 900], .09, .35, 2, { a: .06 }); } else if (/ghost|wisp/.test(n)) { k.tn(720 * p, 260, .3, .1, { a: .03 }); k.tn(1090 * p, 420, .26, .06, { a: .03 }); } else if (/scare|ent$|undefined/.test(n) || !n) { k.tn(410 * p, 240, .07, .4, { type: 'triangle' }); k.nz([1300, 600], .06, .4, 4, { a: .08 }); }
    // 무기 재질의 꼬리
    if (!o.quiet) { if (st === 0) k.tn(3150 * p, 3100 * p, .3, .035), k.tn(4730 * p, 4700 * p, .2, .02); if (st === 1) for (let i = 0; i < 4; i++) k.tn(rr(2800, 6400), rr(2700, 6000), rr(.1, .3), .05, { at: rr(.01, .12) }); if (st === 2) { k.nz([420, 1100, 240], .36, .75, .7, { type: 'lowpass', at: .02, a: .15 }); for (let i = 0; i < 4; i++) k.nz([rr(1800, 4000), 1200], .025, .35, 3, { at: rr(.06, .3), a: .1 }); } if (st === 3) { for (let i = 0; i < 6; i++) k.nz([rr(4000, 9000), 3000], .02, .55, 1.6, { at: i * .026 + rr(0, .015), a: .08 }); k.tn(1700, 120, .11, .16, { type: 'sawtooth' }); } if (st === 4) { k.tn(88, 30, .5, .5, { type: 'triangle', a: .02 }); k.nz([1600, 160], .34, .3, 1.2, { at: .03, a: .3 }); } if (st === 5) k.nz([3600, 1500], .26, .32, 7, { a: .1 }); if (st === 6) for (const [f, a] of [[610, .09], [975, .06], [1640, .04], [2590, .022]]) k.tn(f * p, f * p * .996, .6, a); if (st === 7) k.nz([700, 320], .2, .5, 5, { a: .06 }), k.tn(225 * p, 180, .22, .1, { type: 'square' }); }
    if (o.crit && !o.quiet) { k.tn(1870, 1840, .5, .1); k.tn(2805, 2790, .42, .07); k.tn(4210, 4180, .3, .04); k.tn(72, 28, .4, .7); k.nz([9000, 5000], .12, .28, .8, { type: 'highpass', a: .08 }); } if (o.kill) { k.tn(96, 30, .34, .6); k.nz([1800, 200], .3, .4, .8, { at: .02, a: .1 }); }
  }
}
