// 떨어진 물건: 골드, 재료, 장비 (장비는 등급 색 빛기둥)
import * as THREE from 'three';
import { groundAt } from './world.js';
import { RAR, icon } from './items.js';
import { surface } from './surface.js';
const coinG = (() => { const g = new THREE.CylinderGeometry(.13, .13, .035, 16).rotateX(Math.PI / 2), n = g.attributes.position.count; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => [1, .7, .16][i % 3]), 3)); return g; })();
let coinM; const T = {}, beamG = new THREE.CylinderGeometry(.16, .22, 1, 12, 1, true).translate(0, .5, 0);
const beamM = {}, beam = r => beamM[r] ||= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(RAR[r].c) } }, vertexShader: 'varying float h;void main(){h=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;varying float h;void main(){gl_FragColor=vec4(c,(1.-h)*(1.-h)*.6);}' });
export class Loot {
  constructor(scene, take) { this.scene = scene; this.take = take; this.list = []; }
  drop(p, kind, v) {
    const g = new THREE.Group(); if (kind === 'gold') { coinM ||= surface('metal'); const m = new THREE.Mesh(coinG, coinM); m.castShadow = true; g.add(m); }
    else { const c = icon(kind === 'mat' ? { mat: v } : v); const t = c.tex ||= (() => { const q = new THREE.CanvasTexture(c); q.colorSpace = THREE.SRGBColorSpace; q.magFilter = THREE.NearestFilter; return q; })(); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t })); s.scale.setScalar(kind === 'mat' ? .42 : .62); s.position.y = .12; g.add(s); if (kind === 'item') { const b = new THREE.Mesh(beamG, beam(v.r)); b.scale.set(1, .9 + v.r * .75, 1); g.add(b); g.beam = b; b.visible = false; } }
    const a = Math.random() * 6.28, s = 1 + Math.random() * 1.4; g.position.set(p.x, p.y + .5, p.z); this.scene.add(g); this.list.push({ g, kind, v, t: 0, vel: new THREE.Vector3(Math.sin(a) * s, 4.2 + Math.random() * 1.5, Math.cos(a) * s) }); if (this.list.length > 60) { const i = this.list.findIndex(l => l.kind !== 'item'); if (i >= 0) this.kill(this.list[i]); }
  }
  kill(l) { this.scene.remove(l.g); l.dead = true; l.g.children[0]?.isSprite && l.g.children[0].material.dispose(); }
  update(dt, P) {
    for (const l of this.list) { if (l.dead) continue; const p = l.g.position; l.t += dt; const dx = P.x - p.x, dy = P.y + .8 - p.y, dz = P.z - p.z, d = Math.hypot(dx, dy, dz);
      if (l.t > .55 && d < (l.kind === 'item' ? 2 : 4.2) && !l.no) { const k = 1 - Math.exp(-(5 + l.t * 4) * dt); p.x += dx * k; p.y += dy * k; p.z += dz * k; l.pull = 1; if (d < .7) { if (this.take(l.kind, l.v)) this.kill(l); else { l.no = 3; l.pull = 0; } } }
      else { if (l.no) l.no = Math.max(0, l.no - dt); const h = groundAt(p.x, p.z, p.y + .3) + .28; if (!l.rest || p.y > h + .3) { l.vel.y -= 15 * dt; p.addScaledVector(l.vel, dt); if (p.y <= h) { p.y = h; l.vel.y *= -.35; l.vel.x *= .5; l.vel.z *= .5; l.rest = Math.abs(l.vel.y) < .9; } } else p.y = h + Math.sin(l.t * 3) * .05; }
      if (l.g.beam) { l.g.beam.visible = !!l.rest; l.g.beam.position.y = -.28; } if (l.kind === 'gold') l.g.rotation.y += dt * 5; if (l.t > 180) this.kill(l); }
    this.list = this.list.filter(l => !l.dead);
  }
}
