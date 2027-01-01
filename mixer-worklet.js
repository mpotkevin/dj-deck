// 雙盤混音核心：兩張唱盤在同一個處理器裡，接歌時逐格鎖住拍點。
class Mixer extends AudioWorkletProcessor {
  constructor() {
    super();
    this.d = [0, 1].map(() => ({ L: null, R: null, len: 0, pos: 0, rate: 1, play: false, bpm: 120, off: 0, fx: null, out: 0, motor: 1 }));
    this.mix = null; this.tick = 0;
    this.port.onmessage = e => this.msg(e.data);
  }
  beat(k) { const k2 = this.d[k]; return (k2.pos - k2.off) / sampleRate * k2.bpm / 60; }
  toPos(k, b) { const d = this.d[k]; return d.off + b * 60 / d.bpm * sampleRate; }
  msg(m) {
    const d = this.d[m.k];
    if (m.t === 'load') Object.assign(d, { L: m.L, R: m.R, len: m.L.length, bpm: m.bpm, off: m.off, pos: m.off, rate: 1, play: false, fx: null });
    if (m.t === 'play') { if (m.on && m.at > currentTime) d.at = m.at; else d.play = m.on; if (!m.on) d.at = 0; d.fx = null; }
    if (m.t === 'seek') { d.pos = this.toPos(m.k, m.beat); d.fx = null; }
    if (m.t === 'rate') { d.rate = m.rate; d.glide = false; }
    if (m.t === 'arm') this.mix = { from: m.from, to: m.to, at: m.at, len: m.len, mode: m.mode, on: false, p: 0 };
    if (m.t === 'disarm' && this.mix && !this.mix.on) this.mix = null;
    if (m.t === 'man') this.man = { from: m.from, to: m.to, sync: m.sync, on: false };
    if (m.t === 'manend') { const a = this.d[m.drop], b = this.d[m.keep]; this.man = null; a.play = false; a.fx = null; a.pos = this.toPos(m.drop, 0); a.rate = 1; b.glide = true; if (!b.play) b.play = true; }
    if (m.t === 'freeze') this.hold = m.on;
    if (m.t === 'scratch') { if (m.on) { if (!d.fx || d.fx.type !== 'hand') d.fx = { type: 'hand', pos: d.fx ? d.fx.pos : d.pos, v: 0, cur: 1 }; d.fx.v = m.v; } else if (d.fx && d.fx.type === 'hand') d.fx = null; }
    if (m.t === 'pad') {
      if (!m.on) { d.fx = null; return; }
      const b = this.beat(m.k), spb = 60 / d.bpm * sampleRate;
      if (m.type === 'roll') { const s = this.toPos(m.k, Math.floor(b * 2) / 2); d.fx = { type: 'roll', a: s, n: spb / 2, pos: d.pos }; }
      if (m.type === 'auto') d.fx = { type: 'auto', a: this.toPos(m.k, Math.floor(b)), ph: 0, n: spb, pos: d.pos };
      if (m.type === 'rev') d.fx = { type: 'rev', pos: d.pos, v: 1 };
      if (m.type === 'brake') d.fx = { type: 'brake', pos: d.pos, v: 1, n: spb };
    }
  }
  read(ch, p, len) {
    const i = Math.floor(p); if (i < 1 || i > len - 3) return 0;
    const f = p - i, a = ch[i - 1], b = ch[i], c = ch[i + 1], e = ch[i + 2];
    return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - e + f * (3 * (b - c) + e - a)));
  }
  process(_, outs) {
    const N = outs[0][0].length, D = this.d, M = this.mix, H = this.man;
    // 手動推桿：另一盤對齊小節位置，鎖住同一個速度
    if (H && !this.hold) { const A = D[H.from], B = D[H.to], b = this.beat(H.from), n = Math.floor(b); if (!H.on && A.play) { if (H.last !== undefined && n > H.last) { H.on = true; B.play = true; B.fx = null; B.pos = this.toPos(H.to, n % 4) + (b - n) * 60 / B.bpm * sampleRate; } H.last = n; } if (H.on) B.rate = H.sync ? A.rate * A.bpm / B.bpm : 1; }
    for (const d of D) if (d.glide) { d.rate += (1 - d.rate) * .0006; if (Math.abs(d.rate - 1) < .0005) { d.rate = 1; d.glide = false; } }
    for (let n = 0; n < N; n++) {
      for (const d of D) if (d.at && currentTime + n / sampleRate >= d.at) { d.play = true; d.at = 0; }
      if (!this.hold) {
        if (M && !M.done) {
          const A = D[M.from], B = D[M.to], ba = this.beat(M.from);
          if (!M.on && A.play && ba >= M.at) {
            M.on = true; M.b0 = ba; M.ra = A.rate; M.clock = 0; this.port.postMessage({ t: 'mixstart', mode: M.mode });
            if (M.mode === 'blend') { B.play = true; B.pos = this.toPos(M.to, 0) + (ba - M.at) * 60 / B.bpm * sampleRate; B.fx = null; }
            if (M.mode === 'spin') A.fx = { type: 'spin', pos: A.pos, v: -4.5, n: 60 / A.bpm * sampleRate };
          }
          if (M.on) {
            if (M.mode === 'blend') {
              const p = M.p = Math.min(1, (ba - M.at) / M.len), s = p * p * (3 - 2 * p);
              const bpm = A.bpm * M.ra * (1 - s) + B.bpm * s; A.rate = bpm / A.bpm; B.rate = bpm / B.bpm;
            } else {
              M.clock += 1 / (60 / A.bpm * sampleRate); const wait = M.mode === 'spin' ? 2 : 1;
              M.p = Math.min(1, M.clock / M.len);
              if (!B.play && M.clock >= wait) { B.play = true; B.pos = this.toPos(M.to, 0); B.rate = 1; B.fx = null; }
            }
            if (M.p >= 1) { M.done = true; A.play = false; A.fx = null; B.rate = 1; this.mix = null; this.port.postMessage({ t: 'mixdone', to: M.to }); }
          }
        }
        for (let k = 0; k < 2; k++) {
          const d = D[k]; let l = 0, r = 0, want = 0;
          if (d.L && (d.play || (d.fx && d.fx.type === 'hand'))) {
            let p = d.pos; const x = d.fx; want = 1;
            if (x) {
              if (x.type === 'hand') { x.cur += (x.v - x.cur) * .006; x.pos += x.cur; p = x.pos; want = Math.min(1, Math.abs(x.cur) * 3); }
              else if (x.type === 'roll') { x.a2 = (x.a2 || 0) + d.rate; if (x.a2 >= x.n) x.a2 -= x.n; p = x.a + x.a2; x.pos = p; const e = Math.min(x.a2, x.n - x.a2) / 120; want = Math.min(1, e); }
              else if (x.type === 'auto') { x.ph += d.rate / x.n; const q = x.ph * 2 % 1, tri = q < .5 ? q * 2 : 2 - q * 2, sm = tri * tri * (3 - 2 * tri); p = x.a + sm * x.n * .42; x.pos = p; const seq = x.ph % 2; want = (seq > 1.5 && (x.ph * 8 % 1) > .55) ? 0 : 1; }
              else if (x.type === 'brake') { x.v = Math.max(0, x.v - 1 / (x.n * 1.6)); x.pos += x.v * d.rate; p = x.pos; want = Math.min(1, x.v * 4); }
              else if (x.type === 'rev') { x.v += (-1.15 - x.v) * .0009; x.pos += x.v * d.rate; if (x.pos < 2) x.pos = 2; p = x.pos; want = Math.min(1, Math.abs(x.v) * 3); }
              else if (x.type === 'spin') { x.v += 3.9 / (x.n * 2); if (x.v > -.3) x.v = -.3; x.pos += x.v; p = x.pos; want = Math.min(1, (-x.v - .3) * 1.2); }
            }
            l = this.read(d.L, p, d.len); r = this.read(d.R, p, d.len);
            if (d.play) { d.pos += d.rate; if (d.pos > d.len + sampleRate) { d.play = false; this.port.postMessage({ t: 'ended', k }); } }
          }
          d.out += (want - d.out) * .01;
          outs[k][0][n] = l * d.out; outs[k][1][n] = r * d.out;
        }
      } else for (let k = 0; k < 2; k++) { outs[k][0][n] = 0; outs[k][1][n] = 0; }
    }
    this.tick += N;
    if (this.tick >= 896) {
      this.tick = 0;
      this.port.postMessage({ t: 'pos', time: currentTime, hold: !!this.hold, mix: this.mix && this.mix.on ? { p: this.mix.p, mode: this.mix.mode, from: this.mix.from, to: this.mix.to } : null,
        d: D.map(d => ({ pos: d.pos, vis: d.fx ? d.fx.pos : d.pos, rate: d.rate, play: d.play, fx: d.fx ? d.fx.type : null })) });
    }
    return true;
  }
}
registerProcessor('dj-mixer', Mixer);
