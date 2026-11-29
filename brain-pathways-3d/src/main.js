import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { NODES, SYSTEMS } from './data.js';
import { MNI, EXTRA_NODES, GROUPS, STRUCTURES } from './anatomy.js';
import { MEDS, TG, ACT, CATS } from './meds.js';
import { SYSTEMS2, MNI2, NODES2, NODE2ST, TG2, MU_MAP, MEDS2 } from './systems2.js';
import { SYSTEMS3, MNI3, NODES3, NODE2ST3, TGADD, SYN3 } from './systems3.js';
import { SYSTEMS4, MNI4, NODES4, NODE2ST4 } from './systems4.js';
import { mountSynapse, SYN } from './synapse.js';
import { makeExam } from './exam.js';

const $ = s => document.querySelector(s);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const S = p => new THREE.Vector3(p[0] / 20, (p[2] - 8) / 20, (p[1] + 18) / 20);
const IC = {
  chev: '<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>', back: '<svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>', search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeoff: '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><path d="M3 3l18 18"/></svg>',
  sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>',
  moon: '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>'
};

/* ---------- data prep ---------- */
Object.assign(NODES, EXTRA_NODES, NODES2, NODES3, NODES4); Object.assign(TG, TG2); TG.MU[1] = MU_MAP; MEDS.push(...MEDS2);
Object.assign(NODE2ST, NODE2ST3, NODE2ST4); Object.assign(SYN, SYN3);
for (const [c, add] of Object.entries(TGADD)) if (TG[c] && Array.isArray(TG[c][1])) TG[c][1].push(...add);
const MNIALL = { ...MNI, ...MNI2, ...MNI3, ...MNI4 };
for (const k in NODES) { NODES[k].p = MNIALL[k]; NODES[k].v = S(MNIALL[k]); }
const GREY = new THREE.Color('#9aa3b8');
const soft = (hex, k) => '#' + new THREE.Color(hex).lerp(GREY, k).getHexString();
const GRP = [
  ['nt', 'Neurotransmitters', '#64C8F0', ['dopamine', 'acetylcholine', 'serotonin', 'noradrenaline', 'gaba', 'glutamate', 'histamine', 'orexin', 'glycine', 'oxyvaso', 'hpa']],
  ['addiction', 'Addiction', '#D1495B', ['addiction', 'alcohol', 'nicotine', 'stimulant', 'opioid', 'sedative', 'endocannabinoid', 'psychedelic']],
  ['circuits', 'Circuits', '#9D8DF1', ['papez', 'bgloops', 'cstc']]
];
const ORDER = GRP.flatMap(g => g[3]);
const ACC = { dopamine: '#FF5A78', acetylcholine: '#64C8F0', serotonin: '#B27AE8', noradrenaline: '#F5A13D', gaba: '#4C8DF0', glutamate: '#EF6A5E', histamine: '#E9C547', orexin: '#52C27A' };
const ALLSYS = [...SYSTEMS, ...SYSTEMS2, ...SYSTEMS3, ...SYSTEMS4];
const SYSL = ORDER.map(id => { const s = ALLSYS.find(x => x.id === id); s.accent = ACC[id] || s.accent; for (const P of Object.values(s.pathways)) P.col = soft(P.col, .16); return s; });
const SYS = Object.fromEntries(SYSL.map(s => [s.id, s]));
const GOF = {}; for (const g of GRP) for (const id of g[3]) GOF[id] = g[0];
const LAST = Object.fromEntries(GRP.map(g => [g[0], g[3][0]]));
const TABS = [...GRP.map(g => [g[0], g[1], g[2]]), ['exam', 'Exam', '#8E8EF5'], ['medications', 'Medications', '#ffffff'], ['about', 'About', '#ffffff']];
const CATL = { all: 'All', ap1: 'First-gen antipsychotics', ap2: 'Second-gen antipsychotics', ad: 'Antidepressants', ms: 'Mood stabilisers', ax: 'Anxiolytics & hypnotics', adhd: 'ADHD & wake', dem: 'Dementia', add: 'Addiction', mov: 'Movement & EPS', oth: 'Other' };
const EX = makeExam({ SYSL, MEDS, TG, ACT, CATL });
const parseT = s => s.split(',').map(t => { const [c, a] = t.split(':'); return { c, a: a[0], w: a.endsWith('w') }; });
const effCache = new Map();
function medEffects(r) {
  if (effCache.has(r[0])) return effCache.get(r[0]);
  const out = {}, nodes = new Set();
  for (const t of parseT(r[3])) {
    const tg = TG[t.c], kind = ACT[t.a][1];
    let rate = kind === 'block' ? (t.w ? .6 : .3) : kind === 'partial' ? .8 : (t.w ? 1.45 : 1.9);
    if ((t.c === 'VMAT2' || t.c === 'DBH') && t.a === 'E') rate = .4;
    if (t.c === 'LI') rate = 1.15; if (t.c === 'AMY') rate = 1.25;
    const col = rate < .7 ? '#FF453A' : rate < 1 ? '#FFD60A' : '#63E6E2';
    for (const [s, ps] of tg[1]) for (const p of ps === '*' ? Object.keys(SYS[s].pathways) : ps) {
      out[s] = out[s] || {}; if (!out[s][p]) out[s][p] = { rate, col, t };
    }
    for (const n of tg[2] || []) nodes.add(n);
  }
  const e = { out, nodes }; effCache.set(r[0], e); return e;
}

/* ---------- renderer ---------- */
const stage = $('#stage'), cv = $('#cv'), labelsEl = $('#labels');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
renderer.localClippingEnabled = true;
const scene = new THREE.Scene();
const bgTex = stops => {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const r = g.createRadialGradient(300, 220, 10, 256, 256, 430);
  stops.forEach(([o, col]) => r.addColorStop(o, col));
  g.fillStyle = r; g.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const BG_DARK = bgTex([[0, '#16172a'], [.5, '#0a0b15'], [1, '#040409']]), BG_LIGHT = bgTex([[0, '#ffffff'], [.55, '#eef0f6'], [1, '#d9dde8']]);
scene.background = BG_DARK;
let light = (() => { try { const v = localStorage.getItem('bp-mode'); if (v) return v === 'light'; } catch (e) { } return false; })();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
scene.environmentIntensity = .6;
scene.add(new THREE.AmbientLight(0x9aa0ff, .5));
const dl = new THREE.DirectionalLight(0xffffff, 1.2); dl.position.set(3, 8, 4); scene.add(dl);

const small = () => innerWidth <= 860;
const cam = new THREE.PerspectiveCamera(36, 1, .1, 200);
const HOME = new THREE.Vector3(0, -.15, 0), HOMEDIR = new THREE.Vector3(.82, .26, .5).normalize();
let baseD = 13;
cam.position.copy(HOME).addScaledVector(HOMEDIR, baseD * 2.2);
const ctl = new OrbitControls(cam, cv);
ctl.target.copy(HOME); ctl.enableDamping = true; ctl.dampingFactor = .07; ctl.rotateSpeed = .8;
ctl.minDistance = 3; ctl.maxDistance = 30; ctl.enablePan = false; ctl.autoRotate = !RM; ctl.autoRotateSpeed = .4;

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, cam));
const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), .5, .45, .7);
composer.addPass(bloom); composer.addPass(new OutputPass());

let stars;
const dot = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.8)'); r.addColorStop(.6, 'rgba(255,255,255,.14)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
})();
{
  const n = 600, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const r = 30 + Math.random() * 40, t = Math.random() * 6.283, u = Math.acos(2 * Math.random() - 1); a.set([r * Math.sin(u) * Math.cos(t), r * Math.cos(u), r * Math.sin(u) * Math.sin(t)], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x8890c0, size: .12, map: dot, transparent: true, opacity: .35, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(stars);
}

/* ---------- glass anatomy ---------- */
const CUT = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), .02)];
function glassMat(col) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, clipping: true,
    uniforms: { col: { value: new THREE.Color(col) }, a: { value: 0 }, hl: { value: 0 }, lm: { value: 0 } },
    vertexShader: `#include <clipping_planes_pars_vertex>
attribute float sulc; varying float vS; varying vec3 vN; varying vec3 vV;
void main(){ vS = sulc; vec4 mvPosition = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-mvPosition.xyz);
gl_Position = projectionMatrix * mvPosition;
#include <clipping_planes_vertex>
}`,
    fragmentShader: `#include <clipping_planes_pars_fragment>
uniform vec3 col; uniform float a; uniform float hl; uniform float lm; varying float vS; varying vec3 vN; varying vec3 vV;
void main(){
#include <clipping_planes_fragment>
vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; vec3 v = normalize(vV); vec3 L = normalize(vec3(.35, .75, .55));
float f = pow(1. - abs(dot(n, v)), 2.2);
float lam = max(dot(n, L), 0.);
float s = pow(max(dot(reflect(-L, n), v), 0.), 48.);
float crown = 1. - vS;
vec3 base = col * (.3 + .6 * lam) * (.5 + .7 * crown);
vec3 c = mix(base, col * .85 + .15, f * .8) + s * .4 + hl * (col * .45 + .1);
vec3 cl = col * (.5 + .35 * lam) * (.62 + .45 * crown) * (1. - .25 * f) + s * .35 + hl * col * .25;
c = mix(c, cl, lm);
float al = ((.05 + f * .5 + s * .3) * min(a, 1.) * (.7 + .4 * crown) + max(a - 1., 0.) * (.55 + f * .25) + hl * .14 * min(a * 4., 1.)) * (1. + .25 * lm);
gl_FragColor = vec4(c, clamp(al, 0., 1.)); }`
  });
}
const ST = {}, picks = [];
STRUCTURES.forEach((d, i) => { const col = soft(d.col, .2); ST[d.id] = { ...d, col, i, def: d.v, on: true, cur: 0, hl: 0, mat: glassMat(col), meshes: [] }; });
const withSulc = (g, s) => { const n = g.attributes.position.count; g.setAttribute('sulc', new THREE.BufferAttribute(s || new Float32Array(n).fill(.35), 1)); return g; };
function addMesh(id, g) {
  const o = ST[id]; if (!o) return; const m = new THREE.Mesh(withSulc(g, g.userData.sulc), o.mat);
  m.renderOrder = o.g === 'Cerebrum' ? 12 : id === 'cereb' ? 11 : o.g === 'Brainstem' ? 10 : o.g === 'Key nuclei' ? 8 : 6;
  m.userData.sid = id; m.visible = false; scene.add(m); o.meshes.push(m); picks.push(m);
}
function ellipsoid(c, r) { const g = new THREE.SphereGeometry(1, 36, 24); g.scale(r[0] / 20, r[2] / 20, r[1] / 20); const v = S(c); g.translate(v.x, v.y, v.z); g.computeVertexNormals(); return g; }
for (const o of Object.values(ST)) {
  if (o.ell) { addMesh(o.id, ellipsoid(...o.ell)); if (o.m) addMesh(o.id, ellipsoid([-o.ell[0][0], o.ell[0][1], o.ell[0][2]], o.ell[1])); }
  if (o.tube) addMesh(o.id, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(o.tube.map(S)), 40, (o.r || 1.6) / 20, 16, true));
}
let brainReady = false;
(async () => {
  try {
    const man = await fetch('./brain.json').then(r => r.json()), raw = atob(man.b64), u8 = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) u8[i] = raw.charCodeAt(i);
    const bin = u8.buffer;
    for (const [id, m] of Object.entries(man.meshes)) {
      const P = new Int16Array(bin, m.p, m.nv * 3), pos = new Float32Array(m.nv * 3), k = 1 / man.scale;
      for (let n = 0; n < m.nv; n++) { const x = P[3 * n] * k, y = P[3 * n + 1] * k, z = P[3 * n + 2] * k; pos[3 * n] = x / 20; pos[3 * n + 1] = (z - 8) / 20; pos[3 * n + 2] = (y + 18) / 20; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setIndex(new THREE.BufferAttribute(m.i32 ? new Uint32Array(bin, m.i, m.ni) : new Uint16Array(bin, m.i, m.ni), 1));
      if (m.s !== undefined) g.userData.sulc = Float32Array.from(new Uint8Array(bin, m.s, m.nv), x => x / 255);
      g.computeVertexNormals(); g.computeBoundingSphere(); addMesh(id, g);
    }
  } catch (e) { console.warn('brain meshes unavailable', e); }
  brainReady = true; introT0 = performance.now();
})();

/* ---------- nodes and pathways ---------- */
const nodeMeshes = [];
for (const k in NODES) {
  const o = NODES[k]; o.k = k; const R = .12;
  o.glass = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 24), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .04, clearcoat: 1, clearcoatRoughness: .04, transparent: true, opacity: 0, depthWrite: false, envMapIntensity: 1.5 }));
  o.core = new THREE.Mesh(new THREE.SphereGeometry(R * .42, 20, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }));
  for (const m of [o.glass, o.core]) { m.position.copy(o.v); m.visible = false; m.renderOrder = 15; scene.add(m); }
  o.glass.userData.nk = k; nodeMeshes.push(o.glass); o.vis = 0; o.pw = [];
  o.lab = document.createElement('div'); o.lab.className = 'lab'; o.lab.textContent = o.s; labelsEl.appendChild(o.lab);
}
const hdr = (hex, k) => new THREE.Color(hex).multiplyScalar(k);
function curveFor(a, b) {
  const A = NODES[a].v, B = NODES[b].v, m = A.clone().add(B).multiplyScalar(.5), d = m.clone();
  if (d.lengthSq() < 1e-4) d.set(0, 1, 0);
  m.add(d.normalize().multiplyScalar(A.distanceTo(B) * .13));
  return new THREE.CatmullRomCurve3([A, m, B], false, 'centripetal');
}
const ALLP = [];
for (const Sy of SYSL) {
  Sy.group = new THREE.Group(); Sy.group.visible = false; scene.add(Sy.group); Sy.nodeCol = {}; Sy.rings = [];
  for (const id in Sy.pathways) {
    const P = Sy.pathways[id]; Object.assign(P, { id, sys: Sy, curves: [], vis: 0, target: 0, phase: Math.random() * 10, rate: 1, goal: 1, nodes: new Set(), ring: null });
    const starts = new Set(), ends = new Set();
    P.coreM = new THREE.MeshBasicMaterial({ color: hdr(P.col, 1.2), transparent: true, opacity: 0 });
    P.sheathM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, emissive: P.col, emissiveIntensity: .08, roughness: .05, clearcoat: 1, transparent: true, opacity: 0, depthWrite: false, envMapIntensity: 1.3 });
    for (const [a, b] of P.br) {
      const cu = curveFor(a, b), r = P.minor ? .02 : .028;
      const core = new THREE.Mesh(new THREE.TubeGeometry(cu, 80, r, 10), P.coreM); core.renderOrder = 13;
      const sh = new THREE.Mesh(new THREE.TubeGeometry(cu, 80, r * 2.8, 18), P.sheathM); sh.renderOrder = 14;
      Sy.group.add(core, sh);
      P.curves.push({ lut: cu.getSpacedPoints(200), len: cu.getLength() });
      starts.add(a); ends.add(b);
      for (const k of [a, b]) { P.nodes.add(k); if (!Sy.nodeCol[k]) Sy.nodeCol[k] = P.col; if (!NODES[k].pw.includes(P)) NODES[k].pw.push(P); }
    }
    P.starts = starts; P.main = P.br[0][0]; P.term = [...ends].filter(k => !starts.has(k));
    const meta = [];
    P.curves.forEach((c, j) => { const n = Math.ceil(c.len * (P.minor ? 11 : 15)); for (let i = 0; i < n; i++) meta.push({ c: j, b: i / n, s: .8 + Math.random() * .4, j: new THREE.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(.07) }); });
    P.meta = meta; P.pos = new Float32Array(meta.length * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P.pos, 3));
    P.pts = new THREE.Points(g, new THREE.PointsMaterial({ color: hdr(P.col, 2.6), map: dot, size: .14, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    P.pts.frustumCulled = false; P.pts.renderOrder = 20; Sy.group.add(P.pts);
    for (const k of P.term) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.25, .02, 8, 56), new THREE.MeshBasicMaterial({ color: 0xff453a, transparent: true, opacity: 0, depthWrite: false }));
      ring.position.copy(NODES[k].v); ring.renderOrder = 21; Sy.group.add(ring); Sy.rings.push({ ring, P });
    }
    ALLP.push(P);
  }
}

/* ---------- app state ---------- */
let tab = 'dopamine', sys = SYS.dopamine, sel = null, selNode = null, state = 'normal', sub = 'path';
let med = null, medQ = '', medCat = 'all', curEff = null, selStruct = null, hoverStruct = null, hoverNode = null;
let cutOn = false, showLabels = true, goalT = HOME.clone(), goalD = null, idle, introT0 = 0;
let FOCUS = null, showAll = false, examHL = null, stopSyn = null;
const exam = { mode: 'quiz', topic: 'all', qs: null, i: 0, picked: null, score: 0, deck: 'path', cards: null, ci: 0, flip: false };
let best = 0; try { best = +localStorage.getItem('bp-best') || 0; } catch (e) { }
const page = $('#page'), sheet = $('#sheet'), statesEl = $('#states'), tabsEl = $('#tabs'), ind = $('#ind');

function affected() {
  if (SYS[tab] && state !== 'normal') { const St = sys.states[state]; return new Set(Object.values(sys.pathways).filter(P => P.id in St.r || P.id in St.n)); }
  if (curEff) return new Set(ALLP.filter(P => curEff.out[P.sys.id]?.[P.id]));
  if (tab === 'exam' && examHL?.p) return new Set([SYS[examHL.sys].pathways[examHL.p]]);
  return null;
}
function computeTargets() {
  curEff = tab === 'medications' && med ? medEffects(med) : tab === 'exam' && examHL?.med ? medEffects(examHL.med) : null;
  const St = SYS[tab] ? sys.states[state] : null, aff = affected();
  for (const P of ALLP) {
    if (St) {
      const on = P.sys === sys; P.target = on ? (sel && sel !== P.id ? .05 : aff && !showAll && !aff.has(P) ? .06 : 1) : 0; P.goal = on ? (St.r[P.id] ?? 1) : 1;
      P.ring = on && St.block && P.goal !== 1 ? St.block : null;
    } else if (tab === 'medications' || (tab === 'exam' && curEff)) {
      const h = curEff?.out[P.sys.id]?.[P.id]; P.target = curEff ? (h ? 1 : 0) : .12; P.goal = h ? h.rate : 1; P.ring = h && h.rate !== 1 ? h.col : null;
    } else if (tab === 'exam') { P.target = aff ? (aff.has(P) ? 1 : 0) : .1; P.goal = 1; P.ring = null; }
    else { P.target = .28; P.goal = 1; P.ring = null; }
  }
  FOCUS = null;
  if (aff && !showAll) {
    FOCUS = new Set();
    for (const P of aff) for (const k of P.nodes) for (const id of NODE2ST[k] || []) FOCUS.add(id);
    for (const k of curEff?.nodes || []) for (const id of NODE2ST[k] || []) FOCUS.add(id);
  }
}

/* ---------- tabs ---------- */
tabsEl.insertAdjacentHTML('beforeend', TABS.map(([id, l, c]) => `<button role="tab" data-tab="${id}" style="--c:${c}">${GOF2(id) ? '<i></i>' : ''}${l}</button>`).join(''));
const subEl = $('#subtabs');
function GOF2(id) { return GRP.some(g => g[0] === id); }
const topOf = t => GOF[t] || t;
function renderSub() {
  const g = GRP.find(x => x[0] === topOf(tab));
  if (!g) { subEl.hidden = true; subEl.innerHTML = ''; return; }
  subEl.hidden = false;
  subEl.innerHTML = g[3].map(id => { const y = SYS[id]; return `<button data-sys="${id}" aria-pressed="${id === tab}" style="--c:${y.accent}"><i></i>${y.name}</button>`; }).join('');
  const a = subEl.querySelector('[aria-pressed=true]');
  if (a) { const l = a.offsetLeft - subEl.scrollLeft; if (l < 0 || l + a.offsetWidth > subEl.clientWidth) subEl.scrollTo({ left: a.offsetLeft - 30, behavior: RM ? 'auto' : 'smooth' }); }
}
subEl.addEventListener('click', e => { const b = e.target.closest('[data-sys]'); if (b) go(b.dataset.sys); });
function moveInd() {
  const b = tabsEl.querySelector(`[data-tab="${topOf(tab)}"]`); if (!b) return;
  ind.style.width = b.offsetWidth + 'px'; ind.style.transform = `translateX(${b.offsetLeft}px)`;
  tabsEl.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-selected', x === b));
  const l = b.offsetLeft - tabsEl.scrollLeft; if (l < 0 || l + b.offsetWidth > tabsEl.clientWidth) tabsEl.scrollTo({ left: b.offsetLeft - 40, behavior: RM ? 'auto' : 'smooth' });
}
tabsEl.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; const t = b.dataset.tab; go(LAST[t] || t); });
function go(id, keep) {
  const h = id; if (location.hash.slice(1) !== h) history.replaceState(null, '', '#' + h);
  apply(h, keep);
}
function apply(h, keep) {
  let t = h, m = null;
  if (h.startsWith('med-')) { t = 'medications'; m = MEDS.find(r => slug(r[0]) === h.slice(4)) || null; }
  if (!SYS[t] && !TABS.some(x => x[0] === t)) t = 'dopamine';
  const changed = t !== tab; tab = t;
  if (SYS[t]) { if (changed || sys !== SYS[t]) { sys = SYS[t]; sel = null; selNode = null; state = 'normal'; sub = 'path'; } }
  if (t === 'medications') med = m;
  if (!keep) { goalT = HOME.clone(); goalD = baseD; }
  document.documentElement.style.setProperty('--acc', SYS[t] ? SYS[t].accent : '#0A84FF');
  if (SYS[t]) LAST[GOF[t]] = t;
  computeTargets(); render(changed ? 'in-u' : (m ? 'in-r' : 'in-u')); moveInd(); renderSub();
}
addEventListener('hashchange', () => apply(location.hash.slice(1) || 'dopamine'));

/* ---------- sheet pages ---------- */
const avgRate = () => { const v = Object.values(sys.states[state].r); return v.length ? Math.min(2.4, Math.max(.3, v.reduce((a, b) => a + b, 0) / v.length)) : 1; };
function show(html, anim = 'in-u', keepScroll) {
  if (stopSyn) { stopSyn(); stopSyn = null; }
  const top = sheet.scrollTop;
  page.innerHTML = html; page.classList.remove('in-u', 'in-r', 'in-l'); void page.offsetWidth; if (!RM && anim) page.classList.add(anim);
  if (!small()) sheet.scrollTop = keepScroll ? top : 0;
  const c = page.querySelector('#syn');
  if (c) stopSyn = mountSynapse(c, sys.id, () => ({ col: sys.accent, light, rate: avgRate(), block: !!sys.states[state].block }));
}
const medsFor = (sid, pid) => MEDS.filter(r => medEffects(r).out[sid]?.[pid]);
const effWord = r => r < .7 ? 'Blocked or reduced' : r < 1 ? 'Partially reduced' : r > 1.2 ? 'Boosted' : 'Modulated';
function sysPage() {
  if (selNode) return nodeView(selNode);
  if (sel) return pathView(sel);
  const subs = [['path', 'Pathways'], ...(sys.synapse ? [['syn', 'Synapse']] : []), ...(sys.receptors ? [['rec', sys.recLabel || 'Receptors']] : [])];
  let si = subs.findIndex(s => s[0] === sub); if (si < 0) { sub = 'path'; si = 0; }
  return `<header class="hero" style="--c:${sys.accent}"><p class="kicker">${sys.kind || 'Neurotransmitter system'} · ${Object.keys(sys.pathways).length} pathways</p><h1>${sys.name}</h1><p class="lede">${sys.about}</p></header>
  <div class="seg" role="tablist" style="--i:${si};--n:${subs.length}"><i></i>${subs.map(([k, l]) => `<button role="tab" data-sub="${k}" aria-selected="${sub === k}">${l}</button>`).join('')}</div>
  ${sub === 'path' ? pathList() : sub === 'syn' ? synView() : recView()}`;
}
function pathList() {
  const groups = sys.groups || [['Pathways', Object.keys(sys.pathways)]];
  return groups.map(([h, ids]) => `<section class="group"><h3>${h}</h3><ul class="list">${ids.map(id => {
    const P = sys.pathways[id]; return `<li><button class="row" data-p="${id}"><i class="sw" style="--c:${P.col}"></i><span><b>${P.name}</b><small>${P.short}</small></span>${IC.chev}</button></li>`;
  }).join('')}</ul></section>`).join('') +
    (sys.overview ? `<div class="card"><h3>At a glance</h3><table><thead><tr>${sys.ovHead.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${sys.overview.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '') +
    (sys.extra ? `<div class="card">${sys.extra.replace('class="bar"', 'class="bar2"').replace(/<table class="stack">/, '<table>')}</div>` : '');
}
const synView = () => `<div class="syncard"><canvas id="syn" aria-label="Animated ${sys.name} synapse"></canvas></div><p class="small" style="margin:-6px 4px 14px">Live model of one synapse. Switch the clinical state below to watch release change and receptors get blocked.</p><div class="card"><ol class="ol">${sys.synapse.map(x => `<li>${x}</li>`).join('')}</ol></div><p class="small">${sys.synNote}</p>`;
const recView = () => `<ul class="list">${sys.receptors.map(r => `<li class="row" style="cursor:default;display:block"><b>${r[0]}</b><small>${r[1]} · ${r[2]}</small><small style="color:var(--ink);margin-top:3px">${r[3]}</small></li>`).join('')}</ul>`;
function pathView(id) {
  const P = sys.pathways[id], nt = sys.states[state].n[id], ms = medsFor(sys.id, id);
  return `<button class="back" data-back>${IC.back}${sys.name}</button>
  <header class="hero" style="--c:${P.col}"><p class="kicker">${sys.name}${sys.kind === 'Named circuit' ? '' : ' pathway'}</p><h1>${P.name}</h1><p class="lede">${P.short}</p></header>
  ${nt ? `<p class="note" style="--c:${P.col}"><b>${sys.states[state].name}.</b> ${nt}</p>` : ''}
  <ul class="cells">${[['Origin', P.from], ['Targets', P.to], ['Function', P.fn], ['Receptors', P.rec], ['Too much signalling', P.up], ['Too little signalling', P.dn], ['Drugs and clinical links', P.rx]].map(([a, b]) => `<li><dt>${a}</dt><dd>${b}</dd></li>`).join('')}</ul>
  ${ms.length ? `<section class="group"><h3>Medications acting here · ${ms.length}</h3><div class="chips">${ms.map(r => `<button class="chip" data-med="${slug(r[0])}"><i class="sw" style="--c:${medEffects(r).out[sys.id][id].col}"></i>${r[0]}</button>`).join('')}</div></section>` : ''}`;
}
function nodeView(k) {
  const o = NODES[k], here = o.pw.filter(P => P.sys === sys), other = SYSL.filter(s => s !== sys && o.pw.some(P => P.sys === s));
  return `<button class="back" data-back>${IC.back}${SYS[tab] ? sys.name : 'Back'}</button>
  <header class="hero" style="--c:${sys.nodeCol[k] || '#fff'}"><p class="kicker">Nucleus</p><h1>${o.n}</h1><p class="lede">${o.d}</p></header>
  ${here.length ? `<section class="group"><h3>${sys.name} pathways here</h3><ul class="list">${here.map(P => `<li><button class="row" data-p="${P.id}"><i class="sw" style="--c:${P.col}"></i><span><b>${P.name}</b><small>${P.short}</small></span>${IC.chev}</button></li>`).join('')}</ul></section>` : ''}
  ${other.length ? `<section class="group"><h3>Also part of</h3><div class="chips">${other.map(s => `<button class="chip" data-tabgo="${s.id}"><i class="sw" style="--c:${s.accent}"></i>${s.name}</button>`).join('')}</div></section>` : ''}`;
}
function medRows(list) {
  if (!list.length) return `<p class="empty">No medications match “${esc(medQ)}”.</p>`;
  const by = {}; for (const r of list) (by[r[1]] = by[r[1]] || []).push(r);
  return CATS.filter(([k]) => by[k]).map(([k, l]) => `<section class="group"><h3>${l} · ${by[k].length}</h3><ul class="list">${by[k].map(r => {
    const ts = parseT(r[3]).slice(0, 3);
    return `<li><button class="row" data-med="${slug(r[0])}"><span><b>${r[0]}</b><small>${r[2]}</small></span><span class="pills">${ts.map(t => `<i class="pill" style="--c:${ACT[t.a][1] === 'block' ? '#FF453A' : ACT[t.a][1] === 'partial' ? '#FFD60A' : '#63E6E2'}">${TG[t.c][0].replace(/ receptor$| receptors$/, '').replace('Serotonin transporter', 'SERT').replace('Noradrenaline transporter', 'NET').replace('Dopamine transporter', 'DAT')}</i>`).join('')}</span></button></li>`;
  }).join('')}</ul></section>`).join('');
}
function filteredMeds() {
  const q = medQ.trim().toLowerCase();
  return MEDS.filter(r => (medCat === 'all' || r[1] === medCat) && (!q || (r[0] + ' ' + r[2] + ' ' + r[4] + ' ' + parseT(r[3]).map(t => TG[t.c][0] + ' ' + t.c).join(' ')).toLowerCase().includes(q)));
}
function medsPage() {
  if (med) return medView(med);
  return `<header class="hero" style="--c:#0A84FF"><p class="kicker">${MEDS.length} psychiatric medications</p><h1>Medications</h1><p class="lede">Search any drug to light up where it acts in the brain — blocked, partially reduced or boosted.</p></header>
  <label class="search">${IC.search}<input id="q" type="search" placeholder="Drug, class or receptor (e.g. D2, SERT)" value="${esc(medQ)}" autocomplete="off" enterkeyhint="search" aria-label="Search medications"></label>
  <div class="chips" id="cats">${['all', ...CATS.map(c => c[0])].map(k => `<button class="chip" data-cat="${k}" aria-pressed="${medCat === k}">${CATL[k]}</button>`).join('')}</div>
  <div id="medlist">${medRows(filteredMeds())}</div>`;
}
function medView(r) {
  const e = medEffects(r), ts = parseT(r[3]);
  const bySys = SYSL.filter(s => e.out[s.id]).map(s => `<section class="group"><h3 style="color:${s.accent}">${s.name}</h3><ul class="list">${Object.entries(e.out[s.id]).map(([pid, h]) =>
    `<li><button class="row" data-sp="${s.id}:${pid}"><i class="sw" style="--c:${h.col}"></i><span><b>${s.pathways[pid].name}</b><small>${effWord(h.rate)} · ${TG[h.t.c][0]}</small></span>${IC.chev}</button></li>`).join('')}</ul></section>`).join('');
  return `<button class="back" data-back>${IC.back}Medications</button>
  <header class="hero" style="--c:#0A84FF"><p class="kicker">${CATL[r[1]]}</p><h1>${r[0]}</h1><p class="lede">${r[2]}</p></header>
  <div class="chips">${ts.map(t => { const k = ACT[t.a][1], c = k === 'block' ? '#FF453A' : k === 'partial' ? '#FFD60A' : '#63E6E2'; return `<span class="chip" style="cursor:default"><i class="sw" style="--c:${c}"></i>${TG[t.c][0]} · ${t.w ? 'weak ' : ''}${ACT[t.a][0]}</span>`; }).join('')}</div>
  <ul class="cells"><li><dt>Used for</dt><dd>${r[4]}</dd></li><li><dt>How it works</dt><dd>${r[5]}</dd></li><li><dt>Key side effects</dt><dd>${r[6]}</dd></li></ul>
  ${bySys || `<p class="note" style="--c:#0A84FF">${e.nodes.size ? 'Acts on the suprachiasmatic nucleus (highlighted).' : 'Acts outside the pathways modelled here (for example peripherally).'}</p>`}
  <p class="small">Educational summary only. Always check current prescribing information and local guidelines.</p>`;
}
function aboutPage() {
  const np = ALLP.length, ns = STRUCTURES.length;
  return `<header class="hero" style="--c:#BF5AF2"><p class="kicker">Version 3.1 · November 2026</p><h1>About</h1><p class="lede">An interactive 3D atlas of the brain's neurotransmitter systems, the addiction and named circuits built on them, and the medications psychiatry uses to change them.</p></header>
  <div class="made"><small>Made by</small><b>SKÆNDY</b></div>
  <div class="stats"><div><b>${SYSL.length}</b><span>systems and circuits</span></div><div><b>${np}</b><span>pathways</span></div><div><b>${MEDS.length}</b><span>medications</span></div><div><b>${ns}</b><span>brain structures</span></div></div>
  <div class="card"><h3>How to use</h3><p>Pick a group in the top bar — neurotransmitters, addiction or named circuits — then a system in the row beneath it and a pathway in the list. Switch clinical states at the bottom to watch the flow change.</p><p>Tap any structure to fade, hide or isolate it, or open Layers to control every structure at once. Cut-away removes the right hemisphere to reveal the deep nuclei.</p><p>In Medications, search a drug to see exactly which pathways it blocks or boosts. Exam mode turns everything into quizzes and flashcards.</p></div>
  <div class="card"><h3>Please note</h3><p>Nucleus positions are approximate MNI coordinates and pathways are drawn on one side, though all are bilateral. This is a teaching tool, not a substitute for clinical judgement or prescribing information.</p><p>© 2026 SKÆNDY. All rights reserved.</p></div>`;
}
function examPage() {
  const segs = [['quiz', 'Quiz'], ['cards', 'Flashcards']], si = exam.mode === 'quiz' ? 0 : 1;
  let body = '';
  if (exam.mode === 'quiz') {
    const qs = exam.qs;
    if (!qs) body = `<section class="group"><h3>Topic</h3><div class="chips">${[['all', 'Everything'], ['path', 'Pathways'], ['rec', 'Receptors'], ['drug', 'Medications']].map(([k, l]) => `<button class="chip" data-xt="${k}" aria-pressed="${exam.topic === k}">${l}</button>`).join('')}</div></section>
      <button class="cta" data-xstart>Start 10-question quiz</button>${best ? `<p class="small" style="text-align:center;margin-top:10px">Best score: ${best} / 10</p>` : ''}`;
    else if (exam.i >= qs.length) {
      const pct = exam.score / qs.length;
      body = `<div class="result"><div class="ring" style="--p:${pct}"><b>${exam.score}</b><span>of ${qs.length}</span></div><h2>${pct >= .8 ? 'Excellent work' : pct >= .5 ? 'Good effort' : 'Keep practising'}</h2><p class="small">${best ? `Best: ${best} / 10` : ''}</p></div>
      <button class="cta" data-xstart>New quiz</button><button class="cta ghost" data-xreset>Change topic</button>`;
    } else {
      const q = qs[exam.i], done = exam.picked !== null;
      body = `<div class="prog"><i style="width:${(exam.i / qs.length) * 100}%"></i></div><p class="small">Question ${exam.i + 1} of ${qs.length} · Score ${exam.score}</p>
      <h2 class="qq">${q.q}</h2><div class="opts">${q.o.map((o, i) => `<button class="opt${done ? (o === q.a ? ' ok' : i === exam.picked ? ' no' : '') : ''}" data-xo="${i}" ${done ? 'disabled' : ''}>${o}</button>`).join('')}</div>
      ${done ? `<p class="note" style="--c:${q.o[exam.picked] === q.a ? '#34C759' : '#FF6B6B'}"><b>${q.o[exam.picked] === q.a ? 'Correct.' : 'Not quite.'}</b> ${q.ex}</p>${q.hl || q.med ? '<p class="small">Highlighted in the 3D brain.</p>' : ''}<button class="cta" data-xnext>${exam.i + 1 < qs.length ? 'Next question' : 'See result'}</button>` : ''}`;
    }
  } else {
    const cs = exam.cards || (exam.cards = EX.cards(exam.deck)), c = cs[exam.ci];
    body = `<div class="chips">${[['path', 'Pathways'], ['rec', 'Receptors'], ['drug', 'Medications']].map(([k, l]) => `<button class="chip" data-xd="${k}" aria-pressed="${exam.deck === k}">${l}</button>`).join('')}</div>
    <button class="flash${exam.flip ? ' flip' : ''}" data-xflip aria-label="Flip card"><span class="face front"><small>${c.sub}</small><b>${c.f}</b><em>Tap to reveal</em></span>
    <span class="face back"><b>${c.f}</b>${c.b.map(([k, v]) => `<span><small>${k}</small>${v}</span>`).join('')}</span></button>
    <div class="cnav"><button class="cta ghost" data-xp>Previous</button><span class="small">${exam.ci + 1} / ${cs.length}</span><button class="cta ghost" data-xn>Next</button></div>`;
  }
  return `<header class="hero" style="--c:#8E8EF5"><p class="kicker">Exam mode · built from ${ALLP.length} pathways and ${MEDS.length} drugs</p><h1>Test yourself</h1><p class="lede">Multiple-choice questions and flashcards generated from everything in the atlas. Answers light up in the 3D brain.</p></header>
  <div class="seg" role="tablist" style="--i:${si};--n:2"><i></i>${segs.map(([k, l]) => `<button role="tab" data-xm="${k}" aria-selected="${exam.mode === k}">${l}</button>`).join('')}</div>${body}`;
}
function setExamHL(h) { examHL = h; computeTargets(); renderStates(); if (h?.p) { const P = SYS[h.sys].pathways[h.p], c = new THREE.Vector3(); P.nodes.forEach(k => c.add(NODES[k].v)); goalT = c.divideScalar(P.nodes.size); goalD = Math.min(baseD, 10); } else { goalT = HOME.clone(); goalD = baseD; } }
function render(anim) {
  show(SYS[tab] ? sysPage() : tab === 'medications' ? medsPage() : tab === 'exam' ? examPage() : aboutPage(), anim);
  renderStates();
}
function renderStates() {
  const whole = `<button class="sa" data-all aria-pressed="${showAll}" title="Show the whole brain instead of only affected areas">${showAll ? IC.eye : IC.eyeoff}<span>${showAll ? 'Whole brain' : 'Affected only'}</span></button>`;
  if (SYS[tab]) {
    statesEl.hidden = false;
    statesEl.innerHTML = Object.entries(sys.states).map(([k, s]) => `<button data-s="${k}" aria-pressed="${k === state}">${s.name}</button>`).join('') + (state !== 'normal' ? whole : '');
  } else if (curEff) {
    statesEl.hidden = false;
    statesEl.innerHTML = `<div class="leg"><span><em style="--c:#FF6B6B"></em>Blocks</span><span><em style="--c:#FFD60A"></em>Partial</span><span><em style="--c:#63E6E2"></em>Boosts</span></div>` + whole;
  } else statesEl.hidden = true;
}
statesEl.addEventListener('click', e => {
  if (e.target.closest('[data-all]')) { showAll = !showAll; computeTargets(); renderStates(); return; }
  const b = e.target.closest('[data-s]'); if (!b) return; state = b.dataset.s; computeTargets(); renderStates();
  if (sel) show(pathView(sel), 'in-u'); else if (sub === 'syn' || selNode) { } else show(sysPage(), null, true);
});
function choose(id, anim = 'in-r') {
  sel = id; selNode = null; computeTargets();
  if (id) { const c = new THREE.Vector3(), P = sys.pathways[id]; P.nodes.forEach(k => c.add(NODES[k].v)); goalT = c.divideScalar(P.nodes.size); goalD = Math.min(baseD, 9.5); }
  else { goalT = HOME.clone(); goalD = baseD; }
  show(sysPage(), anim);
}
function openMed(s) { history.replaceState(null, '', '#med-' + s); apply('med-' + s, true); if (small()) scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); }
sheet.addEventListener('click', e => {
  const t = e.target;
  if (tab === 'exam') {
    const xm = t.closest('[data-xm]'); if (xm) { exam.mode = xm.dataset.xm; setExamHL(null); show(examPage(), 'in-u'); return; }
    const xt = t.closest('[data-xt]'); if (xt) { exam.topic = xt.dataset.xt; show(examPage(), null, true); return; }
    if (t.closest('[data-xstart]')) { exam.qs = EX.quiz(10, exam.topic); exam.i = 0; exam.score = 0; exam.picked = null; setExamHL(null); show(examPage(), 'in-r'); return; }
    if (t.closest('[data-xreset]')) { exam.qs = null; setExamHL(null); show(examPage(), 'in-l'); return; }
    const xo = t.closest('[data-xo]'); if (xo && exam.picked === null) {
      const q = exam.qs[exam.i]; exam.picked = +xo.dataset.xo; if (q.o[exam.picked] === q.a) exam.score++;
      setExamHL(q.hl || (q.med ? { med: q.med } : null)); show(examPage(), null, true); return;
    }
    if (t.closest('[data-xnext]')) {
      exam.i++; exam.picked = null; setExamHL(null);
      if (exam.i >= exam.qs.length && exam.score > best) { best = exam.score; try { localStorage.setItem('bp-best', best); } catch (e) { } }
      show(examPage(), 'in-r'); return;
    }
    const xd = t.closest('[data-xd]'); if (xd) { exam.deck = xd.dataset.xd; exam.cards = null; exam.ci = 0; exam.flip = false; setExamHL(null); show(examPage(), 'in-u'); return; }
    const card = () => exam.cards[exam.ci], hlCard = () => { const c = card(); setExamHL(c.hl || (c.med ? { med: c.med } : null)); };
    if (t.closest('[data-xflip]')) { exam.flip = !exam.flip; t.closest('[data-xflip]').classList.toggle('flip', exam.flip); if (exam.flip) hlCard(); return; }
    if (t.closest('[data-xn]') || t.closest('[data-xp]')) { const n = exam.cards.length; exam.ci = (exam.ci + (t.closest('[data-xn]') ? 1 : n - 1)) % n; exam.flip = false; setExamHL(null); show(examPage(), t.closest('[data-xn]') ? 'in-r' : 'in-l'); return; }
  }
  const sb = t.closest('[data-sub]'); if (sb) { sub = sb.dataset.sub; show(sysPage(), 'in-u'); return; }
  const p = t.closest('[data-p]'); if (p) { choose(p.dataset.p); return; }
  const md = t.closest('[data-med]'); if (md) { openMed(md.dataset.med); return; }
  const tg = t.closest('[data-tabgo]'); if (tg) { const k = selNode; go(tg.dataset.tabgo); selNode = k; show(sysPage(), 'in-r'); return; }
  const sp = t.closest('[data-sp]'); if (sp) { const [s, pid] = sp.dataset.sp.split(':'); go(s); choose(pid); return; }
  const c = t.closest('[data-cat]'); if (c) { medCat = c.dataset.cat; $('#cats').querySelectorAll('[data-cat]').forEach(x => x.setAttribute('aria-pressed', x === c)); $('#medlist').innerHTML = medRows(filteredMeds()); return; }
  if (t.closest('[data-back]')) {
    if (tab === 'medications') { history.replaceState(null, '', '#medications'); med = null; computeTargets(); show(medsPage(), 'in-l'); renderStates(); }
    else if (selNode && sel) { selNode = null; show(sysPage(), 'in-l'); }
    else { selNode = null; choose(null, 'in-l'); }
  }
});
sheet.addEventListener('input', e => { if (e.target.id === 'q') { medQ = e.target.value; $('#medlist').innerHTML = medRows(filteredMeds()); } });

/* ---------- layers + callout ---------- */
const layersEl = $('#layers'), callout = $('#callout'), tip = $('#tip');
function layersHTML() {
  return `<h2>Brain layers<button class="x" data-lclose aria-label="Close" style="margin-left:auto">${IC.x}</button></h2>
  <div class="pre">${[['glass', 'Glass brain'], ['deep', 'Deep structures'], ['solid', 'Solid'], ['none', 'Pathways only']].map(([k, l]) => `<button data-pre="${k}">${l}</button>`).join('')}</div>
  ${GROUPS.map(g => `<h3>${g}</h3>` + Object.values(ST).filter(o => o.g === g).map(o => `<div class="lrow${o.on ? '' : ' off'}" data-row="${o.id}"><button class="nm" data-focus="${o.id}"><i class="sw" style="--c:${o.col}"></i>${o.name}</button>
    <button class="eye" data-eye="${o.id}" aria-pressed="${o.on}" aria-label="Show ${o.name}">${o.on ? IC.eye : IC.eyeoff}</button>
    <input type="range" min="0" max="100" value="${o.v}" data-op="${o.id}" aria-label="${o.name} opacity"></div>`).join('')).join('')}`;
}
function syncRow(id) {
  const o = ST[id], r = layersEl.querySelector(`[data-row="${id}"]`); if (!r) return;
  r.classList.toggle('off', !o.on); const e = r.querySelector('.eye'); e.setAttribute('aria-pressed', o.on); e.innerHTML = o.on ? IC.eye : IC.eyeoff; r.querySelector('input').value = o.v;
}
function toggleLayers(open) {
  open = open ?? layersEl.hidden; layersEl.hidden = !open; document.body.classList.toggle('lo', open); $('#bLayers').setAttribute('aria-expanded', open);
  if (open) layersEl.innerHTML = layersHTML();
}
$('#bLayers').addEventListener('click', () => toggleLayers());
const PRE = {
  glass: o => o.def, deep: o => o.g === 'Cerebrum' ? 0 : o.id === 'cereb' ? 10 : o.g === 'Brainstem' ? 30 : Math.max(o.def, 70),
  solid: o => o.g === 'Cerebrum' || o.id === 'cereb' ? 100 : Math.max(o.def, 60), none: () => 0
};
layersEl.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('[data-lclose]')) return toggleLayers(false);
  const p = t.closest('[data-pre]'); if (p) { for (const o of Object.values(ST)) { o.v = PRE[p.dataset.pre](o); o.on = true; } layersEl.innerHTML = layersHTML(); refreshCallout(); return; }
  const ey = t.closest('[data-eye]'); if (ey) { const o = ST[ey.dataset.eye]; o.on = !o.on; if (o.on && o.v < 5) o.v = o.def; syncRow(o.id); refreshCallout(); return; }
  const f = t.closest('[data-focus]'); if (f) pickStruct(f.dataset.focus, true);
});
layersEl.addEventListener('input', e => { const id = e.target.dataset.op; if (!id) return; const o = ST[id]; o.v = +e.target.value; o.on = o.v > 0; syncRow(id); refreshCallout(); });
function pickStruct(id, focus) {
  selStruct = id; const o = ST[id];
  callout.hidden = false; callout.style.animation = 'none'; void callout.offsetWidth; callout.style.animation = '';
  refreshCallout();
  if (focus && o.meshes[0]) { const b = new THREE.Box3(); o.meshes.forEach(m => b.expandByObject(m)); goalT = b.getCenter(new THREE.Vector3()); goalD = Math.max(5, Math.min(baseD, b.getSize(new THREE.Vector3()).length() * 2.4)); }
}
function refreshCallout() {
  if (!selStruct) { callout.hidden = true; return; }
  const o = ST[selStruct], faded = o.on && o.v < o.def * .5, iso = isolated === selStruct;
  callout.innerHTML = `<div class="ch"><i class="sw" style="--c:${o.col}"></i><div><b>${o.name}</b><small>${o.g}</small></div><button class="x" data-cx aria-label="Close">${IC.x}</button></div>
  <p>${o.d}</p><div class="acts"><button data-ca="fade" aria-pressed="${faded}">Fade</button><button data-ca="hide" aria-pressed="${!o.on}">${o.on ? 'Hide' : 'Show'}</button><button data-ca="iso" aria-pressed="${iso}">Isolate</button><button data-ca="all">Show all</button></div>`;
}
let isolated = null, saved = null;
callout.addEventListener('click', e => {
  const t = e.target; if (t.closest('[data-cx]')) { selStruct = null; callout.hidden = true; return; }
  const a = t.closest('[data-ca]')?.dataset.ca; if (!a) return; const o = ST[selStruct];
  if (a === 'fade') { o.on = true; o.v = o.v < o.def * .5 ? o.def : Math.round(o.def * .25); }
  if (a === 'hide') { o.on = !o.on; if (o.on && o.v < 5) o.v = o.def; }
  if (a === 'iso') {
    if (isolated === o.id) { for (const x of Object.values(ST)) { x.v = saved[x.id][0]; x.on = saved[x.id][1]; } isolated = null; }
    else { if (!isolated) saved = Object.fromEntries(Object.values(ST).map(x => [x.id, [x.v, x.on]])); for (const x of Object.values(ST)) { x.on = true; x.v = x === o ? Math.max(x.def, 75) : 4; } isolated = o.id; }
  }
  if (a === 'all') { for (const x of Object.values(ST)) { x.v = x.def; x.on = true; } isolated = null; }
  refreshCallout(); if (!layersEl.hidden) layersEl.innerHTML = layersHTML();
});
function applyTheme() {
  document.documentElement.dataset.mode = light ? 'light' : 'dark';
  scene.background = light ? BG_LIGHT : BG_DARK; if (stars) stars.visible = !light; bloom.enabled = !light;
  for (const o of Object.values(ST)) o.mat.uniforms.lm.value = light ? 1 : 0;
  for (const P of ALLP) { const m = P.pts.material; m.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending; m.color.copy(hdr(P.col, light ? .9 : 1.7)); m.needsUpdate = true; }
  const b = $('#bTheme'); b.innerHTML = light ? IC.moon : IC.sun; b.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode'); b.title = b.getAttribute('aria-label');
  try { localStorage.setItem('bp-mode', light ? 'light' : 'dark'); } catch (e) { }
}
$('#bTheme').addEventListener('click', () => { light = !light; applyTheme(); if (stopSyn && tab !== 'about') { } });
function setCut(v) { cutOn = v; for (const o of Object.values(ST)) { o.mat.clippingPlanes = o.cut && cutOn ? CUT : null; o.mat.needsUpdate = true; } $('#bCut').setAttribute('aria-pressed', cutOn); }
$('#bCut').addEventListener('click', () => setCut(!cutOn));
$('#bReset').addEventListener('click', () => { goalT = HOME.clone(); goalD = baseD; const d = HOMEDIR.clone().multiplyScalar(cam.position.distanceTo(ctl.target)); camSweep = { from: cam.position.clone().sub(ctl.target), to: d, t: 0 }; });
$('#bLabels').addEventListener('click', e => { showLabels = !showLabels; e.currentTarget.setAttribute('aria-pressed', showLabels); });
$('#bSpin').addEventListener('click', e => { ctl.autoRotate = !ctl.autoRotate; clearTimeout(idle); e.currentTarget.setAttribute('aria-pressed', ctl.autoRotate); });
addEventListener('keydown', e => { if (e.key === 'Escape') { toggleLayers(false); selStruct = null; callout.hidden = true; } });
let camSweep = null;

/* ---------- picking ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function hit(e) {
  const r = cv.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, cam);
  const nh = ray.intersectObjects(nodeMeshes.filter(m => m.visible && NODES[m.userData.nk].vis > .3))[0];
  if (nh) return { node: nh.object.userData.nk };
  const sh = ray.intersectObjects(picks.filter(m => m.visible && ST[m.userData.sid].cur > .06))[0];
  return sh ? { st: sh.object.userData.sid } : null;
}
let down = null, lastHover = 0;
cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
cv.addEventListener('pointerup', e => {
  if (!down) return; const dx = e.clientX - down[0], dy = e.clientY - down[1]; down = null; if (dx * dx + dy * dy > 36) return;
  const h = hit(e);
  if (h?.node) {
    const k = h.node;
    if (SYS[tab]) { selNode = k; show(nodeView(k), 'in-r'); }
    else { const P = NODES[k].pw.find(P => P.vis > .3) || NODES[k].pw[0]; if (P) { go(P.sys.id); selNode = k; show(nodeView(k), 'in-r'); } }
    if (small()) sheet.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  } else if (h?.st) pickStruct(h.st);
});
cv.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || e.buttons) { tip.style.opacity = 0; return; }
  const now = performance.now(); if (now - lastHover < 70) return; lastHover = now;
  const h = hit(e), r = stage.getBoundingClientRect();
  hoverStruct = h?.st || null; hoverNode = h?.node || null;
  const txt = h?.node ? NODES[h.node].n : h?.st ? ST[h.st].name : '';
  if (txt) { tip.textContent = txt; tip.style.transform = `translate(${e.clientX - r.left + 14}px,${e.clientY - r.top + 14}px)`; tip.style.opacity = 1; cv.style.cursor = 'pointer'; }
  else { tip.style.opacity = 0; cv.style.cursor = ''; }
});
cv.addEventListener('pointerleave', () => { tip.style.opacity = 0; hoverStruct = null; hoverNode = null; });
ctl.addEventListener('start', () => {
  goalT = null; goalD = null; camSweep = null; if (!ctl.autoRotate) return; ctl.autoRotate = false; clearTimeout(idle);
  idle = setTimeout(() => { if ($('#bSpin').getAttribute('aria-pressed') === 'true') ctl.autoRotate = !RM; }, 9000);
});

/* ---------- layout ---------- */
function size() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); composer.setSize(w, h); composer.setPixelRatio(renderer.getPixelRatio()); cam.aspect = w / h;
  let free = w;
  if (!small()) {
    const R = sheet.getBoundingClientRect().left; free = R - 70;
    cam.setViewOffset(w, h, (w - R) / 2 - 35, 18, w, h);
    statesEl.style.left = (70 + free / 2) + 'px'; statesEl.style.maxWidth = (free - 20) + 'px';
  } else { cam.clearViewOffset(); statesEl.style.left = ''; statesEl.style.maxWidth = ''; }
  cam.updateProjectionMatrix();
  const fit = Math.max(12, 10.8 / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * (free / h)));
  if (Math.abs(fit - baseD) > .3) { baseD = fit; if (!sel) goalD = baseD; }
  moveInd();
}
new ResizeObserver(size).observe(document.body);

/* ---------- loop ---------- */
const clock = new THREE.Clock(), tmp = new THREE.Vector3();
const ease = x => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime, now = performance.now();
  // anatomy fades (staggered intro)
  for (const o of Object.values(ST)) {
    const intro = brainReady ? ease((now - introT0 - o.i * 45) / 900) : 0;
    let base = o.on ? o.v : 0;
    if (FOCUS) base = FOCUS.has(o.id) ? (o.on ? Math.max(o.v, 58) : 0) : Math.min(base, 3);
    const goal = base / 50 * intro;
    o.cur += (goal - o.cur) * Math.min(1, dt * 7);
    o.hl += ((selStruct === o.id ? 1 : hoverStruct === o.id ? .55 : 0) - o.hl) * Math.min(1, dt * 10);
    o.mat.uniforms.a.value = o.cur; o.mat.uniforms.hl.value = o.hl;
    const v = o.cur > .004; for (const m of o.meshes) m.visible = v;
  }
  // pathways
  const pin = brainReady ? ease((now - introT0 - 900) / 800) : 0;
  for (const Sy of SYSL) Sy.live = false;
  for (const P of ALLP) {
    P.vis += (P.target * pin - P.vis) * Math.min(1, dt * 5); P.rate += (P.goal - P.rate) * Math.min(1, dt * 2.5);
    if (P.vis < .004) { P.pts.material.opacity = 0; P.coreM.opacity = 0; P.sheathM.opacity = 0; continue; }
    P.sys.live = true; P.phase += dt * .55 * P.rate * (RM ? .35 : 1);
    const pos = P.pos; let q = 0;
    for (const m of P.meta) {
      const c = P.curves[m.c], L = c.lut, u = ((m.b + P.phase * m.s / c.len) % 1) * 200, i = u | 0, f = u - i, A = L[i], B = L[i + 1];
      pos[q++] = A.x + (B.x - A.x) * f + m.j.x; pos[q++] = A.y + (B.y - A.y) * f + m.j.y; pos[q++] = A.z + (B.z - A.z) * f + m.j.z;
    }
    P.pts.geometry.attributes.position.needsUpdate = true;
    const r = Math.min(P.rate, 2.6);
    P.pts.material.opacity = P.vis * Math.min(1, .25 + .45 * r); P.pts.material.size = (P.minor ? .11 : .14) * (.7 + .3 * r);
    P.coreM.opacity = .85 * P.vis; P.coreM.color.copy(hdr(P.col, light ? .78 : .5 + .3 * r)); P.sheathM.opacity = (light ? .22 : .15) * P.vis;
  }
  for (const Sy of SYSL) {
    Sy.group.visible = Sy.live;
    for (const { ring, P } of Sy.rings) {
      const on = P.ring ? .95 * P.vis : 0; ring.material.opacity += (on - ring.material.opacity) * Math.min(1, dt * 4);
      if (P.ring) ring.material.color.set(P.ring).multiplyScalar(light ? .95 : 1.5);
      ring.quaternion.copy(cam.quaternion); ring.scale.setScalar(1 + (RM ? 0 : .12 * Math.sin(t * 4)));
    }
  }
  // nodes + labels
  const w = stage.clientWidth, h = stage.clientHeight, cand = [];
  const extra = curEff?.nodes || new Set();
  for (const k in NODES) {
    const o = NODES[k]; let v = 0, hot = 0, col = null;
    for (const P of o.pw) if (P.vis > v) { v = P.vis; col = P.col; if (P.term.includes(k)) hot = P.rate; }
    if (extra.has(k)) { v = Math.max(v, pin); col = '#FFD60A'; hot = 1.9; }
    o.vis = v;
    const on = v > .01; o.glass.visible = o.core.visible = on;
    if (!on) { o.lab.style.opacity = 0; continue; }
    const sc = SYS[tab] && sys.nodeCol[k] ? sys.nodeCol[k] : col;
    o.core.material.color.copy(hdr(sc, light ? .85 : 1.15)); o.core.material.opacity = Math.max(.15, v); o.glass.material.opacity = .3 * v;
    o.core.scale.setScalar(hot > 1.5 ? 1.15 + .2 * Math.sin(t * 7) : hot && hot < .5 ? .7 : 1);
    let pri = 0;
    if (hoverNode === k || selNode === k) pri = 4;
    else if (SYS[tab]) pri = sel ? (sys.pathways[sel].nodes.has(k) ? 2 : 0) : (o.pw.some(P => P.sys === sys && (P.main === k && !P.minor)) ? 2 : o.m ? 1 : 0);
    else if (tab === 'medications' && curEff) pri = extra.has(k) ? 3 : o.pw.some(P => P.vis > .5 && (P.term.includes(k) || P.main === k)) ? 1 : 0;
    if (!showLabels || !pri || v < .3) { o.lab.style.opacity = 0; continue; }
    tmp.copy(o.v).project(cam); if (tmp.z > 1) { o.lab.style.opacity = 0; continue; }
    cand.push({ o, pri, x: (tmp.x * .5 + .5) * w, y: (-tmp.y * .5 + .5) * h, z: tmp.z, col: sc });
  }
  cand.sort((a, b) => b.pri - a.pri || a.z - b.z);
  const placed = [];
  for (const c of cand) {
    const bw = c.o.s.length * 7.2 + 34, x0 = c.x + 12, y0 = c.y - 12;
    if (placed.some(p => x0 < p[0] + p[2] && x0 + bw > p[0] && y0 < p[1] + 26 && y0 + 26 > p[1])) { c.o.lab.style.opacity = 0; continue; }
    placed.push([x0, y0, bw]); c.o.lab.style.transform = `translate(${c.x}px,${c.y}px)`; c.o.lab.style.opacity = 1; c.o.lab.style.setProperty('--c', c.col);
  }
  // camera
  if (!brainReady || now - introT0 < 2200) { const k = brainReady ? ease((now - introT0) / 2200) : 0; const d = baseD * (2.2 - 1.2 * k), dir = cam.position.clone().sub(ctl.target); if (dir.lengthSq() < 1e-6) dir.copy(HOMEDIR); cam.position.copy(ctl.target).add(dir.setLength(d)); }
  else {
    if (goalT) { ctl.target.lerp(goalT, .07); if (ctl.target.distanceTo(goalT) < .005) goalT = null; }
    if (goalD) { const d = cam.position.clone().sub(ctl.target), L = d.length(); d.setLength(L + (goalD - L) * .07); cam.position.copy(ctl.target).add(d); if (Math.abs(L - goalD) < .01) goalD = null; }
    if (camSweep) { camSweep.t = Math.min(1, camSweep.t + dt * 1.4); const L = cam.position.distanceTo(ctl.target); const d = camSweep.from.clone().normalize().lerp(camSweep.to.clone().normalize(), ease(camSweep.t)).setLength(L); cam.position.copy(ctl.target).add(d); if (camSweep.t >= 1) camSweep = null; }
  }
  ctl.update(); composer.render();
}

applyTheme();
apply(location.hash.slice(1) || "dopamine");
size(); frame();
console.log("%cBrain Pathways · © 2026 SKÆNDY · All rights reserved", "font-weight:600");
setTimeout(() => $('#intro').classList.add('out'), RM ? 0 : 1500);
setTimeout(() => $('#intro').remove(), RM ? 50 : 2600);
