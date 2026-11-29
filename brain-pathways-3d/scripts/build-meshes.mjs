// Builds realistic brain meshes from open data at build time.
//  - Cortex: FreeSurfer fsaverage5 pial surface bundled in nilearn (BSD-3) — https://github.com/nilearn/nilearn
//  - Labels / deep structures: Hammersmith (Hammers) maximum-probability atlas in MNI152 space,
//    distributed by neurodata/neuroparc (Apache-2.0) — https://github.com/neurodata/neuroparc
// Output: public/brain.json — manifest plus base64-packed Int16 positions (MNI mm × 100) and indices.
import fs from 'node:fs';
import path from 'node:path';
import { unzipSync, gunzipSync, unzlibSync } from 'fflate';
import iso from 'isosurface';

const OUT = 'public', CACHE = '.cache';
const WHEEL_JSON = 'https://pypi.org/pypi/nilearn/0.14.1/json';
const HAMMERS = 'https://raw.githubusercontent.com/neurodata/neuroparc/master/atlases/label/Human/Hammersmith_space-MNI152NLin6_res-1x1x1.nii.gz';
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(CACHE, { recursive: true });
if (fs.existsSync(path.join(OUT, 'brain.json')) && !process.env.FORCE_MESH) { console.log('meshes: cached'); process.exit(0); }

async function get(url, name) {
  const f = path.join(CACHE, name);
  if (fs.existsSync(f)) return new Uint8Array(fs.readFileSync(f));
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
  const b = new Uint8Array(await r.arrayBuffer()); fs.writeFileSync(f, b); return b;
}

/* ---------- GIfTI ---------- */
function gifti(buf) {
  const xml = new TextDecoder().decode(gunzipSync(buf)); const out = [];
  for (const m of xml.matchAll(/<DataArray([^>]*)>([\s\S]*?)<\/DataArray>/g)) {
    const a = m[1], d = m[2].match(/<Data>([\s\S]*?)<\/Data>/)[1].trim();
    let raw = Uint8Array.from(Buffer.from(d, 'base64'));
    if (/GZipBase64Binary/.test(a)) raw = unzlibSync(raw);
    const ab = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
    out.push(/INT32/.test(a) ? new Int32Array(ab) : new Float32Array(ab));
  }
  return out;
}

/* ---------- NIfTI-1 ---------- */
function nifti(buf) {
  const b = gunzipSync(buf), dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const dim = [1, 2, 3].map(i => dv.getInt16(40 + 2 * i, true)), dt = dv.getInt16(70, true), off = dv.getFloat32(108, true);
  const srow = [0, 1, 2].map(r => [0, 1, 2, 3].map(c => dv.getFloat32(280 + 16 * r + 4 * c, true)));
  const n = dim[0] * dim[1] * dim[2], data = new Uint16Array(n), start = Math.round(off);
  for (let i = 0; i < n; i++) data[i] = dt === 2 ? b[start + i] : dt === 4 || dt === 512 ? dv.getUint16(start + 2 * i, true) : dt === 8 ? dv.getInt32(start + 4 * i, true) : Math.round(dv.getFloat32(start + 4 * i, true));
  return { dim, data, srow };
}
const v2w = (S, i, j, k) => [0, 1, 2].map(r => S[r][0] * i + S[r][1] * j + S[r][2] * k + S[r][3]);
function inv3(S) {
  const [a, b, c] = S[0], [d, e, f] = S[1], [g, h, i] = S[2];
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C;
  const M = [[A, -(b * i - c * h), b * f - c * e], [B, a * i - c * g, -(a * f - c * d)], [C, -(a * h - b * g), a * e - b * d]].map(r => r.map(x => x / det));
  return p => { const q = [p[0] - S[0][3], p[1] - S[1][3], p[2] - S[2][3]]; return [0, 1, 2].map(r => M[r][0] * q[0] + M[r][1] * q[1] + M[r][2] * q[2]); };
}

/* ---------- Hammers label groups ---------- */
const G = {
  hipp: [1, 2], amyg: [3, 4], temporal: [5, 6, 7, 8, 11, 12, 13, 14, 15, 16, 30, 31, 82, 83], parahip: [9, 10], cereb: [17, 18], stem: [19],
  insula: [20, 21], occipital: [22, 23, 64, 65, 66, 67], cingulate: [24, 25, 26, 27],
  frontal: [28, 29, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 68, 69, 70, 71, 72, 73, 76, 77, 78, 79, 80, 81], parietal: [32, 33, 60, 61, 62, 63],
  caud: [34, 35], acc: [36, 37], put: [38, 39], thal: [40, 41], pall: [42, 43], cc: [44], latv: [45, 46, 47, 48], v3: [49], sn: [74, 75]
};
const LOBE = {}; for (const [k, ids] of Object.entries({ frontal: G.frontal, parietal: G.parietal, temporal: G.temporal, occipital: G.occipital, insula: G.insula, limbic: [...G.cingulate, ...G.parahip] })) for (const i of ids) LOBE[i] = k;
const CORTEX = new Set(Object.keys(LOBE).map(Number));

/* ---------- smoothing ---------- */
function neighbours(nv, idx) {
  const nb = Array.from({ length: nv }, () => new Set());
  for (let t = 0; t < idx.length; t += 3) { const a = idx[t], b = idx[t + 1], c = idx[t + 2]; nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
  return nb.map(s => [...s]);
}
function taubin(P, idx, it = 12, lam = .5, mu = -.53) {
  const nv = P.length / 3, nb = neighbours(nv, idx), T = new Float32Array(P.length);
  for (let n = 0; n < it * 2; n++) {
    const f = n % 2 ? mu : lam;
    for (let v = 0; v < nv; v++) {
      const N = nb[v]; if (!N.length) { T[3 * v] = P[3 * v]; T[3 * v + 1] = P[3 * v + 1]; T[3 * v + 2] = P[3 * v + 2]; continue; }
      let x = 0, y = 0, z = 0; for (const u of N) { x += P[3 * u]; y += P[3 * u + 1]; z += P[3 * u + 2]; }
      const k = 1 / N.length;
      T[3 * v] = P[3 * v] + f * (x * k - P[3 * v]); T[3 * v + 1] = P[3 * v + 1] + f * (y * k - P[3 * v + 1]); T[3 * v + 2] = P[3 * v + 2] + f * (z * k - P[3 * v + 2]);
    }
    P.set(T);
  }
  return P;
}

/* ---------- volume → surface ---------- */
function surface(V, test, { blur = 1, step = 1, smooth = 10 } = {}) {
  const [X, Y, Z] = V.dim; let x0 = X, y0 = Y, z0 = Z, x1 = 0, y1 = 0, z1 = 0;
  for (let k = 0; k < Z; k++) for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) {
    const l = V.data[i + X * (j + Y * k)]; if (l && test(l, i, j, k)) { x0 = Math.min(x0, i); y0 = Math.min(y0, j); z0 = Math.min(z0, k); x1 = Math.max(x1, i); y1 = Math.max(y1, j); z1 = Math.max(z1, k); }
  }
  if (x1 < x0) return null;
  const p = 3; x0 -= p; y0 -= p; z0 -= p; x1 += p; y1 += p; z1 += p;
  const nx = x1 - x0 + 1, ny = y1 - y0 + 1, nz = z1 - z0 + 1;
  let F = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const I = i + x0, J = j + y0, K = k + z0;
    if (I < 0 || J < 0 || K < 0 || I >= X || J >= Y || K >= Z) continue;
    const l = V.data[I + X * (J + Y * K)]; if (l && test(l, I, J, K)) F[i + nx * (j + ny * k)] = 1;
  }
  for (let r = 0; r < blur; r++) for (const ax of [0, 1, 2]) {
    const G2 = new Float32Array(F.length), s = [1, nx, nx * ny][ax], n = [nx, ny, nz][ax];
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const id = i + nx * (j + ny * k), c = [i, j, k][ax];
      G2[id] = .5 * F[id] + .25 * (c > 0 ? F[id - s] : 0) + .25 * (c < n - 1 ? F[id + s] : 0);
    }
    F = G2;
  }
  const dims = [Math.ceil(nx / step), Math.ceil(ny / step), Math.ceil(nz / step)];
  const pot = (x, y, z) => { const i = Math.round(x), j = Math.round(y), k = Math.round(z); if (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz) return .5; return .5 - F[i + nx * (j + ny * k)]; };
  const r = iso.surfaceNets(dims, pot, [[0, 0, 0], [(dims[0] - 1) * step, (dims[1] - 1) * step, (dims[2] - 1) * step]]);
  const P = new Float32Array(r.positions.length * 3);
  r.positions.forEach((q, n) => { const w = v2w(V.srow, q[0] + x0, q[1] + y0, q[2] + z0); P[3 * n] = w[0]; P[3 * n + 1] = w[1]; P[3 * n + 2] = w[2]; });
  const idx = new Uint32Array(r.cells.length * 3); r.cells.forEach((c, n) => { idx[3 * n] = c[0]; idx[3 * n + 1] = c[1]; idx[3 * n + 2] = c[2]; });
  taubin(P, idx, smooth);
  return { P, idx };
}

/* ---------- main ---------- */
const meta = await (await fetch(WHEEL_JSON)).json().catch(() => null);
const wheelUrl = meta ? meta.urls.find(u => u.url.endsWith('.whl')).url : null;
const wheel = await get(wheelUrl, 'nilearn.whl');
const want = ['pial_left', 'pial_right', 'sulc_left', 'sulc_right'].map(n => `nilearn/datasets/data/fsaverage5/${n}.gii.gz`);
const zip = unzipSync(wheel, { filter: f => want.includes(f.name) });
const V = nifti(await get(HAMMERS, 'hammers.nii.gz'));
const toVox = inv3(V.srow);
console.log('atlas', V.dim.join('x'));

// bounding boxes for cortex alignment (fsaverage MNI305 → MNI152)
const cb = [[1e9, -1e9], [1e9, -1e9], [1e9, -1e9]];
{ const [X, Y, Z] = V.dim; for (let k = 0; k < Z; k++) for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) { const l = V.data[i + X * (j + Y * k)]; if (CORTEX.has(l)) { const w = v2w(V.srow, i, j, k); for (let a = 0; a < 3; a++) { cb[a][0] = Math.min(cb[a][0], w[a]); cb[a][1] = Math.max(cb[a][1], w[a]); } } } }
const hemis = ['left', 'right'].map(h => {
  const [pos, tri] = gifti(zip[`nilearn/datasets/data/fsaverage5/pial_${h}.gii.gz`]);
  const [sulc] = gifti(zip[`nilearn/datasets/data/fsaverage5/sulc_${h}.gii.gz`]);
  return { pos, tri, sulc };
});
const pb = [[1e9, -1e9], [1e9, -1e9], [1e9, -1e9]];
for (const { pos } of hemis) for (let n = 0; n < pos.length; n += 3) for (let a = 0; a < 3; a++) { pb[a][0] = Math.min(pb[a][0], pos[n + a]); pb[a][1] = Math.max(pb[a][1], pos[n + a]); }

const meshes = {};
const lobeNames = ['frontal', 'parietal', 'temporal', 'occipital', 'insula', 'limbic'];
for (const L of lobeNames) meshes['ctx_' + L] = { P: [], idx: [], S: [] };
for (const H of hemis) {
  const nv = H.pos.length / 3, P = new Float32Array(H.pos.length);
  for (let n = 0; n < nv; n++) for (let a = 0; a < 3; a++) P[3 * n + a] = (H.pos[3 * n + a] - pb[a][0]) / (pb[a][1] - pb[a][0]) * (cb[a][1] - cb[a][0]) + cb[a][0];
  const lab = new Array(nv).fill(null);
  for (let n = 0; n < nv; n++) {
    const c = toVox([P[3 * n], P[3 * n + 1], P[3 * n + 2]]).map(Math.round); let best = null, bd = 1e9;
    for (let r = 0; r <= 7 && !best; r++) for (let dk = -r; dk <= r; dk++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      const i = c[0] + di, j = c[1] + dj, k = c[2] + dk; if (i < 0 || j < 0 || k < 0 || i >= V.dim[0] || j >= V.dim[1] || k >= V.dim[2]) continue;
      const l = V.data[i + V.dim[0] * (j + V.dim[1] * k)]; const d = di * di + dj * dj + dk * dk;
      if (LOBE[l] && d < bd) { bd = d; best = LOBE[l]; }
    }
    lab[n] = best;
  }
  const nb = neighbours(nv, H.tri);
  for (let pass = 0; pass < 60 && lab.includes(null); pass++) {
    const nx = lab.slice(); for (let n = 0; n < nv; n++) if (!lab[n]) { const c = {}; for (const u of nb[n]) if (lab[u]) c[lab[u]] = (c[lab[u]] || 0) + 1; const b = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; if (b) nx[n] = b[0]; } lab.splice(0, nv, ...nx);
  }
  for (let pass = 0; pass < 3; pass++) { const nx = lab.slice(); for (let n = 0; n < nv; n++) { const c = {}; for (const u of nb[n]) c[lab[u]] = (c[lab[u]] || 0) + 1; c[lab[n]] = (c[lab[n]] || 0) + 1.5; nx[n] = Object.entries(c).sort((a, b) => b[1] - a[1])[0][0]; } lab.splice(0, nv, ...nx); }
  const smin = Math.min(...H.sulc), smax = Math.max(...H.sulc);
  for (const L of lobeNames) {
    const M = meshes['ctx_' + L], map = new Map(), base = M.P.length / 3;
    for (let t = 0; t < H.tri.length; t += 3) {
      const v = [H.tri[t], H.tri[t + 1], H.tri[t + 2]], l = lab[v[0]] === lab[v[1]] || lab[v[0]] === lab[v[2]] ? lab[v[0]] : lab[v[1]];
      if (l !== L) continue;
      for (const u of v) { if (!map.has(u)) { map.set(u, base + map.size); M.P.push(P[3 * u], P[3 * u + 1], P[3 * u + 2]); M.S.push(Math.round(((H.sulc[u] - smin) / (smax - smin)) * 255)); } M.idx.push(map.get(u)); }
    }
  }
}

const vol = {
  cereb: { t: l => G.cereb.includes(l), blur: 1, smooth: 8 },
  midbrain: { t: (l, i, j, k) => l === 19 && v2w(V.srow, i, j, k)[2] >= -16, blur: 1 },
  pons: { t: (l, i, j, k) => { const z = v2w(V.srow, i, j, k)[2]; return l === 19 && z < -16 && z >= -41; }, blur: 1 },
  medulla: { t: (l, i, j, k) => l === 19 && v2w(V.srow, i, j, k)[2] < -41, blur: 1 },
  thal: { t: l => G.thal.includes(l) }, caud: { t: l => G.caud.includes(l) }, put: { t: l => G.put.includes(l) }, pall: { t: l => G.pall.includes(l) },
  acc: { t: l => G.acc.includes(l) }, hipp: { t: l => G.hipp.includes(l) }, amyg: { t: l => G.amyg.includes(l) },
  sn: { t: l => G.sn.includes(l), blur: 1, smooth: 6 }, cc: { t: l => G.cc.includes(l), blur: 1, smooth: 8 },
  latv: { t: l => G.latv.includes(l), blur: 1, smooth: 8 }, v3: { t: l => G.v3.includes(l), blur: 1, smooth: 6 }
};
for (const [k, o] of Object.entries(vol)) {
  const s = surface(V, o.t, { blur: o.blur ?? 2, smooth: o.smooth ?? 10 });
  if (s) { meshes[k] = { P: Array.from(s.P), idx: Array.from(s.idx) }; console.log(k, s.P.length / 3, 'verts'); }
}

// pack binary
const parts = [], manifest = {}; let off = 0;
const push = arr => { const pad = (4 - (off % 4)) % 4; if (pad) { parts.push(new Uint8Array(pad)); off += pad; } const u = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength); parts.push(u); const o = off; off += u.byteLength; return o; };
for (const [k, M] of Object.entries(meshes)) {
  const nv = M.P.length / 3, P = Int16Array.from(M.P, x => Math.round(x * 100));
  const I = nv > 65535 ? Uint32Array.from(M.idx) : Uint16Array.from(M.idx);
  manifest[k] = { nv, ni: M.idx.length, p: push(P), i: push(I), i32: nv > 65535 };
  if (M.S) manifest[k].s = push(Uint8Array.from(M.S));
}
const bin = new Uint8Array(off); let o = 0; for (const p of parts) { bin.set(p, o); o += p.byteLength; }
fs.writeFileSync(path.join(OUT, 'brain.json'), JSON.stringify({ scale: 100, meshes: manifest, b64: Buffer.from(bin).toString('base64') }));
console.log('wrote', (off / 1024 / 1024).toFixed(2), 'MB,', Object.keys(manifest).length, 'meshes');
