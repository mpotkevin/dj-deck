// 現場音效、過門鼓與重拍加強。全部用程式合成，不需要音檔
export const SHOTS = { fill: '過門', cheer: '歡呼', horn: '喇叭', laser: '雷射', hey: '嘿！', boom: '重低音' };
export class FX {
  constructor(c, out, e) {
    this.c = c; this.e = e; this.out = c.createGain(); this.out.gain.value = .9; this.out.connect(out); this.boost = 0; this.at = -1; this.lit = {};
    const n = c.sampleRate * 2, b = this.nz = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.sat = c.createWaveShaper(); const q = new Float32Array(513); for (let i = 0; i < 513; i++) q[i] = Math.tanh((i / 256 - 1) * 2.4); this.sat.curve = q; this.sat.connect(this.out);
  }
  env(t, v, a, d, to) { const g = this.c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.001, t + a + d); g.connect(to || this.out); return g; }
  osc(t, type, f0, f1, d, v, to, ft = d) { const o = this.c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + ft); o.connect(this.env(t, v, .003, d, to)); o.start(t); o.stop(t + d + .05); return o; }
  noise(t, type, f, q, d, v, a = .002) { const s = this.c.createBufferSource(), b = this.c.createBiquadFilter(); s.buffer = this.nz; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(this.env(t, v, a, d)); s.start(t, Math.random()); s.stop(t + a + d + .05); return b; }
  kick(t, v) { this.osc(t, 'sine', 165, 46, .28, v, this.out, .07); this.noise(t, 'highpass', 2500, .5, .012, v * .3); }
  clap(t, v) { for (const o of [0, .012, .024]) this.noise(t + o, 'bandpass', 1700, .8, o > .02 ? .16 : .012, v); }
  tom(t, f, v) { this.osc(t, 'sine', f * 1.7, f, .24, v, this.out, .06); this.noise(t, 'bandpass', f * 6, 1, .03, v * .3); }
  crash(t, v) { this.noise(t, 'highpass', 5000, .5, 1.5, v); }
  now() { return this.c.currentTime + .02; }
  // 下一個整拍的時間與一拍長度
  grid() { const e = this.e, d = e.deck[e.live], sp = 60 / (d.track ? d.track.bpm * (d.rate || 1) : 120); if (!e.started || e.hold || !d.track || d.isYt) return [this.now(), sp]; const b = e.rawBeat(e.live); return [this.c.currentTime + (Math.ceil(b + .08) - b) * sp, sp]; }
  shot(n) {
    const t = this.now(); this.lit[n] = performance.now();
    if (n === 'fill') { const [t0, s] = this.grid(), q = s / 4; 'sSssTtTtMmMmFfFF'.split('').forEach((k, i) => { const at = t0 + i * q, v = k === k.toUpperCase() ? .75 : .45; if (/s/i.test(k)) { this.noise(at, 'bandpass', 2100, .6, .11, v); this.tom(at, 190, v * .5); } else this.tom(at, { t: 165, m: 120, f: 82 }[k.toLowerCase()], v); }); this.kick(t0 + s * 4, .9); this.crash(t0 + s * 4, .4); this.e.set(this.e.padF.frequency, 260, .05); setTimeout(() => this.e.set(this.e.padF.frequency, 10, .02), (t0 + s * 4 - this.c.currentTime) * 1000); }
    if (n === 'cheer') { const b = this.noise(t, 'bandpass', 900, .5, 2.2, .5, .35); b.frequency.linearRampToValueAtTime(1500, t + .6); for (let i = 0; i < 46; i++) this.noise(t + .1 + Math.random() * 1.9, 'bandpass', 1100 + Math.random() * 1400, 1.2, .03, .16); for (let i = 0; i < 4; i++) this.osc(t + .15 + i * .22, 'sine', 900 + i * 130, 1700 + i * 90, .35, .05); }
    if (n === 'horn') for (const [o, d] of [[0, .13], [.17, .13], [.34, .62]]) for (const f of [466, 470, 587]) this.osc(t + o, 'sawtooth', f * 1.03, f, d, .2, this.sat, .05);
    if (n === 'laser') for (let i = 0; i < 3; i++) this.osc(t + i * .11, 'square', 2600, 160, .13, .16);
    if (n === 'hey') { const g = this.env(t, .9, .02, .3); for (const [f, q, v] of [[620, 7, 1], [1750, 9, .6], [2600, 10, .3]]) { const b = this.c.createBiquadFilter(), w = this.c.createGain(); b.type = 'bandpass'; b.frequency.setValueAtTime(f * .85, t); b.frequency.linearRampToValueAtTime(f, t + .09); b.Q.value = q; w.gain.value = v * 2.2; b.connect(w).connect(g); for (const p of [196, 233, 262, 311]) { const o = this.c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(p * .9, t); o.frequency.linearRampToValueAtTime(p * 1.06, t + .1); o.frequency.linearRampToValueAtTime(p * .86, t + .34); o.connect(b); o.start(t); o.stop(t + .4); } } this.noise(t, 'bandpass', 1500, .7, .12, .12, .02); }
    if (n === 'boom') { this.osc(t, 'sine', 120, 34, 1.5, 1, this.sat, .5); this.noise(t, 'lowpass', 260, .7, .4, .5); }
  }
  // 重拍加強：跟著內建歌的拍點補上大鼓和拍手
  tick() {
    const e = this.e, d = e.deck[e.live]; if (!this.boost || !e.started || e.hold || e.mixing || !d.play || d.isYt || d.fx) { this.at = -1; return; }
    const b = e.rawBeat(e.live), sp = 60 / (d.track.bpm * d.rate), n = Math.ceil(b); if (n === this.at || (n - b) * sp > .12 || n < 0) return; this.at = n; const t = this.c.currentTime + (n - b) * sp; this.kick(t, (n % 4 ? .5 : .75) * this.boost); if (n % 2) this.clap(t, .3 * this.boost); else if (n % 8 === 0) this.noise(t, 'highpass', 6000, .5, .5, .1 * this.boost);
  }
}
