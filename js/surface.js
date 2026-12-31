// 표면 질감: 만화풍 그늘 위에 금속 반사·흠집, 천의 결, 털의 결을 얹는다
import * as THREE from 'three';
import { toon } from './kali.js';
const NOISE = `
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const LUM = 'vec3 vd=normalize(vViewPosition);float lum=clamp(dot(outgoingLight,vec3(.333))/max(.02,dot(diffuseColor.rgb,vec3(.333))),.1,1.1);float nv=clamp(dot(vd,normal),0.,1.);float near=1.-smoothstep(4.,9.,length(vViewPosition));';
const KIND = {
  metal: [`{float d=n3(vO*vec3(30.))-.5,b=n3(vO*vec3(520.,38.,520.))-.5;float s=n3(vO*vec3(90.,900.,240.)+d*9.);float w=n3(vO*62.)*n3(vO*17.+4.);
    normal=normalize(normal+vec3(d*.055+b*.09,d*.05-b*.04,0.));diffuseColor.rgb*=.86+.26*n3(vO*13.)+b*.12;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.6,smoothstep(.3,.8,w)*.3);diffuseColor.rgb+=smoothstep(.86,.93,s)*.07;}`,
  `{${LUM}vec3 rf=reflect(-vd,normal);float sky=smoothstep(-.02,.4,rf.y),hz=smoothstep(.0,.12,rf.y)*(1.-smoothstep(.12,.5,rf.y));float sp=pow(clamp(dot(normal,normalize(vec3(-.4,.62,.68))),0.,1.),46.),sp2=pow(clamp(dot(normal,normalize(vec3(.75,.25,.55))),0.,1.),26.);
    vec3 tintc=diffuseColor.rgb*1.15+vec3(.05,.055,.07);outgoingLight*=mix(.68,1.02,sky);outgoingLight+=(tintc*(hz*.95+sky*.18)+(tintc+vec3(.34,.36,.4))*sp*.95+tintc*vec3(.75,.85,1.1)*sp2*.55+vec3(.3,.36,.48)*pow(1.-nv,3.)*.45)*lum;}`],
  cloth: [`{float wx=sin(vO.x*1500.)*.5+.5,wy=sin(vO.y*1500.)*.5+.5;float near=1.-smoothstep(1.2,3.2,length(vViewPosition));float weave=mix(wx,wy,step(.5,fract(vO.x*119.4+floor(vO.y*238.8)*.5)));float m=n3(vec3(vO.xy*9.,1.))*.6+n3(vec3(vO.x*70.,vO.y*7.,3.))*.4;
    diffuseColor.rgb*=.94+.16*m+(weave-.5)*.13*near;normal=normalize(normal+vec3(n3(vec3(vO.x*46.,vO.y*6.,7.))-.5,n3(vec3(vO.xy*22.,9.))-.5,0.)*.07);}`,
  `{${LUM}float fold=clamp(normal.y*.25+abs(normal.z)*.8+.15,0.,1.);outgoingLight*=mix(vec3(.72,.74,.86),vec3(1.1),smoothstep(.2,.95,fold));outgoingLight+=(diffuseColor.rgb*.55+.06)*pow(1.-nv,2.4)*.55*lum;}`],
  fur: [`{float s=n3(vO*vec3(260.,90.,260.));diffuseColor.rgb*=.88+.28*s;}`, `{${LUM}outgoingLight*=mix(vec3(.8,.82,.92),vec3(1.04),smoothstep(-.3,.6,normal.y));outgoingLight+=vec3(.3,.31,.34)*pow(1.-nv,2.)*lum;}`],
};
export function surface(kind, o = {}) {
  const { rest, ...p } = o, m = toon({ vertexColors: true, ...p }), [pre, post] = KIND[kind];
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vO;${rest ? 'attribute vec3 rp;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvO=${rest ? 'rp' : 'position'};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO;${NOISE}`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${pre}`).replace('#include <opaque_fragment>', `${post}\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => kind + !!rest; return m;
}
export const restUV = (g, w, h) => { const u = g.attributes.uv, o = new Float32Array(u.count * 3); for (let i = 0; i < u.count; i++) { o[i * 3] = u.getX(i) * w; o[i * 3 + 1] = u.getY(i) * h; } g.setAttribute('rp', new THREE.BufferAttribute(o, 3)); return g; };
// VRoid 옷(가죽 슈트·장갑·부츠)에 얹는 광택 그림
export function leatherCap() {
  const n = 128, d = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + .5) / n * 2 - 1, y = (j + .5) / n * 2 - 1, r = x * x + y * y, z = Math.sqrt(Math.max(0, 1 - r)), D = (a, b, c, e) => Math.max(0, (x * a + y * b + z * c) / Math.hypot(a, b, c)) ** e; const v = D(-.45, .6, .66, 30) * .62 + D(-.3, .6, .7, 5) * .13 + D(.85, .15, .4, 14) * .26 + Math.max(0, 1 - z) ** 2.5 * .16, k = (j * n + i) * 4; d[k] = Math.min(255, v * 235); d[k + 1] = Math.min(255, v * 242); d[k + 2] = Math.min(255, v * 255); d[k + 3] = 255; }
  const t = new THREE.DataTexture(d, n, n); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
