// 땅의 결: 풀 붓자국, 흙과 잔돌, 바위 층을 그린 무늬 한 장을 모든 땅에 입힌다. 물도 여기서 그린다
import * as THREE from 'three';
export const GU = { sea: null, time: null };
const N = 512; let tex = null, sd = 4711; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);
function tile() {
  if (tex) return tex; const D = new Uint8Array(N * N * 4), can = f => { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#808080'; g.fillRect(0, 0, N, N); f(g); return g.getImageData(0, 0, N, N).data; }, wrap = (g, x, y, r, f) => { for (const a of [-N, 0, N]) for (const b of [-N, 0, N]) if (x + a > -r && x + a < N + r && y + b > -r && y + b < N + r) { g.save(); g.translate(x + a, y + b); f(); g.restore(); } }, gray = (v, a) => `rgba(${v},${v},${v},${a})`;
  const grass = can(g => { for (let i = 0; i < 260; i++) { const x = rnd() * N, y = rnd() * N, r = rr(18, 60), v = rnd() < .5 ? 70 : 186; wrap(g, x, y, r, () => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, gray(v, .2)); q.addColorStop(1, gray(v, 0)); g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); }); } g.lineCap = 'round'; for (let i = 0; i < 1500; i++) { const x = rnd() * N, y = rnd() * N, a0 = rr(-.5, .5) + (rnd() < .2 ? 1.2 : 0), n = 2 + rnd() * 3 | 0, v = rnd() < .52 ? rr(20, 84) : rr(172, 250), l = rr(9, 21); wrap(g, x, y, 34, () => { for (let k = 0; k < n; k++) { const a = a0 + (k - (n - 1) / 2) * .42; g.fillStyle = gray(v | 0, .5); g.beginPath(); g.moveTo(-1.7, 0); g.quadraticCurveTo(Math.sin(a) * l * .3 - 1.6, -l * .6, Math.sin(a) * l, -Math.cos(a) * l); g.quadraticCurveTo(Math.sin(a) * l * .3 + 1.6, -l * .5, 1.7, 0); g.fill(); } }); } });
  const soil = can(g => { for (let i = 0; i < 240; i++) { const x = rnd() * N, y = rnd() * N, r = rr(14, 52), v = rnd() < .5 ? 88 : 166; wrap(g, x, y, r, () => { g.fillStyle = gray(v, .13); g.beginPath(); g.ellipse(0, 0, r, r * rr(.35, .7), rnd() * 3, 0, 7); g.fill(); }); } for (let i = 0; i < 1700; i++) { const v = rnd() < .5 ? 58 : 206, s = rr(.7, 1.9); g.fillStyle = gray(v, .5); g.fillRect(rnd() * N, rnd() * N, s, s); } for (let i = 0; i < 125; i++) { const x = rnd() * N, y = rnd() * N, r = rnd() < .16 ? rr(9, 15) : rr(3, 8), e = rr(.62, .95), t = rnd() * 3, v = rr(150, 214) | 0; wrap(g, x, y, 24, () => { g.rotate(t); g.fillStyle = gray(34, .5); g.beginPath(); g.ellipse(1, 2, r * 1.12, r * e * 1.12, 0, 0, 7); g.fill(); g.fillStyle = gray(v, 1); g.beginPath(); g.ellipse(0, 0, r, r * e, 0, 0, 7); g.fill(); g.fillStyle = gray(248, .45); g.beginPath(); g.ellipse(-r * .22, -r * .25, r * .55, r * e * .4, 0, 0, 7); g.fill(); }); } g.lineWidth = 1.3; for (let i = 0; i < 26; i++) { const x = rnd() * N, y = rnd() * N; let a = rnd() * 6; const P = [[0, 0]]; for (let k = 0; k < 6; k++) { a += rr(-.7, .7); const q = P[k]; P.push([q[0] + Math.cos(a) * 9, q[1] + Math.sin(a) * 9]); } wrap(g, x, y, 60, () => { g.strokeStyle = gray(48, .4); g.beginPath(); P.forEach(([u, v], j) => j ? g.lineTo(u, v) : g.moveTo(u, v)); g.stroke(); }); } });
  const rock = can(g => { const W = (y, k, p) => x => y + Math.sin(x / N * 6.283 * k + p) * 9 + Math.sin(x / N * 6.283 * (k * 2 + 1) + p * 2) * 5; for (let i = 0; i < 15; i++) { const y = i / 15 * N + rr(-7, 7), f = W(y, 1 + i % 3, rnd() * 6), h = rr(9, 27), v = i % 2 ? rr(154, 200) : rr(56, 104); for (const o of [-N, 0, N]) { g.fillStyle = gray(v | 0, .5); g.beginPath(); g.moveTo(0, f(0) + o); for (let x = 0; x <= N; x += 8) g.lineTo(x, f(x) + o); for (let x = N; x >= 0; x -= 8) g.lineTo(x, f(x) + o + h * (.75 + .25 * Math.sin(x / N * 12.566 + i))); g.fill(); g.strokeStyle = gray(236, .45); g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= N; x += 8) g[x ? 'lineTo' : 'moveTo'](x, f(x) + o); g.stroke(); g.strokeStyle = gray(22, .5); g.lineWidth = 2.6; g.beginPath(); for (let x = 0; x <= N; x += 8) g[x ? 'lineTo' : 'moveTo'](x, f(x) + o - 2.6); g.stroke(); } } for (let i = 0; i < 64; i++) { const x = rnd() * N, y = rnd() * N, l = rr(18, 62), s = rr(-9, 9); wrap(g, x, y, 90, () => { g.strokeStyle = gray(18, .5); g.lineWidth = rr(1, 2.6); g.beginPath(); g.moveTo(0, 0); g.lineTo(s, l * .4); g.lineTo(s * .3, l * .7); g.lineTo(s * 1.5, l); g.stroke(); g.fillStyle = gray(226, .16); g.beginPath(); g.moveTo(1, 0); g.lineTo(s + 1, l * .4); g.lineTo(s * 1.5, l); g.lineTo(s + 19, l * .6); g.fill(); }); } });
  const grid = n => { const a = Float32Array.from({ length: n * n }, rnd); return (x, y) => { const u = x / N * n, v = y / N * n, i = u | 0, j = v | 0; let p = u - i, q = v - j; p = p * p * (3 - 2 * p); q = q * q * (3 - 2 * q); const A = a[j % n * n + i % n], B = a[j % n * n + (i + 1) % n], C = a[(j + 1) % n * n + i % n], E = a[(j + 1) % n * n + (i + 1) % n]; return A + (B - A) * p + (C - A) * q + (A - B - C + E) * p * q; }; }, n1 = grid(6), n2 = grid(13), n3 = grid(29), n4 = grid(61);
  for (let y = 0, k = 0; y < N; y++) for (let x = 0; x < N; x++, k += 4) { D[k] = grass[k]; D[k + 1] = soil[k]; D[k + 2] = rock[k]; D[k + 3] = Math.max(0, Math.min(255, ((n1(x, y) * .42 + n2(x, y) * .28 + n3(x, y) * .18 + n4(x, y) * .12 - .5) * 1.75 + .5) * 255)); }
  tex = new THREE.DataTexture(D, N, N, THREE.RGBAFormat, THREE.UnsignedByteType); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true; return tex;
}
const mats = []; let low = 0; export const isLow = () => low;
// 화질 낮음: 무늬를 덜 읽는다
export function detail(l) { l = l ? 1 : 0; if (tex) { tex.anisotropy = l ? 1 : 4; tex.needsUpdate = true; } if (l === low) return; low = l; for (const m of mats) { m.defines = { ...m.defines }; l ? m.defines.LQ = 1 : delete m.defines.LQ; m.needsUpdate = true; } }
const reg = m => { m.defines = { ...m.defines, ...(low && { LQ: 1 }) }; mats.push(m); return m; };
// U: hTex·cTex 묶음, terra: 높이와 색을 읽는 식. cave: 풀이 없는 굴
export function groundMat(U, terra, cave) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.defines = cave ? { CAVE: 1 } : {}; reg(m); m.customProgramCacheKey = () => (cave ? 'gcave' : 'gout') + (m.defines.LQ || 0);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { dTex: { value: tile() } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gW,gN;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngW=(modelMatrix*vec4(position,1.)).xyz;gN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 gW,gN;uniform sampler2D dTex;uniform float sea${/uniform float time/.test(cave ? '' : terra) ? '' : ',time'};${cave ? '' : terra}`).replace('#include <color_fragment>', `#include <color_fragment>
{vec2 p=gW.xz;vec3 N=normalize(gN);float st=1.-abs(N.y),n=texture2D(dTex,p*.0713).a,m=.5;vec3 c=diffuseColor.rgb;float g=0.;
#ifndef LQ
m=texture2D(dTex,p*.0191+.37).a;
#endif
#ifndef CAVE
#ifdef LQ
g=smoothstep(.3,.62,texture2D(cTex,tuv(p)).a+(n-.5)*.55);
#else
vec2 w=vec2(n-.5,texture2D(dTex,p*.0713+.53).a-.5);vec4 a=texture2D(cTex,tuv(p)),b=texture2D(cTex,tuv(p+w*4.6));c*=clamp((b.rgb+.03)/(a.rgb+.03),.45,2.2);g=smoothstep(.3,.62,b.a+(n-.5)*.55);
#endif
#endif
#ifdef LQ
vec4 dt=texture2D(dTex,p*.215);float so=dt.g-.5,gr=dt.r-.5;
#else
float so=texture2D(dTex,p*.207).g-.5,gr=0.;if(g>.01)gr=texture2D(dTex,p*mat2(.8,.6,-.6,.8)*.236).r-.5;
#endif
c*=1.+mix(so*.62,gr*.52,g);c*=1.-.2*g*(1.-g)*4.;
float r=smoothstep(.24,.38,st+(n-.5)*.16);if(r>.01){vec3 q=gW*.093;float k=abs(N.x)>abs(N.z)?texture2D(dTex,q.zy).b:texture2D(dTex,q.xy).b;c=mix(c,c*(.52+k*.98),r);c*=1.+.1*r*smoothstep(-.1,.5,N.y);}
c*=.9+m*.2;c=mix(c,c*vec3(1.06,1.03,.86),smoothstep(.55,.8,m)*.5*g);diffuseColor.rgb=c;if(sea>0.){vec2 q=gW.xz*.12;float k=1.-smoothstep(0.,.05,abs(texture2D(dTex,q+vec2(time*.012,time*.009)).a-texture2D(dTex,q*1.17-vec2(time*.011,-time*.013)+.4).a));diffuseColor.rgb*=1.+sea*k*k*.75*clamp(N.y*1.2,0.,1.);}}`);
  };
  return m;
}
export function waterMat(U, terra, c1, c2, f, deep) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, t: U.time, a: { value: new THREE.Color(c1) }, b: { value: new THREE.Color(c2) }, f: { value: f }, dTex: { value: tile() } }, vertexShader: 'varying vec3 w;varying vec2 q;void main(){q=uv*2.-1.;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform float t,f;uniform vec3 a,b;uniform sampler2D dTex;${deep ? terra : ''}varying vec3 w;varying vec2 q;
float cau(vec2 p){vec2 i=p;float c=0.;for(int n=0;n<3;n++){float s=t*(.55-.13*float(n));i=p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s*1.1+i.x));c+=1./length(vec2(p.x/(sin(i.x+s)*180.),p.y/(cos(i.y+s)*180.)));}return pow(abs(1.17-pow(c/3.*.0055+.0,1.)*1.),6.);}
void main(){float n=texture2D(dTex,w.xz*.045+vec2(t*.011,-t*.008)).a,m=texture2D(dTex,w.xz*.021-vec2(t*.006,t*.009)).a,k=n*.55+m*.45;float d=${deep ? 'w.y-th(w.xz)' : '1.2'};
float r1=texture2D(dTex,w.xz*.13+vec2(t*.021,t*.013)).a,r2=texture2D(dTex,w.xz*.11-vec2(t*.017,-t*.02)+.4).a,ln=1.-smoothstep(.0,.055,abs(r1-r2));vec3 V=normalize(cameraPosition-w);
vec3 c=mix(mix(a,b,.35+.4*(k-.5)*2.),b,smoothstep(.5,.05,d)*.55);c=mix(c,b*1.12+.03,pow(1.-max(V.y,0.),3.)*.5);c+=(b*.55+.18)*ln*(.12+.5*smoothstep(.4,.75,k))*(.35+.65*min(f,1.));
c+=vec3(.9)*smoothstep(.69,.74,r1)*smoothstep(.52,.6,r2)*f*.55;float al=.84;
${deep ? 'if(d<0.)discard;float s=d+(n-.5)*.22+sin(t*1.1+m*16.)*.045,fo=smoothstep(.17,.06,s)+smoothstep(.045,.0,abs(s-.31))*.5;if(f<0.)fo*=.12;c=mix(c,b*.4+vec3(.6),clamp(fo,0.,1.)*.8);al=mix(.5,.88,smoothstep(.0,.6,d));al=max(al,clamp(fo,0.,1.)*.9);' : ''}
gl_FragColor=vec4(c,al);
#include <colorspace_fragment>
}`.replace(/float cau[^\n]*\n/, '') });
}
// 물건에도 붓결을 준다. rock: 바위 층, soft: 옅은 얼룩, bark: 나무껍질과 침엽(물체 좌표)
export function grain(m, kind) {
  reg(m); m.customProgramCacheKey = () => 'gr' + kind + (m.defines.LQ || 0); m.onBeforeCompile = s => {
    s.uniforms.dTex = { value: tile() }; s.uniforms.sea = GU.sea; s.uniforms.time = GU.time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 rW,rN;').replace('#include <begin_vertex>', `#include <begin_vertex>
{vec4 e=vec4(position,1.);vec3 o=normal;
#ifdef USE_INSTANCING
${kind === 'bark' ? 'e.xz+=instanceMatrix[3].xz*.37;' : 'e=instanceMatrix*e;o=mat3(instanceMatrix)*o;'}
#endif
rW=${kind === 'bark' ? 'e.xyz' : '(modelMatrix*e).xyz'};rN=o;}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 rW,rN;uniform sampler2D dTex;uniform float sea,time;').replace('#include <color_fragment>', `#include <color_fragment>
${kind === 'soft' ? '#ifndef LQ\n' : ''}{vec3 N=normalize(rN),A=abs(N);${kind === 'bark' ? `float gr=step(diffuseColor.r,diffuseColor.g*.98);vec2 u=A.x>A.z?rW.zy:rW.xy;float a=texture2D(dTex,vec2(u.y*.05,u.x*.42)).b,b=texture2D(dTex,rW.xz*.2+rW.y*vec2(.13,.17)).r;diffuseColor.rgb*=mix(.62+a*.76,.66+b*.72,gr);`
    : kind === 'rock' ? 'vec2 u=A.y>.62?rW.xz:A.x>A.z?rW.zy:rW.xy;float a=texture2D(dTex,u*.16).b,b=texture2D(dTex,u*.09).a;diffuseColor.rgb*=.62+a*.5+b*.28;diffuseColor.rgb*=1.+.12*smoothstep(.2,.9,N.y);'
    : 'vec2 u=A.y>.62?rW.xz:A.x>A.z?rW.zy:rW.xy;float a=texture2D(dTex,u*.31).a,b=texture2D(dTex,u*.4+.3).g;diffuseColor.rgb*=.8+a*.26+b*.14;'}if(sea>0.){vec2 q=rW.xz*.12;float k=1.-smoothstep(0.,.05,abs(texture2D(dTex,q+vec2(time*.012,time*.009)).a-texture2D(dTex,q*1.17-vec2(time*.011,-time*.013)+.4).a));diffuseColor.rgb*=1.+sea*k*k*.75*clamp((N.y*.7+.4)*1.2,0.,1.);}}${kind === 'soft' ? '\n#endif' : ''}`);
  }; return m;
}
