// VRoid(VRM) 캐릭터: 임시 칼리의 동작을 그대로 받아 VRM 뼈대에 옮긴다. 대검과 활공 날개는 함께 쓴다.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { leatherCap } from './surface.js';
import { Outfit } from './outfit.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';
const loader = new GLTFLoader(); loader.register(p => new VRMLoaderPlugin(p));
const e = new THREE.Euler(), q = new THREE.Quaternion(), r = new THREE.Quaternion(), ri = new THREE.Quaternion(), ri3 = new THREE.Vector3(), a1 = new THREE.Vector3(), a2 = new THREE.Vector3(), a3 = new THREE.Vector3(), a4 = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);

// 얼굴 음영: 법선을 둥근 면 쪽으로 눌러 볼에 지저분한 그림자 띠가 생기지 않게 한다
function softFace(o) { const g = o.geometry, P = g.attributes.position, N = g.attributes.normal.clone(), I = g.index, b = new THREE.Box3(), v = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), done = new Set(); for (let i = 0; i < I.count; i++) b.expandByPoint(v.fromBufferAttribute(P, I.getX(i))); b.getCenter(c); const s = b.getSize(new THREE.Vector3()); for (let i = 0; i < I.count; i++) { const k = I.getX(i); if (done.has(k)) continue; done.add(k); v.fromBufferAttribute(P, k).sub(c); v.x /= s.x * .62; v.y /= s.y * .85; v.z /= s.z * .55; n.fromBufferAttribute(N, k).lerp(v.normalize(), .72).normalize(); N.setXYZ(k, n.x, n.y, n.z); } g.setAttribute('normal', N); }
// 머리카락 윤기: 정수리를 두르는 빛의 띠와, 결을 따라 갈라지는 은은한 광택
function sheen(m) { const f = m.fragmentShader, i = f.lastIndexOf('postCorrection();'); if (i < 0) return; m.fragmentShader = f.slice(0, i) + `{ vec3 hn=normalize(normal),hv=normalize(vViewPosition);float k=hn.y-hv.y*.25,s1=sin(vUv.x*11.+.6)*.5+.5,s2=sin(vUv.x*23.+1.7)*.5+.5,j=(s1*.6+s2*.4-.5)*.15;float b=smoothstep(.26,.0,abs(k-.34-j));b*=b;gl_FragColor.rgb+=vec3(.24,.26,.35)*b*(.35+.65*s2)*.55+vec3(.012,.013,.026)*max(0.,dot(hn,hv))*(.6+.4*s1);float fr=pow(1.-max(0.,dot(hn,hv)),3.);gl_FragColor.rgb+=vec3(.1,.11,.22)*fr*.5; }
` + f.slice(i); m.needsUpdate = true; }
export async function loadVrm(url, onProgress, plain) {
  const res = await fetch(url); if (!res.ok) throw new Error('모델 파일을 받지 못했어요');
  const total = +res.headers.get('content-length'), rd = res.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onProgress(n, total); }
  const gltf = await loader.parseAsync(await new Blob(parts).arrayBuffer(), ''), vrm = gltf.userData.vrm;
  VRMUtils.removeUnnecessaryVertices(gltf.scene); VRMUtils.combineSkeletons(gltf.scene); VRMUtils.rotateVRM0(vrm);
  const seen = new Set(), cap = leatherCap();
  vrm.scene.traverse(o => { o.frustumCulled = false; if (o.isMesh) o.castShadow = true; if (!plain && o.isMesh && /Face.*SKIN/.test([o.material].flat()[0].name)) softFace(o); for (const m of [o.material].flat()) if (m?.isMToonMaterial && !seen.has(m)) { seen.add(m); m.color.multiplyScalar(.85); m.shadeColorFactor.multiplyScalar(.8); if (/CLOTH/.test(m.name) && !m.isOutline) { m.matcapTexture = cap; m.matcapFactor.setScalar(plain ? 1 : /Onepiece/.test(m.name) ? .5 : .72); m.needsUpdate = true; } else m.matcapFactor.multiplyScalar(.15); m.parametricRimColorFactor.multiplyScalar(.2); if (!plain && /HAIR/.test(m.name) && !m.isOutline) sheen(m); if (m.isOutline) { m.outlineColorFactor.set('#1a1017'); m.outlineLightingMixFactor = 0; } } });
  return new VrmBody(vrm, plain);
}
class VrmBody {
  constructor(vrm, plain) {
    this.vrm = vrm; this.old = vrm.meta?.metaVersion === '0'; this.B = n => vrm.humanoid.getNormalizedBoneNode(n);
    vrm.scene.updateWorldMatrix(true, true); this.hipY = this.B('hips').position.y; this.rest = this.B('hips').position.clone();
    this.scale = .9 / this.hipY; vrm.scene.scale.setScalar(this.scale); if (!plain) vrm.scene.position.y += .014; this.blink = 2; this.fresh = true; this.looks = {}; if (!plain) { this.teeth(); this.wear(0); }
  }
  teeth() { // 악문 이: 입술 바로 뒤의 휜 띠. 입이 벌어질 때만 보인다
    const s = this.vrm.scene, hd = this.vrm.humanoid.getRawBoneNode('head'), g = new THREE.PlaneGeometry(1, 1, 14, 1), p = g.attributes.position, v = new THREE.Vector3(); s.updateWorldMatrix(true, true);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) * .037, y = p.getY(i); v.set(-x, 1.4400 + y * .0128, -.0597 + .0078 * (x / .0185) ** 2); hd.worldToLocal(s.localToWorld(v)); p.setXYZ(i, v.x, v.y, v.z); }
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const k = c.getContext('2d'), q = k.createLinearGradient(0, 0, 256, 0); q.addColorStop(0, '#9a8078'); q.addColorStop(.2, '#e6dcd6'); q.addColorStop(.5, '#f6f1ec'); q.addColorStop(.8, '#e6dcd6'); q.addColorStop(1, '#9a8078'); k.fillStyle = q; k.fillRect(0, 0, 256, 64);
    k.fillStyle = 'rgba(120,84,80,.75)'; k.fillRect(0, 33, 256, 3); k.fillStyle = 'rgba(130,100,96,.32)'; for (const x of [22, 46, 74, 100, 128, 156, 182, 210, 234]) k.fillRect(x, 6, 1.6, 27); for (const x of [34, 58, 82, 105, 128, 151, 174, 198, 222]) k.fillRect(x, 36, 1.6, 22);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = this.tooth = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, color: '#d8d0cc' })); m.frustumCulled = false; m.visible = false; hd.add(m);
    s.traverse(o => { for (const m of [o.material].flat()) if (m && !m.isOutline) { if (/EyeWhite/.test(m.name)) { m.color?.multiply(new THREE.Color('#b9b9cc')); m.shadeColorFactor?.multiply(new THREE.Color('#b9b9cc')); } if (/EyeHighlight/.test(m.name)) o.visible = false; } });
    this.fm = []; s.traverse(o => { if (o.morphTargetDictionary && 'Fcl_MTH_Angry' in o.morphTargetDictionary) this.fm.push(o); });
  }
  mood(C, dt) { // 웃음기 없는 얼굴이 기본. 공격하거나 맞으면 이를 악물고, 잠시 뒤 다시 굳은 얼굴로
    const hot = !!C.cur || C.inv > .35 || C.spin > 0; this.grit = hot ? 1.5 : Math.max(0, (this.grit || 0) - dt); const w = this.grit > 0 && !(C.sip > 0) ? 1 : 0; this.gk = (this.gk || 0) + (w - (this.gk || 0)) * Math.min(1, dt * (w ? 16 : 5)); const cut = C.ex?.frozen ? 1 : 0; if (cut && !(C.ex.eye > .1)) this.gk = Math.max(this.gk, .95); const k = this.gk, a = 1 - (this.ang || 0);
    const set = (n, v) => { for (const o of this.fm) o.morphTargetInfluences[o.morphTargetDictionary[n]] = v; }; set('Fcl_MTH_Angry', (.42 + .08 * k) * a + .42 * (this.ang || 0)); set('Fcl_BRW_Angry', (.24 + .46 * k) * a); set('Fcl_EYE_Angry', .5 * k * a);
    this.vrm.expressionManager?.setValue('ee', .92 * k * (C.ex?.eye > .1 ? 0 : 1)); this.tooth.visible = k > .12 && !(C.ex?.eye > .1);
  }

  under(v) { // 갑옷도 슈트도 벗은 속옷 차림: 검은 민소매 속옷, 장갑, 부츠
    if (!this.cl) { this.cl = {}; this.vrm.scene.traverse(o => { if (!o.isSkinnedMesh) return; const n = [o.material].flat()[0].name; if (/Tops/.test(n)) (this.cl.hide ||= []).push(o); if (/Onepiece/.test(n)) this.cl.suit = o; if (/Body.*SKIN/.test(n)) this.cl.skin = o; });
      const o = this.cl.suit, I = o.geometry.index, P = o.geometry.attributes.position, k = []; for (let i = 0; i < I.count; i += 3) { const t = [0, 1, 2].map(j => I.getX(i + j)); if (t.every(q => Math.abs(P.getX(q)) > .24)) k.push(...t); }
      const g = this.cl.g0 = o.geometry, h = this.cl.g1 = g.clone(); h.setIndex(k); h.clearGroups(); [o.material].flat().forEach((_, i) => h.addGroup(0, k.length, i));
      const M = [this.cl.skin.material].flat(), im = M[0].map.image, W = im.width, c = document.createElement('canvas'); c.width = W; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.fillStyle = '#7d7390'; for (const y of [.238, .583]) x.fillRect(W * .235, c.height * y, W * .53, c.height * .007); x.fillStyle = '#16141b'; for (const y of [.249, .575]) x.fillRect(W * .235, c.height * y, W * .53, c.height * .004); const t = M[0].map.clone(); t.image = c; t.needsUpdate = true; this.cl.maps = M.map(m => [m, m.map, m.shadeMultiplyTexture, t]); }
    for (const o of this.cl.hide || []) o.visible = !v; this.cl.suit.geometry = v ? this.cl.g1 : this.cl.g0; for (const [m, a, b, t] of this.cl.maps) { m.map = v ? t : a; m.shadeMultiplyTexture = v ? t : b; }
  }
  wear(id) { // 방어구 갈아입기. null이면 안에 입은 슈트만 남는다
    if (id === this.look) return; this.look = id; this.dress(1); this.under(id === 'none'); if (id === 'none') { this.outfit?.show(false); this.outfit = null; this.dropGhost(); return; } this.outfit?.show(false); this.outfit = null; if (id == null) { this.dropGhost(); return; }
    if (!this.looks[id]) { const q = []; this.vrm.scene.traverse(o => o.isBone && q.push([o, o.quaternion.clone(), o.position.clone()])); if (this.restQ) for (const [b, r, p] of this.restQ) { b.quaternion.copy(r); b.position.copy(p); } else this.restQ = q; this.looks[id] = new Outfit(this.vrm, id); for (const [b, r, p] of q) { b.quaternion.copy(r); b.position.copy(p); } }
    this.outfit = this.looks[id]; this.outfit.show(true); this.dress(); this.dropGhost();
  }
  dress(off) { // 덮인 곳을 눌러 넣은 몸으로 바꿔 끼운다
    this.geo ||= new Map(); for (const [o, g] of this.geo) o.geometry = g; this.geo.clear(); if (off) return; for (const [o, g] of this.outfit?.tuck || []) { this.geo.set(o, o.geometry); o.geometry = g; }
  }
  dropGhost() { if (this.gh) for (const G of this.gh) { G.mat.dispose(); for (const g of [...G.m, ...G.o]) { g.removeFromParent(); g.skeleton?.dispose(); if (g.live) g.geometry.dispose(); } } this.gh = null; }
  bone(name, x, y, z, side) { // side: 팔은 T자세에서 아래로 내린 방향을 기준으로 맞춘다
    const b = this.B(name); if (!b) return; q.setFromEuler(e.set(x, y, z));
    if (side) { r.setFromAxisAngle(Z, -side * 1.5708); if (name.includes('Upper')) q.multiply(r); else { ri.copy(r).invert(); q.premultiply(ri).multiply(r); } }
    if (this.old) { q.x = -q.x; q.z = -q.z; } b.quaternion.copy(q);
  }
  cling(R, g) { // 벽 타기: 손바닥과 발끝을 벽에 붙인다
    const S = this.vrm.scene, f = this.old ? -1 : 1, W = v => R.localToWorld(v.clone()), dir = (x, y, z) => new THREE.Vector3(x, y, z).applyQuaternion(R.quaternion), sq = S.getWorldQuaternion(new THREE.Quaternion()), set = (b, m, w) => { const p = b.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(sq).multiply(m); b.quaternion.slerp(p, w); }, up = new THREE.Vector3(), M = new THREE.Matrix4();
    for (const [n, side, s] of [['L', 'left', 1], ['R', 'right', -1]]) {
      const t = g[n].clone(); t.y -= .1; t.z -= .035; this.ik(side, W(t), g.k, dir(s * .9, -.8, -.45)); up.set(s * f * -.18, 1, 0).normalize(); const x = up.clone().multiplyScalar(s * f), y = new THREE.Vector3(0, 0, -f), z = new THREE.Vector3().crossVectors(x, y); set(this.B(side + 'Hand'), new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(x, y, z)), g.k);
      this.ik(side, W(g[n.toLowerCase()]), g.k, dir(s * 1.05, .35, .55), ['UpperLeg', 'LowerLeg', 'Foot']); set(this.B(side + 'Foot'), new THREE.Quaternion().setFromEuler(new THREE.Euler(-.3 * f, s * .5, 0, 'YXZ')), g.k);
    }
  }
  ik(side, wrist, w, pole, N = ['UpperArm', 'LowerArm', 'Hand']) { // 두 마디 팔을 손목 위치에 맞춘다 (모두 월드 좌표)
    const A = this.B(side + N[0]), F = this.B(side + N[1]), H = this.B(side + N[2]); A.updateWorldMatrix(true, true);
    const s = A.getWorldPosition(a1), l1 = F.getWorldPosition(a2).distanceTo(s), l2 = H.getWorldPosition(a3).distanceTo(a2), t = a4.copy(wrist).sub(s); let d = t.length(); const m = (l1 + l2) * .995; if (d > m) { t.multiplyScalar(m / d); d = m; } const dir = t.clone().normalize();
    const c = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))), h = l1 * Math.sqrt(1 - c * c), n = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize(), elbow = s.clone().addScaledVector(dir, l1 * c).addScaledVector(n, h), hand = s.clone().add(t);
    const aim = (b, child, from, to) => { b.parent.getWorldQuaternion(q).invert(); const v = to.clone().sub(from).applyQuaternion(q).normalize(); r.setFromUnitVectors(ri3.copy(child.position).normalize(), v); b.quaternion.slerp(r, w); b.updateWorldMatrix(false, true); };
    aim(A, F, s, elbow); aim(F, H, F.getWorldPosition(new THREE.Vector3()), hand); H.quaternion.slerp(q.identity(), w);
    return H.getWorldPosition(new THREE.Vector3());
  }
  hold(C, pose) { // 대검 쥐기
    const R = C.kali.root, world = v => R.localToWorld(v.clone()), dirW = v => v.clone().applyQuaternion(R.quaternion), D = dirW(pose.D), sc = C.sword.scale.y, g = world(pose.G), sh = this.B('rightUpperArm').getWorldPosition(new THREE.Vector3());
    const back = new THREE.Vector3().copy(sh).sub(g).normalize().multiplyScalar(.055), wr = this.ik('right', g.clone().add(back), 1, dirW(new THREE.Vector3(-.75, -.7, -.35)));
    g.copy(wr).addScaledVector(back, -1); C.place(R.worldToLocal(g.clone()));
    if (pose.two > .02) { const g2 = g.clone().addScaledVector(D, -(pose.gap - pose.ext * .075) * sc), s2 = this.B('leftUpperArm').getWorldPosition(new THREE.Vector3()); this.ik('left', g2.clone().add(s2.sub(g2).normalize().multiplyScalar(.055)), pose.two, dirW(new THREE.Vector3(.75, -.7, -.35))); }
  }
  ghost(scene, at, turn = 0, color = '#7c1838') { // 대쉬 잔상: 지금 자세의 뼈만 얼려 두고 흐려지게 한다
    if (!this.gh) { const src = [], solid = []; const F = this.outfit, live = new Set(F ? [F.skirt.g, F.cloak?.g, F.pg] : []), vis = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; }; for (const r of [this.vrm.scene, this.sword]) r?.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && vis(o) && o.material.side !== THREE.BackSide) solid.push(o); }); this.vrm.scene.traverse(o => { if (o.isSkinnedMesh && /^(Body|Hair)/.test(o.name)) src.push(o); }); this.gi = 0; this.gh = [0, 1, 2, 3, 4, 5, 6].map(() => { const mat = new THREE.MeshBasicMaterial({ color: '#7c1838', transparent: true, opacity: 0, depthWrite: false }); return { mat, t: 0, m: src.map(o => { const s = new THREE.Skeleton(o.skeleton.bones, o.skeleton.boneInverses); s.computeBoneTexture(); s.update = () => {}; const g = new THREE.SkinnedMesh(o.geometry, mat); g.frustumCulled = false; g.matrixAutoUpdate = g.matrixWorldAutoUpdate = false; g.visible = false; g.bind(s, o.bindMatrix); g.src = o; scene.add(g); return g; }), o: solid.map(o => { const l = live.has(o.geometry), g = new THREE.Mesh(l ? o.geometry.clone() : o.geometry, mat); g.frustumCulled = false; g.matrixAutoUpdate = g.matrixWorldAutoUpdate = false; g.visible = false; g.src = o; g.live = l; scene.add(g); return g; }) }; }); }
    const G = this.gh[this.gi++ % this.gh.length]; G.t = at ? .24 : .32; G.mat.color.set(color); this.vrm.scene.updateWorldMatrix(true, true); this.sword?.updateWorldMatrix(true, true); let M = null; if (at) { const r = this.vrm.scene.parent.matrixWorld, p = new THREE.Vector3().setFromMatrixPosition(r); M = new THREE.Matrix4().makeTranslation(at.x, at.y, at.z).multiply(new THREE.Matrix4().makeRotationY(turn)).multiply(new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z)); } for (const g of G.o) { g.matrixWorld.copy(g.src.matrixWorld); if (M) g.matrixWorld.premultiply(M); if (g.live) { g.geometry.attributes.position.copy(g.src.geometry.attributes.position); g.geometry.attributes.position.needsUpdate = true; } g.visible = true; } for (const g of G.m) { g.src.skeleton.update(); g.skeleton.boneMatrices.set(g.src.skeleton.boneMatrices); g.skeleton.boneTexture.needsUpdate = true; g.matrixWorld.copy(g.src.matrixWorld); g.bindMatrixInverse.copy(g.src.matrixWorld).invert(); if (M) { const A = g.skeleton.boneMatrices, q = new THREE.Matrix4(); for (let i = 0; i + 15 < A.length; i += 16) q.fromArray(A, i).premultiply(M).toArray(A, i); } g.visible = true; }
  }
  update(dt, kali, speed, C, pose) {
    if (this.gh) for (const G of this.gh) if (G.t > 0) { G.t -= dt; G.mat.opacity = Math.max(0, G.t / .32) * .42; if (G.t <= 0) for (const g of [...G.m, ...G.o]) g.visible = false; }
    const J = kali.J, R = n => J[n].rotation, h = R('hips'), c = R('chest'), d = R('head');
    // 가만히 서 있을 때: 고개를 숙이고 어깨를 늘어뜨린 채 눈만 치켜뜬다
    const lone = this.tooth && speed < .25 && !C.cur && !pose && !(C.sip > 0) && !C.ex?.frozen && !(kali.grab?.k > .02) && /^(ground|walk|idle|land|undefined)$/.test(String(C.P?.mode)); this.bw = (this.bw || 0) + ((lone ? 1 : 0) - (this.bw || 0)) * Math.min(1, dt * (lone ? 2.6 : 11)); const bw = this.bw;
    this.bone('hips', h.x, h.y, h.z + bw * .055); this.bone('spine', c.x * .5 + bw * .03, c.y * .5, c.z * .5 - bw * .045); this.bone('chest', c.x * .5 + bw * .045, c.y * .5, c.z * .5);
    this.bone('neck', d.x * .4 + bw * .05, d.y * .4, 0); this.bone('head', d.x * .6 + bw * .065, d.y * .6, d.z + bw * .03); if (this.tooth) for (const e of ['leftEye', 'rightEye']) if (this.B(e)) this.bone(e, -bw * .050, 0, 0);
    for (const [s, n, k] of [['L', 'left', 1], ['R', 'right', -1]]) {
      const a = R('arm' + s), f = R('fore' + s), l = R('leg' + s), m = R('shin' + s), t = R('foot' + s);
      this.bone(n + 'UpperArm', a.x, a.y, a.z + k * .02, k); this.bone(n + 'LowerArm', f.x, f.y, f.z, k); this.bone(n + 'UpperLeg', l.x - (k > 0 ? bw * .07 : 0), l.y, l.z - bw * .055);  this.bone(n + 'LowerLeg', m.x + (k > 0 ? bw * .12 : 0), m.y, m.z); this.bone(n + 'Foot', t.x, t.y, t.z);
      for (const g of ['Index', 'Middle', 'Ring', 'Little']) for (const p of ['Proximal', 'Intermediate']) { const b = this.B(n + g + p); if (b) b.rotation.z = (this.old ? 1 : -1) * k * (pose ? 1.15 : kali.grab?.k > .5 ? .55 : .38); }
    }
    this.B('hips').position.y = this.rest.y * J.hips.position.y / .9; this.B('hips').position.z = this.rest.z + (this.old ? -1 : 1) * J.hips.position.z * this.rest.y / .9;
    if (pose) this.hold(C, pose); if (kali.grab?.k > .02) this.cling(kali.root, kali.grab); this.pre?.();
    if (C.sip > 0 && !C.cur) { const t = .85 - C.sip, w = Math.min(1, t * 7, C.sip * 6), R = C.kali.root, h = this.B('head').getWorldPosition(new THREE.Vector3()), mo = new THREE.Vector3(.012, .012 - .06 * Math.max(0, 1 - t * 4), .16).applyQuaternion(R.quaternion), f = new THREE.Vector3(.125, -.065 - .06 * Math.max(0, 1 - t * 4), .15).applyQuaternion(R.quaternion); if (!this.cup) { this.cup = new THREE.Group(); const m = this.cupM = new THREE.MeshLambertMaterial(), g = new THREE.MeshLambertMaterial({ color: '#e8f4f8' }), a = new THREE.Mesh(new THREE.SphereGeometry(.05, 14, 10), m), b = new THREE.Mesh(new THREE.CylinderGeometry(.018, .022, .07, 10).translate(0, .065, 0), g), d = new THREE.Mesh(new THREE.CylinderGeometry(.07, .045, .05, 14), g), e = new THREE.Mesh(new THREE.SphereGeometry(.052, 12, 8).scale(1, .7, 1).translate(0, .04, 0), m); this.cup.add(a, b, d, e); this.cup.k = [[a, b], [d, e]]; }
      if (this.cup.parent !== R.parent) R.parent.add(this.cup); this.cup.visible = t > .17 && C.sip > .1; this.cupM.color.set(C.sipC); this.cup.k.forEach((l, i) => l.forEach(o => o.visible = (i === 0) === (C.sipK === 'drug'))); const g = this.ik('left', h.clone().add(f), w, new THREE.Vector3(.8, -.6, 0).applyQuaternion(R.quaternion)); this.cup.position.copy(h).add(mo); this.cup.scale.setScalar(.8); this.cup.quaternion.copy(R.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), C.sipK === 'drug' ? -2.1 * Math.min(1, t * 4) : -.15)); } else if (this.cup) this.cup.visible = false;
    this.blink -= dt; if (this.blink < -.14) this.blink = 1.8 + Math.random() * 3.5;
    this.vrm.expressionManager?.setValue('blink', Math.max(this.tooth ? .20 - .14 * (this.gk || 0) - .07 * (this.bw || 0) : 0, this.blink < 0 ? Math.sin(Math.min(1, -this.blink / .14) * 3.14) : 0)); { const e = C.ex?.frozen ? 1 : 0; this.ang = (this.ang || 0) + (e - (this.ang || 0)) * Math.min(1, dt * 14); if (this.ang > .01 || e) { this.vrm.expressionManager?.setValue('angry', this.ang * (C.ex?.eye > .1 ? .15 : .55)); if (e) { this.blink = 1; this.vrm.expressionManager?.setValue('blink', C.ex.eye); } } else this.vrm.expressionManager?.setValue('angry', 0); }
    if (this.tooth) this.mood(C, dt);
    if (this.fresh) { this.vrm.update(0); this.vrm.springBoneManager?.reset(); this.fresh = false; }
    this.vrm.update(Math.min(dt, .034)); this.outfit?.update(dt, kali, speed);
  }
}
