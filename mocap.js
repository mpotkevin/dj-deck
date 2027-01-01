// 真人動作捕捉：
//  Microsoft Rocketbox Avatar Library（MIT License, Copyright (c) 2020 Microsoft）
//  CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu（funding from NSF EIA-0196217；BVH 轉檔 B. Hahne）
// 每段都處理成頭尾相接的循環，並把真人的每一下律動對到拍點；同一段會左右鏡像各做一次。
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), E3 = v => v * v * (3 - 2 * v);
const CR = [w => [.4 + .3 * w, .6, 1, .4 + .3 * w, .6, 1, .1 * w, -.05 * w, .1 * w, .1 * w, 0], (w, s) => [s ? .2 : 1.6 * w, .4, 1, s ? 1.6 * w : .2, .4, 1, (s ? .15 : -.15) * w, -.04 * w, 0, 0, 0], (w, s) => [.5, .9, 1.3, .5, .9, 1.3, (s ? .12 : -.12) * w, -.06 * w, (s ? .4 : -.4) * w, .15 * w, .15 * w]];
export const REAL = []; let D = null, J, BI, FI, PA, MI, NM;
export const loadMoves = () => loadMoves.p ??= (async () => {
  const u = f => { const a = new URL(f, import.meta.url); a.search = new URL(import.meta.url).search; return a; }, [m, b] = await Promise.all([fetch(u('moves.json')).then(r => r.json()), fetch(u('moves.bin')).then(r => r.arrayBuffer())]); NM = m.names; J = NM.length; BI = m.body; FI = m.fing; D = m;
  const ix = Object.fromEntries(NM.map((n, i) => [n, i])); MI = NM.map(n => ix[n[1] === '_' ? (n[0] === 'L' ? 'R' : 'L') + n.slice(1) : n]); const P = { Spine: 'Pelvis', Spine1: 'Spine', Spine2: 'Spine1', Neck: 'Spine2', Head: 'Neck' }; for (const s of ['L_', 'R_']) { Object.assign(P, { [s + 'Clavicle']: 'Spine2', [s + 'UpperArm']: s + 'Clavicle', [s + 'Forearm']: s + 'UpperArm', [s + 'Twist']: s + 'UpperArm', [s + 'Hand']: s + 'Forearm', [s + 'Thigh']: 'Pelvis', [s + 'Calf']: s + 'Thigh', [s + 'Foot']: s + 'Calf', [s + 'Toe0']: s + 'Foot' }); for (let f = 0; f < 5; f++) { P[`${s}Finger${f}`] = s + 'Hand'; P[`${s}Finger${f}1`] = `${s}Finger${f}`; P[`${s}Finger${f}2`] = `${s}Finger${f}1`; } } PA = P;
  m.moves.forEach((q, i) => { q.b = new Int16Array(b, q.o, q.F * BI.length * 4); q.p = new Int16Array(b, q.o + q.b.byteLength, q.F * 3); q.f = new Int8Array(b, q.o + q.b.byteLength + q.p.byteLength, q.F / 4 * FI.length * 4); REAL.push({ n: q.n, tip: q.tip, mo: q, crowd: CR[i % 3] }); });
})();
// 取一個拍點的全身姿勢
function sample(mo, beat, mir) {
  const q = new Float32Array(J * 4), x = ((beat % mo.beats) + mo.beats) % mo.beats * 16, i = Math.floor(x) % mo.F, k = (i + 1) % mo.F, t = x - Math.floor(x), n = BI.length, put = (j, a) => { const l = Math.hypot(...a) || 1, o = (mir ? MI[j] : j) * 4; q[o] = a[0] / l; q[o + 1] = (mir ? -a[1] : a[1]) / l; q[o + 2] = (mir ? -a[2] : a[2]) / l; q[o + 3] = a[3] / l; }, lp = (A, a, c, sc) => { let d = 0; for (let z = 0; z < 4; z++) d += A[a + z] * A[c + z]; const s = d < 0 ? -1 : 1, tt = sc; return [0, 1, 2, 3].map(z => A[a + z] * (1 - tt) + A[c + z] * s * tt); };
  for (let b = 0; b < n; b++) put(BI[b], lp(mo.b, (i * n + b) * 4, (k * n + b) * 4, t)); const F4 = mo.F / 4, y = x / 4, fi = Math.floor(y) % F4, fk = (fi + 1) % F4, ft = y - Math.floor(y), fn = FI.length; for (let b = 0; b < fn; b++) put(FI[b], lp(mo.f, (fi * fn + b) * 4, (fk * fn + b) * 4, ft));
  const p = [0, 1, 2].map(z => (mo.p[i * 3 + z] * (1 - t) + mo.p[k * 3 + z] * t) / 10000); if (mir) p[0] = -p[0]; return { q, p };
}
const blend = (a, b, t) => { const q = new Float32Array(J * 4); for (let j = 0; j < J * 4; j += 4) { let d = 0; for (let z = 0; z < 4; z++) d += a.q[j + z] * b.q[j + z]; const s = d < 0 ? -1 : 1; let l = 0; for (let z = 0; z < 4; z++) { q[j + z] = a.q[j + z] * (1 - t) + b.q[j + z] * s * t; l += q[j + z] ** 2; } l = Math.sqrt(l); for (let z = 0; z < 4; z++) q[j + z] /= l; } return { q, p: a.p.map((v, i) => v * (1 - t) + b.p[i] * t) }; };
// 32 拍：原本一邊做完，再鏡像做另一邊；交接用一拍融接
export function realPose(a, beat, u) {
  const t = 32 - a.left, b = t / u, mo = a.m.mo, half = 16 / u, L = Math.max(mo.beats, half), side = Math.floor(b / L) % 2, P = (m, x, s) => sample(m, x, s); let p = P(mo, b, side); const k = b % L;
  if (b < .9 && beat > 1) { const o = a.prev.mo, ob = 32 / u + b, oL = Math.max(o.beats, half); p = blend(P(o, ob, Math.floor((32 / u - .01) / oL) % 2), p, E3(cl(b / .9))); } else if (k < .9 && b > 1) p = blend(P(mo, b, 1 - side), p, E3(cl(k / .9))); return p;
}
export function realRig(ch, legs) {
  const T = ch.three, B = ch.bones, R = {}, V = (x, y, z) => new T.Vector3(x, y, z), I = new T.Quaternion(); let ready = false; const q = new T.Quaternion();
  return (p, sit, beat) => {
    if (!ready) { D.names.forEach((n, i) => { R[n] = V(...D.bones[i]); }); ready = true; } const at = n => { const o = NM.indexOf(n) * 4; return q.set(p.q[o], p.q[o + 1], p.q[o + 2], p.q[o + 3]); };
    NM.forEach(n => { const b = B[n]; if (!b) return; if (/Finger/.test(n)) b.quaternion.copy(B[n.slice(0, 2) + 'Hand'].quaternion).multiply(at(n)); else if (/Twist/.test(n)) { const s = n.slice(0, 2), f = B[s + 'Forearm'].quaternion, h = at(s + 'Hand').clone(), a = R[s + 'Hand'].clone().sub(R[s + 'Forearm']).normalize(), r = f.clone().invert().multiply(h), d = r.x * a.x + r.y * a.y + r.z * a.z, w = new T.Quaternion(a.x * d, a.y * d, a.z * d, r.w).normalize(); b.quaternion.copy(f).multiply(w); } else { b.quaternion.copy(at(n)); if (sit && n === 'Pelvis') b.quaternion.slerp(I, .72); if (sit && /^Spine/.test(n)) b.quaternion.slerp(I, n === 'Spine' ? .45 : .12); }
      if (n === 'Pelvis') sit ? b.position.set(p.p[0] * .12, .505, 0) : b.position.set(p.p[0], p.p[1], p.p[2]); else { const a = PA[n]; b.position.copy(R[n]).sub(R[a]).applyQuaternion(B[a].quaternion).add(B[a].position); } });
    if (sit) { // 坐姿：上半身照真人，腳照真人抬腳的時機在椅子前面點
      const fw = s => { let P = V(p.p[0], p.p[1], p.p[2]), c = ['Pelvis', s + 'Thigh', s + 'Calf', s + 'Foot', s + 'Toe0']; for (let i = 1; i < 5; i++) { at(c[i - 1]); P = P.add(R[c[i]].clone().sub(R[c[i - 1]]).applyQuaternion(q)); } return P; }; const bob = .5 + .5 * Math.cos(beat * Math.PI * 2); legs([['R_', -1], ['L_', 1]].map(([s, m]) => { const f = fw(s), up = cl((f.y - .03) * 1.6, 0, .17); return [m * .15 + cl((f.x - m * .15) * .7, -.07, .17), up, cl((f.z - .12) * .35, -.05, .12), up > .03 ? .2 : .2 * (1 - bob), m * .14]; })); }
  };
}
