// 바닥 예고: 원, 띠, 도넛, 퍼지는 고리, 남는 장판, 안전한 곳. 시간이 차면 터진다
import * as THREE from 'three';
const VS = 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FS = `uniform float p,k,a,t,g;uniform vec2 s;uniform vec3 c;varying vec2 q;
float R(float x,float w){return smoothstep(w,0.,abs(x));}
void main(){float o=0.,l=length(q),W=.05/max(.5,s.x*.18);
if(k<.5){if(l>1.)discard;o=.16+.3*step(l,p)+.75*R(l-.985+W*.4,W)+.5*R(l-p,W);}
else if(k<1.5){vec2 e=1.-abs(q);float b=min(e.x*s.x,e.y*s.y);o=.16+.3*step(q.y*.5+.5,p)+.7*smoothstep(.16,.04,b);}
else if(k<2.5){if(l>1.||l<a)discard;o=.18+.32*step(l,mix(a,1.,p))+.7*(R(l-.985,W)+R(l-a-.01,W));}
else if(k<3.5){float d=abs(l-p),th=atan(q.x,-q.y)-g;th=abs(mod(th+3.14159,6.28318)-3.14159);if(th<a||d>.05)discard;o=smoothstep(.05,.0,d)*1.1;}
else if(k<4.5){if(l>1.)discard;float n=sin(q.x*9.+t*2.)*sin(q.y*8.-t*1.6)+sin((q.x+q.y)*7.+t*2.4);o=(.34+.14*n)*smoothstep(1.,.86,l)+.5*R(l-.97,W);o*=p;}
else{if(l>1.)discard;o=.22+.2*sin(l*14.-t*7.)+.9*R(l-.97,W);}
gl_FragColor=vec4(c,o);
#include <colorspace_fragment>
}`;
const G = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), beamG = new THREE.CylinderGeometry(1, 1, 1, 30, 1, true).translate(0, .5, 0);
export class Haz {
  constructor(scene) {
    this.t = 0; this.l = []; for (let i = 0; i < 46; i++) { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { p: { value: 0 }, k: { value: 0 }, a: { value: 0 }, t: { value: 0 }, g: { value: 0 }, s: { value: new THREE.Vector2(1, 1) }, c: { value: new THREE.Color() } }, vertexShader: VS, fragmentShader: FS, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), o = new THREE.Mesh(G, m); o.visible = false; o.frustumCulled = false; o.renderOrder = 2; scene.add(o); this.l.push({ o, u: m.uniforms, on: 0 }); }
    this.b = Array.from({ length: 3 }, () => { const o = new THREE.Mesh(beamG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color('#ffe9a0') } }, vertexShader: 'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;varying float y;void main(){gl_FragColor=vec4(c,(1.-y)*(1.-y)*.4);}' })); o.visible = false; scene.add(o); return o; });
  }
  add(h) { const s = this.l.find(s => !s.on); if (!s) { return null; } Object.assign(s, { fn: null, tick: null, r: 1, w: 1, len: 1, ang: 0, a: 0, gap: 0, dur: 1, T: 0, tk: 0, hit: 0, beam: null, r0: 0 }, h); s.on = 1; s.o.visible = true; const u = s.u; u.k.value = { c: 0, l: 1, d: 2, w: 3, z: 4, s: 5 }[s.k]; u.c.value.set(s.c); u.a.value = s.k === 'w' ? s.gap / 2 : s.a; u.g.value = s.ang; u.p.value = 0; if (s.k === 'l') { u.s.value.set(s.w, s.len / 2); s.o.scale.set(s.w, 1, s.len / 2); s.o.rotation.y = s.ang; s.o.position.set(s.x + Math.sin(s.ang) * s.len / 2, s.y + .1, s.z + Math.cos(s.ang) * s.len / 2); } else { u.s.value.set(s.r, s.r); s.o.scale.set(s.r, 1, s.r); s.o.rotation.y = 0; s.o.position.set(s.x, s.y + .1, s.z); } if (s.k === 's') { const b = this.b.find(b => !b.visible); if (b) { b.visible = true; b.position.set(s.x, s.y, s.z); b.scale.set(s.r, 9, s.r); s.beam = b; } } return s; }
  off(s) { s.on = 0; s.o.visible = false; if (s.beam) { s.beam.visible = false; s.beam = null; } }
  clear() { for (const s of this.l) if (s.on) this.off(s); }
  inside(s, P) { const x = P.x - s.x, z = P.z - s.z; if (s.k === 'l') { const f = x * Math.sin(s.ang) + z * Math.cos(s.ang), e = x * Math.cos(s.ang) - z * Math.sin(s.ang); return f > -.2 && f < s.len + .2 && Math.abs(e) < s.w + .15; } const d = Math.hypot(x, z); return s.k === 'd' ? d > s.a * s.r && d < s.r : d < s.r; }
  update(dt, C) {
    this.t += dt; const P = C.P.pos; for (const s of this.l) { if (!s.on) continue; s.T += dt; s.u.t.value = this.t; const p = Math.min(1, s.T / s.dur);
      if (s.k === 'w') { const R = s.r0 + (s.r - s.r0) * p; s.u.p.value = R / s.r; const x = P.x - s.x, z = P.z - s.z, d = Math.hypot(x, z); if (!s.hit && Math.abs(d - R) < .55 && P.y - s.y < .75) { let th = Math.atan2(x, z) - s.ang; th = Math.abs(Math.atan2(Math.sin(th), Math.cos(th))); if (th > s.gap / 2) { s.hit = 1; s.fn?.(s, 1); } } if (p >= 1) this.off(s); continue; }
      if (s.k === 'z') { s.u.p.value = Math.min(1, s.T * 3, (s.dur - s.T) * 2); if ((s.tk += dt) > .5) { s.tk = 0; if (this.inside(s, P) && P.y - s.y < 1.2) s.fn?.(s, 1); } if (p >= 1) this.off(s); continue; }
      s.u.p.value = p; if (p >= 1) { const i = this.inside(s, P) && P.y - s.y < (s.hy || 1.25); this.off(s); s.fn?.(s, i); } }
  }
}
