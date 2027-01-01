// 播放、分析、接歌決策
import { WAVES } from './waves.js?v=0f32c3b8';
import { FX } from './fx.js?v=0f32c3b8';
import { YT, canYT, Bridge } from './youtube.js?v=0f32c3b8';
export const ERAS = {
  oldies: { name: '懷舊老歌', year: '1970', word: 'Oldies', font: 'Lobster',          c: ['#ffa36b', '#2f6fb5', '#fff0dc'], bg: '#0b1c33', panel: '#122a49' },
  swing:  { name: '搖擺爵士', year: '1930', word: 'Swing',  font: 'Limelight',        c: ['#e0a63a', '#a3202e', '#f7e6c0'], bg: '#1f0a0d', panel: '#2d1014' },
  rock:   { name: '搖滾舞廳', year: '1960', word: 'Rock',   font: 'Shrikhand',        c: ['#ff5a4f', '#35c4bd', '#fff3dc'], bg: '#0c2629', panel: '#12363a' },
  disco:  { name: '迪斯可',   year: '1978', word: 'Disco',  font: 'Monoton',          c: ['#ffb020', '#f0467a', '#ffe9c9'], bg: '#260d1e', panel: '#37142b' },
  synth:  { name: '合成器',   year: '1985', word: 'Synth',  font: 'Yellowtail',       c: ['#ff4fa3', '#38d6ee', '#ffe3f2'], bg: '#0e0c2c', panel: '#191546' },
  hiphop: { name: '街頭嘻哈', year: '1994', word: 'Hip-hop', font: 'Permanent Marker', c: ['#ffd02e', '#e8482c', '#fff6da'], bg: '#1a1a1c', panel: '#28282b' },
  night:  { name: '台灣夜市', year: '2000', word: 'Night market', font: 'Bungee',   c: ['#ffc22e', '#d8361f', '#fff1d0'], bg: '#0c1a2e', panel: '#14273f' },
  beach:  { name: '海邊派對', year: '2015', word: 'Beach',  font: 'Pacifico',         c: ['#ffb25a', '#0f8ba3', '#fff4e2'], bg: '#08303c', panel: '#0d4250' },
  club:   { name: '現代夜店', year: '現在', word: 'Club',   font: 'Syncopate',        c: ['#5cf2c8', '#4b7dff', '#e9fffa'], bg: '#05090d', panel: '#0d161d' },
  sport:  { name: '運動派對', year: '動起來', word: 'Sport', font: 'Anton',          c: ['#ff6a2b', '#1463d8', '#ffffff'], bg: '#08224a', panel: '#0e2f63' },
  cinema: { name: '電影院', year: '', word: 'Cinema',   font: 'Limelight',        c: ['#e3b25a', '#a3202e', '#fbeed6'], bg: '#160709', panel: '#24100f' },
  space:  { name: '太空未來', year: '未來', word: 'Space',  font: 'Michroma',         c: ['#8fe3ff', '#ff7a4a', '#f0f8ff'], bg: '#0b0f18', panel: '#171e2c' },
};
export const TRACKS = [
  ['oldies1', 'oldies', '送別', 100, 'F 大調', .05, 156], ['oldies4', 'oldies', '甜蜜的家庭', 106, 'F 大調', .052, 147], ['oldies2', 'oldies', '茉莉花', 112, 'G 大調', .05, 140], ['oldies3', 'oldies', '驪歌', 118, 'F 大調', .05, 133],
  ['swing2', 'swing', '紅絨舞廳', 126, 'B♭ 大調', .053, 124], ['swing3', 'swing', '聖者的行進', 128, 'F 大調', .053, 123], ['swing1', 'swing', '午夜搖擺', 132, 'D 小調', .053, 119],
  ['rock1', 'rock', '點唱機跳起來', 140, 'A 大調', .052, 112], ['rock3', 'rock', '噢！蘇珊娜', 138, 'G 大調', .052, 114], ['rock2', 'rock', '海邊阿哥哥', 136, 'E 小調', .052, 115],
  ['disco2', 'disco', '週六燈光', 122, 'E 小調', .052, 128], ['disco3', 'disco', '給愛麗絲迪斯可', 120, 'A 小調', .052, 131], ['disco1', 'disco', '鏡球轉轉轉', 118, 'A 小調', .052, 133],
  ['synth1', 'synth', '霓虹公路', 116, 'D 小調', .05, 135], ['synth3', 'synth', '卡農一九八五', 114, 'D 大調', .05, 137], ['synth2', 'synth', '午夜電台', 112, 'D 小調', .05, 140],
  ['hiphop2', 'hiphop', '球場派對', 102, 'G 小調', .05, 125], ['hiphop3', 'hiphop', '山大王嘻哈', 98, 'D 小調', .05, 120], ['hiphop1', 'hiphop', '街角錄音帶', 94, 'D 小調', .05, 125],
  ['beach1', 'beach', '夕陽沙灘', 108, 'A 小調', .05, 127], ['club1', 'club', '凌晨兩點', 124, 'A 小調', .05, 126], ['space1', 'space', '快樂頌號太空船', 128, 'G 大調', .05, 123], ['club2', 'club', '雷射森林', 130, 'E 小調', .05, 135], ['night1', 'night', '夜市電音', 134, 'A 小調', .05, 117],
  ['sport2', 'sport', '活力一二三', 108, 'G 大調', .05, 145], ['sport1', 'sport', '健康操進行曲', 120, 'C 大調', .05, 131],
].map(([id, era, title, bpm, key, on, dur]) => ({ id, era, title, bpm, key, on, dur, wave: WAVES[id], url: `music/${id}.mp3` }));
// 現成歌單
export const SETS = [
  ['一起動起來', '帶運動用，拍子清楚', ['sport2', 'oldies3', 'sport1', 'disco3', 'disco2', 'swing2', 'swing3', 'space1']],
  ['時光列車', '從老歌一路播到未來', TRACKS.map(t => t.id)],
  ['懷舊下午', '老歌、爵士、搖滾', TRACKS.filter(t => ['oldies', 'swing', 'rock'].includes(t.era)).map(t => t.id)],
  ['耳熟能詳', '都是聽過的曲調', ['oldies1', 'oldies4', 'oldies2', 'oldies3', 'swing3', 'rock3', 'disco3', 'synth3', 'hiphop3', 'space1']],
  ['輕鬆慢搖', '節奏慢一點', ['hiphop1', 'hiphop3', 'oldies1', 'hiphop2', 'oldies4', 'beach1', 'oldies2', 'synth2', 'synth3']],
  ['迪斯可之夜', '鏡球配合成器', ['synth2', 'synth3', 'synth1', 'disco1', 'disco3', 'disco2', 'club1']],
  ['動起來', '節奏快、適合帶動', ['disco3', 'disco2', 'swing2', 'swing3', 'swing1', 'night1', 'rock2', 'rock3', 'rock1']],
  ['跳到天亮', '夜市、沙灘、夜店', ['beach1', 'disco1', 'club1', 'space1', 'club2', 'night1']],
];

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ramp = (p, a, b) => { const x = clamp((p - a) / (b - a)); return x * x * (3 - 2 * x); };

// 整首歌的波形輪廓：240 格音量，寫成一串字
const CH = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
export const waveVal = c => CH.indexOf(c) / 61;
export function outline(L, R) {
  const n = 240, st = L.length / n, e = []; for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = Math.floor(i * st); j < (i + 1) * st; j += 7) { const v = ((L[j] || 0) + (R[j] || 0)) / 2; s += v * v; c++; } e.push(Math.sqrt(s / Math.max(1, c))); }
  const q = [...e].sort((a, b) => a - b), lo = q[9] * .55, hi = q[237] || 1; return e.map(v => CH[Math.round(Math.max(.05, Math.min(1, (v - lo) / (hi - lo || 1))) ** 1.25 * 61)]).join('');
}
export class Engine extends EventTarget {
  constructor() {
    super();
    this.lib = [...TRACKS]; this.list = TRACKS.map(t => t.id); this.cur = -1; this.live = 0;
    this.deck = [0, 1].map(() => ({ track: null, peaks: null, pos: 0, vis: 0, rate: 1, play: false, time: 0, fx: null, gain: 0, low: 0, dur: 1, off: 0, beats: 0 }));
    this.mixing = null; this.playing = false; this.style = 'auto'; this.bars = 8; this.started = false; this.cache = {}; this.token = 0; this.filter = 0; this.bridgeKind = 'drum'; this.fails = 0;
  }
  flat() { return { vol: 1, hi: 0, mid: 0, low: 0, filt: 0 }; }
  emit(n, d) { this.dispatchEvent(new CustomEvent(n, { detail: d })); }
  track(id) { return this.lib.find(t => t.id === id); }
  async boot() {
    if (this.ctx) return;
    const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' });
    c.resume();
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    await c.audioWorklet.addModule('mixer-worklet.js?v=0f32c3b8');
    const w = this.node = new AudioWorkletNode(c, 'dj-mixer', { numberOfInputs: 0, numberOfOutputs: 2, outputChannelCount: [2, 2] });
    this.master = c.createGain(); this.master.gain.value = this.vol ?? .9;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -4; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .12; lim.knee.value = 3;
    this.an = c.createAnalyser(); this.an.fftSize = 1024; this.an.smoothingTimeConstant = .6; this.freq = new Uint8Array(512);
    this.padF = c.createBiquadFilter(); this.padF.type = 'highpass'; this.padF.frequency.value = 10; this.padF.Q.value = .9;
    this.delay = c.createDelay(2); this.fb = c.createGain(); this.fb.gain.value = .55; const wet = c.createGain(); wet.gain.value = .8; const dh = c.createBiquadFilter(); dh.type = 'highpass'; dh.frequency.value = 350;
    this.delay.connect(dh).connect(this.fb).connect(this.delay); dh.connect(wet).connect(this.padF);
    this.u = [0, 1].map(() => this.flat()); this.ch = [0, 1].map(k => {
      const f = t => { const b = c.createBiquadFilter(); b.type = t; return b; }, low = f('lowshelf'), mid = f('peaking'), lp = f('lowpass'), hi = f('highshelf'), sweep = f('highpass'), g = c.createGain(), send = c.createGain(), an = c.createAnalyser();
      low.frequency.value = 220; hi.frequency.value = 4500; sweep.frequency.value = 10; g.gain.value = 0; send.gain.value = 0; an.fftSize = 256;
      mid.frequency.value = 1100; mid.Q.value = .7; lp.frequency.value = 20000; w.connect(low, k); low.connect(mid).connect(lp).connect(hi).connect(sweep).connect(g).connect(this.padF); sweep.connect(send).connect(this.delay); g.connect(an);
      return { low, mid, lp, hi, sweep, g, send, an, buf: new Uint8Array(256) };
    });
    this.padF.connect(this.master).connect(lim).connect(this.an).connect(c.destination);
    this.fx = new FX(c, this.padF, this);
    w.port.onmessage = e => this.onmsg(e.data);
  }
  set(param, v, tc = .02) { param.setTargetAtTime(v, this.ctx.currentTime, tc); }
  onmsg(m) {
    if (m.t === 'pos') {
      m.d.forEach((d, k) => { if (!this.deck[k].isYt) Object.assign(this.deck[k], d, { time: m.time }); });
      this.watch(); this.fx.tick(); if (!this.br && !this.man) this.mixing = m.mix; this.automate();
      const d = this.deck[this.live]; if (this.pending !== undefined && !m.mix && !this.br && !this.man) { const p = this.pending; this.pending = undefined; this.next(p, true); }
    }
    if (m.t === 'mixstart') { this.armed = false; this.emit('mixstart', { mode: m.mode, to: this.deck[1 - this.live].track }); }
    if (m.t === 'mixdone') {
      this.landed(m.to);
    }
    if (m.t === 'ended' && this.man && m.k === this.man.from) return this.xdrop(true);
    if (m.t === 'ended' && m.k === this.live && !this.mixing) { if (this.deck[1 - this.live].loading) this.ran = true; else this.advance(); }
  }
  landed(to) {
    const old = this.live; this.live = to; this.mixing = null; this.cur = this.nextIdx; this.set(this.ch[old].send.gain, 0); this.u[old] = this.flat(); this.reset(old); this.automate();
    this.emit('live', this.deck[to].track); this.prepare();
  }
  reset(k) { const c = this.ch[k]; this.set(c.low.gain, 0); this.set(c.hi.gain, 0); this.set(c.sweep.frequency, 10); }
  // 接歌時的推桿與等化：前段加入、中段交換低頻、後段退出
  automate() {
    const m = this.mixing, g = [0, 0]; g[this.live] = 1; const low = [0, 0], hi = [0, 0], sw = [10, 10];
    if (m && m.mode === 'blend') {
      const a = m.from, b = m.to, p = m.p; g[a] = 1 - ramp(p, .6, 1); g[b] = ramp(p, 0, .4); const s = ramp(p, .46, .54);
      low[a] = -28 * s; low[b] = -28 * (1 - s); hi[a] = -14 * ramp(p, .55, .95); hi[b] = -8 * (1 - ramp(p, .1, .5)); sw[a] = 10 + 700 * ramp(p, .7, 1) ** 2;
    } else if (m && m.mode === 'man') {
      const a = m.from, b = m.to, p = m.p, s = ramp(p, .4, .6); g[a] = Math.cos(p * Math.PI / 2); g[b] = Math.sin(p * Math.PI / 2); low[a] = -26 * s; low[b] = -26 * (1 - s);
    } else if (m && m.mode === 'bridge') {
      const a = m.from, b = m.to; g[a] = 1 - ramp(m.p, .05, .44); g[b] = m.out ? ramp(m.q, 0, 1) : 0; sw[a] = 10 + 500 * ramp(m.p, .1, .44); hi[b] = -8 * (1 - ramp(m.q, 0, 1)); hi[a] = -10 * ramp(m.p, .1, .44);
      for (const k of [a, b]) if (this.deck[k].isYt && (k === b) === !!m.out) this.yt.vol(g[k] * (this.deck[k].track.vol ?? 1) * (this.vol ?? .9));
    } else if (m) {
      const a = m.from, b = m.to, beats = m.p * 8; g[b] = 1;
      if (m.mode === 'echo') { g[a] = 1 - ramp(beats, .85, 1); if (beats < .95) this.set(this.ch[a].send.gain, .9, .01); else this.set(this.ch[a].send.gain, 0, .01); this.delay.delayTime.value = 60 / this.deck[a].track.bpm * .75; }
      else g[a] = 1;
    }
    for (let k = 0; k < 2; k++) { const c = this.ch[k], u = this.u[k], f = u.filt; this.set(c.g.gain, g[k] * .85 * u.vol); this.set(c.low.gain, Math.max(-36, low[k] + u.low)); this.set(c.mid.gain, u.mid); this.set(c.hi.gain, Math.max(-36, hi[k] + u.hi)); this.set(c.sweep.frequency, Math.max(sw[k], f > .04 ? 30 * 130 ** f : 10)); this.set(c.lp.frequency, f < -.04 ? 18000 * .012 ** -f : 20000); this.deck[k].gain = g[k]; this.deck[k].low = low[k]; }
  }
  // ---- 手動：旋鈕、推桿、變速、左右推桿
  turn(k, what, v) { const u = this.u[k]; if (what === 'vol') u.vol = clamp(v); else if (what === 'filt') u.filt = clamp(v, -1, 1); else u[what] = clamp(v, -1, 1) * (v < 0 ? 30 : 9); }
  val(k, what) { const u = this.u?.[k]; if (!u) return what === 'vol' ? 1 : 0; const v = u[what]; return what === 'vol' || what === 'filt' ? v : v / (v < 0 ? 30 : 9); }
  tempo(r) { const k = this.live, d = this.deck[k]; if (d.isYt || this.mixing || !d.track) return false; const v = clamp(r, .88, 1.12); d.rate = v; this.node.port.postMessage({ t: 'rate', k, rate: v }); return true; }
  xgrab() {
    if (this.man) return true; const a = this.deck[this.live], b = this.deck[1 - this.live]; if (!this.started || this.hold || this.mixing || this.br || !b.track || b.loading || a.isYt || b.isYt) return false;
    const r = a.track.bpm / b.track.bpm, sync = r > .78 && r < 1.28 && !a.track.loose && !b.track.loose; this.armed = false; this.man = this.mixing = { mode: 'man', from: this.live, to: 1 - this.live, p: 0 }; this.node.port.postMessage({ t: 'disarm' }); this.node.port.postMessage({ t: 'man', from: this.live, to: 1 - this.live, sync }); return true;
  }
  xmove(f) { if (this.man) this.man.p = clamp(this.man.from ? 1 - f : f); }
  xdrop(force) {
    const m = this.man; if (!m) return; if (force || m.p > .85) { this.node.port.postMessage({ t: 'manend', keep: m.to, drop: m.from }); this.man = null; this.landed(m.to); return 'done'; }
    if (m.p < .15) { this.node.port.postMessage({ t: 'manend', keep: m.from, drop: m.to }); this.man = null; this.mixing = null; this.deck[m.to].play = false; this.arm(); return 'back'; } return 'both';
  }
  get fader() { const m = this.mixing; if (!m) return this.live; const p = m.mode === 'man' ? m.p : m.mode === 'bridge' ? ramp(m.p, .3, .7) : m.mode === 'blend' ? ramp(m.p, .1, .9) : ramp(m.p * 8, .8, 1.2); return m.from ? 1 - p : p; }
  async fetchBuf(t) {
    if (t.data) return t.data.slice(0);
    if (!this.cache[t.id]) {
      const r = await fetch(t.url); if (!r.ok) throw new Error(r.status);
      const n = +r.headers.get('content-length') || 2.1e6, rd = r.body.getReader(), parts = []; let got = 0;
      for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; this.emit('progress', { id: t.id, p: clamp(got / n) }); }
      this.cache[t.id] = await new Blob(parts).arrayBuffer(); this.emit('progress', { id: t.id, p: 1 });
    }
    return this.cache[t.id].slice(0);
  }
  async load(k, id) {
    const t = this.track(id), tk = this['tok' + k] = ++this.token, D = this.deck[k];
    D.loading = t; this.emit('loading', { k, t });
    if (t.yt) {
      if (!canYT) throw new Error('no yt'); if (!this.yt) { this.yt = new YT(this); } await this.yt.ready; if (this['tok' + k] !== tk) return false;
      this.node.port.postMessage({ t: 'play', k, on: false });
      Object.assign(D, { track: t, isYt: true, peaks: null, sr: 1, off: 0, dur: t.dur || 240, beats: 9999, loading: null, pos: t.s || 0, vis: t.s || 0, play: false, rate: 1, fx: null }); this.emit('loaded', { k, t }); return true;
    }
    const ab = await this.ctx.decodeAudioData(await this.fetchBuf(t)); if (this['tok' + k] !== tk) return false;
    const L = ab.getChannelData(0).slice(), R = ab.numberOfChannels > 1 ? ab.getChannelData(1).slice() : L.slice(), sr = ab.sampleRate;
    let off = t.off ?? .05;
    if (t.on) { let i = 0; while (i < sr * .5 && Math.abs(L[i]) < .05 && Math.abs(R[i]) < .05) i++; const e = i / sr - t.on; if (i < sr * .5 && Math.abs(e) > .012) off += e; }
    const rate = 150, hop = Math.floor(sr / rate), n = Math.ceil(L.length / hop), pk = new Float32Array(n), lo = new Float32Array(n); let y = 0;
    for (let i = 0; i < n; i++) { let a = 0, b = 0; for (let j = i * hop; j < Math.min(L.length, (i + 1) * hop); j++) { const v = (L[j] + R[j]) / 2; y += (v - y) * .02; const q = Math.abs(v), z = Math.abs(y); if (q > a) a = q; if (z > b) b = z; } pk[i] = a; lo[i] = Math.min(1, b * 1.5); }
    let end = n - 1; while (end > 0 && pk[end] < .03) end--;
    D.isYt = false; D.track = t; D.peaks = { pk, lo, rate: sr / hop }; D.off = off; D.sr = sr; D.dur = L.length / sr; t.dur = Math.round(D.dur); t.wave ||= outline(L, R); D.beats = Math.floor(((end / (sr / hop)) - off) * t.bpm / 60 + .5); D.loading = null; D.pos = D.vis = off * sr;
    this.node.port.postMessage({ t: 'load', k, L, R, bpm: t.bpm, off: off * sr }, [L.buffer, R.buffer]);
    this.emit('loaded', { k, t }); return true;
  }
  beatOf(k, live = true) { const d = this.deck[k]; if (!d.track) return 0; const lat = live && d.play && !this.hold ? (this.ctx.currentTime - d.time - (this.ctx.outputLatency || 0)) * d.rate : 0; return (d.pos / d.sr + lat - d.off) * d.track.bpm / 60; }
  bpmNow() { const d = this.deck[this.live]; return d.track ? d.track.bpm * d.rate : 0; }
  async start(idx = 0) {
    await this.boot(); await this.ctx.resume(); this.cur = idx; this.started = true; this.playing = true;
    if (!await this.load(this.live, this.list[idx])) return;
    this.hold = false; this.node.port.postMessage({ t: 'freeze', on: false });
    const d0 = this.deck[this.live]; if (d0.isYt) { this.yt.show(true); this.yt.play(d0.track).then(ok => { if (!ok) { this.emit('error', '這部影片不能在外面的網頁播放，換下一首。'); const w = setInterval(() => { if (this.armed) { clearInterval(w); this.cross(); } }, 200); } }); this.yt.vol((d0.track.vol ?? 1) * (this.vol ?? .9)); } else this.node.port.postMessage({ t: 'play', k: this.live, on: true });
    this.emit('live', d0.track); this.prepare();
  }
  pick(a, b) {
    if (a.yt || b.yt) return 'bridge';
    if (this.style !== 'auto') return this.style;
    if (a.loose || b.loose) return 'echo';
    const r = b.bpm / a.bpm; return r > .85 && r < 1.16 ? 'blend' : 'echo';
  }
  async prepare(idx) {
    if (!this.list.length) return;
    this.nextIdx = idx ?? (this.cur + 1) % this.list.length; const k = 1 - this.live;
    this.emit('queue'); this.armed = false; this.node.port.postMessage({ t: 'disarm' });
    try { if (!await this.load(k, this.list[this.nextIdx])) return false; } catch (e) { console.warn(e); if (this.fails++ < this.list.length) { this.emit('error', '這首歌讀不進來，換下一首。'); return this.prepare((this.nextIdx + 1) % this.list.length); } return false; } this.fails = 0;
    this.arm(); if (this.ran) { this.ran = false; this.advance(); } return true;
  }
  arm(now) {
    const a = this.deck[this.live], b = this.deck[1 - this.live]; if (!a.track || !b.track || this.mixing) return;
    const mode = this.pick(a.track, b.track), nb = this.beatOf(this.live, false);
    if (mode === 'bridge') {
      this.node.port.postMessage({ t: 'disarm' }); const spb = 60 / a.track.bpm; this.mixMode = mode; this.armed = true;
      if (a.isYt) { const end = a.track.e || (a.dur - 7); this.mixAt = (now ? a.pos + .3 : Math.max(a.pos + .3, end)) / spb; }
      else { const out = Math.floor(a.beats / 16 + .1) * 16 - 8; this.mixAt = now ? Math.ceil((nb + .5) / 4) * 4 : Math.max(out, Math.ceil((nb + .5) / 4) * 4); }
      this.emit('queue'); return;
    }
    let len = mode === 'blend' ? Math.min(this.bars * 4, 32) : 8, out = Math.floor((a.beats - (mode === 'blend' ? len : 2)) / 16 + .02) * 16;
    if (mode !== 'blend') out = Math.floor(a.beats / 16 + .1) * 16 - 1; // 最後一拍甩出去
    let at = out; if (now || at < nb + .5) { const q = now ? 8 : 4; at = Math.ceil((nb + .6 + (mode === 'blend' ? 0 : 1)) / q) * q - (mode === 'blend' ? 0 : 1); if (mode === 'blend') len = Math.max(8, Math.min(len, Math.floor((a.beats - at) / 4) * 4)); }
    this.mixAt = at; this.mixLen = len; this.mixMode = mode; this.armed = true;
    this.node.port.postMessage({ t: 'arm', from: this.live, to: 1 - this.live, at, len, mode }); this.emit('queue');
  }
  // 影片歌曲的接法：前一首淡出 → 過門音效撐場 → 下一首真的開始發聲後淡入，兩首不會同時播
  watch() {
    const a = this.deck[this.live]; if (a.isYt && !this.br) this.yt.poll(a);
    if (this.br || !this.armed || this.mixMode !== 'bridge' || this.hold) return;
    if (this.beatOf(this.live) >= this.mixAt - .05) this.cross();
  }
  async cross() {
    if (this.br) return; const from = this.live, to = 1 - from, A = this.deck[from], B = this.deck[to], c = this.ctx, wait = s => new Promise(r => setTimeout(r, s * 1000)); this.armed = false;
    const m = this.mixing = this.br = { mode: 'bridge', from, to, p: 0, q: 0, out: false }; this.emit('mixstart', { mode: 'bridge', to: B.track });
    const bpm = A.isYt ? (B.isYt ? A.track.bpm : B.track.bpm) : A.track.bpm, spb = 60 / bpm, lead = Math.max(3.2, spb * 8), t0 = A.isYt ? c.currentTime + .08 : Math.max(c.currentTime + .03, c.currentTime + (this.mixAt - this.beatOf(from)) * spb);
    const bd = new Bridge(c, this.padF, this.bridgeKind, bpm, t0, (B.isYt && B.track.era !== 'club') || A.isYt); const run = (from, to, sec, key) => new Promise(r => { const s = c.currentTime, f = () => { const x = Math.min(1, (c.currentTime - s) / sec); m[key] = from + (to - from) * x; x < 1 ? setTimeout(f, 40) : r(); }; f(); });
    await run(0, .45, lead + (t0 - c.currentTime), 'p');
    if (A.isYt) this.yt.stop(); else this.node.port.postMessage({ t: 'play', k: from, on: false }); A.play = false; m.out = true; m.q = 0;
    let ok = true;
    if (B.isYt) { this.yt.show(true); this.yt.vol(0); ok = await this.yt.play(B.track); }
    else { this.yt?.show(false); const at = bd.nextBar(c.currentTime + .12); this.node.port.postMessage({ t: 'seek', k: to, beat: 0 }); this.node.port.postMessage({ t: 'rate', k: to, rate: 1 }); await wait(Math.max(0, at - c.currentTime - .1)); this.node.port.postMessage({ t: 'play', k: to, on: true, at }); }
    if (!ok) { bd.end(.8); this.br = null; this.mixing = null; A.play = false; this.live = to; this.cur = this.nextIdx; this.emit('error', '這部影片不能在外面的網頁播放，換下一首。'); if (this.fails++ < this.list.length && await this.prepare()) this.cross(); return; }
    B.play = true; bd.end(2.6); run(.45, 1, 2.6, 'p'); await run(0, 1, 2.6, 'q'); this.br = null; if (!B.isYt) this.yt?.show(false); this.landed(to);
  }
  async prev() { if (!this.started) return; if (this.mixing || this.br || this.man) return this.emit('note', '正在接歌，等一下再換'); if (this.hold) this.toggle(); if (this.cur <= 0 || this.list.length < 2) { this.seekTo?.(0); return this.emit('note', '從頭播這首'); } if (await this.prepare(this.cur - 1)) { this.arm(true); this.emit('note', '下個段落回到上一首'); } }
  async mixNow() { if (this.man) { if (this.auto) return; this.auto = setInterval(() => { const m = this.man; if (!m) { clearInterval(this.auto); this.auto = 0; return; } m.p = Math.min(1, m.p + .03); if (m.p >= 1) { clearInterval(this.auto); this.auto = 0; this.xdrop(true); } }, 40); return; } if (!this.started || this.mixing || this.br) return; if (this.hold) this.toggle(); if (this.deck[1 - this.live].loading) { this.emit('note', '下一首還在上盤，馬上好。'); return; } this.arm(true); this.emit('note', '好，下個段落就換歌'); }
  // 選一首歌：排在目前這首後面，載好就接
  async next(id, now = true) {
    if (!this.started) { let i = this.list.indexOf(id); if (i < 0) { this.list.unshift(id); i = 0; } return this.start(i); }
    if (this.mixing || this.br) { this.pending = id; this.emit('note', '這次接完就換這首'); return; }
    let i = this.list.indexOf(id); if (i === this.cur && this.deck[this.live].track.id === id) { this.emit('note', '這首正在播'); return; }
    if (i !== this.cur + 1) { if (i >= 0) { this.list.splice(i, 1); if (i < this.cur) this.cur--; } this.list.splice(this.cur + 1, 0, id); }
    if (now && this.hold) this.toggle(); // 暫停中點歌：先恢復播放才接得過去
    this.emit('queue'); if (await this.prepare(this.cur + 1) && now) { this.arm(true); this.emit('note', '下個段落就接這首'); }
  }
  add(id) { this.list.push(id); this.emit('queue'); this.refresh(); }
  // 接下來的順序：從下一首起繞一圈；回傳歌單位置
  upcoming() { const n = this.list.length, s = this.started ? this.cur + 1 : 0; return Array.from({ length: this.started ? n - 1 : n }, (_, i) => (s + i) % n).filter(i => !this.started || i !== this.cur); }
  place(id) { return this.upcoming().findIndex(i => this.list[i] === id); }
  pin(i) { if (i === this.cur && this.started) return; const id = this.list[i]; this.list.splice(i, 1); if (i < this.cur) this.cur--; this.list.splice(this.started ? this.cur + 1 : 0, 0, id); this.emit('queue'); this.refresh(); }
  // 拖移排序：from、to 是「接下來」清單裡的位置；正在接的那首不動
  arrange(from, to) {
    const mix = this.mixing || this.br, up = this.upcoming(), lock = mix ? 1 : 0; to = Math.max(lock, Math.min(up.length - 1, to)); if (from < lock || from === to || from >= up.length) return false;
    const ids = up.map(i => this.list[i]); let pre = this.started ? up.filter(i => i > this.cur).length : up.length; const c = this.list[this.cur];
    const [x] = ids.splice(from, 1); if (from < pre) pre--; ids.splice(to, 0, x); if (to <= pre) pre++;
    if (!this.started) this.list = ids; else { const wrap = ids.slice(pre); this.list = [...wrap, c, ...ids.slice(0, pre)]; this.cur = wrap.length; }
    if (mix) this.nextIdx = (this.cur + 1) % this.list.length; this.emit('queue'); this.refresh(); return true;
  }
  // 點波形跳到那裡，落在小節開頭
  seekTo(p) {
    const k = this.live, d = this.deck[k]; if (!d.track || this.mixing || this.br) return false;
    if (d.isYt) { const a = d.track.s || 0, z = d.track.e || d.dur; this.yt.p.seekTo(a + p * (z - a), true); return true; }
    const b = Math.max(0, Math.min(d.beats - 8, Math.round((p * d.dur - d.off) * d.track.bpm / 240) * 4)); this.node.port.postMessage({ t: 'seek', k, beat: b }); d.pos = d.vis = (d.off + b * 60 / d.track.bpm) * d.sr; d.time = this.ctx.currentTime; if (this.deck[1 - k].track && !this.deck[1 - k].loading) this.arm(); return true;
  }
  clear() { const c = this.started ? this.list[this.cur] : this.list[0]; this.list = [c]; this.cur = this.started ? 0 : -1; this.nextIdx = 0; this.emit('queue'); this.refresh(); }
  refresh() { if (!this.started || this.mixing || !this.list.length) return; const n = (this.cur + 1) % this.list.length, d = this.deck[1 - this.live]; if ((d.loading || d.track)?.id !== this.list[n]) this.prepare(n); else this.nextIdx = n; }
  remove(i) { if (this.list.length < 2) return; this.list.splice(i, 1); if (i < this.cur) this.cur--; else if (i === this.cur) this.cur--; this.emit('queue'); this.refresh(); }
  move(i, d) { const j = i + d; if (j < 0 || j >= this.list.length) return;[this.list[i], this.list[j]] = [this.list[j], this.list[i]]; if (this.cur === i) this.cur = j; else if (this.cur === j) this.cur = i; this.emit('queue'); this.refresh(); }
  setList(ids) { const c = this.deck[this.live].track?.id; this.list = [...ids]; if (this.started) { const i = this.list.indexOf(c); if (i >= 0) this.cur = i; else { this.cur = -1; } } this.emit('queue'); this.refresh(); }
  advance() { if (this.armed && this.mixMode === 'bridge') return this.cross(); if (this.deck[1 - this.live].track && !this.deck[1 - this.live].loading) { const k = this.live = 1 - this.live; this.cur = this.nextIdx; this.node.port.postMessage({ t: 'seek', k, beat: 0 }); this.node.port.postMessage({ t: 'rate', k, rate: 1 }); this.node.port.postMessage({ t: 'play', k, on: true }); this.emit('live', this.deck[k].track); this.prepare(); } }
  toggle() { if (this.br) return this.emit('note', '正在接歌，等一下再暫停'); if (this.deck[this.live].isYt) this.hold ? this.yt.resume() : this.yt.pause(); this.hold = !this.hold; this.playing = !this.hold; if (!this.hold) this.ctx.resume(); this.node.port.postMessage({ t: 'freeze', on: this.hold }); this.emit('queue'); }
  scratch(k, on, v = 0) { if (this.deck[k].isYt) return; this.node?.port.postMessage({ t: 'scratch', k, on, v }); }
  pad(type, on) {
    if (!this.node || !this.started) return; const k = this.live; if (this.deck[k].isYt) { if (on) this.emit('note', 'YouTube 影片不能加效果'); return; }
    if (type === 'filter') { this.set(this.padF.frequency, on ? 1400 : 10, on ? .5 : .06); this.padOn = on; return; }
    if (type === 'echo') { this.delay.delayTime.value = 60 / this.bpmNow() * .75; this.set(this.ch[k].send.gain, on ? .6 : 0, .02); return; }
    this.node.port.postMessage({ t: 'pad', k, type, on });
  }
  async shot(name) { await this.boot(); this.ctx.resume(); this.fx.shot(name); }
  rawBeat(k) { const d = this.deck[k]; return (d.pos / d.sr + (this.ctx.currentTime - d.time) * d.rate - d.off) * d.track.bpm / 60; }
  levels() {
    if (!this.an) return { bass: 0, all: 0, hi: 0 };
    const y = this.deck[this.live]; if (y.isYt && y.play && !this.br) { const p = Math.exp(-(this.beatOf(this.live) % 1) * 4); for (let i = 0; i < 512; i++) this.freq[i] = Math.max(0, 150 - i * .4 + 70 * Math.sin(i * .7 + performance.now() / 190) + 40 * p); return { bass: .35 + .45 * p, all: .4, hi: .3 }; }
    this.an.getByteFrequencyData(this.freq); const f = this.freq, s = (a, b) => { let x = 0; for (let i = a; i < b; i++) x += f[i]; return x / (b - a) / 255; };
    return { bass: s(1, 5), all: s(4, 90), hi: s(110, 300) };
  }
  vu(k) { if (!this.ch) return 0; if (this.deck[k].isYt) return this.deck[k].play ? .45 + .35 * Math.exp(-(this.beatOf(k) % 1) * 5) : 0; const c = this.ch[k]; c.an.getByteTimeDomainData(c.buf); let m = 0; for (const v of c.buf) m = Math.max(m, Math.abs(v - 128)); return m / 128; }
  volume(v) { this.vol = v; const y = this.deck[this.live]; if (y.isYt && y.play) this.yt.vol((y.track.vol ?? 1) * v); if (this.master) this.set(this.master.gain, v); }
  // 自己的音樂：找速度與拍點
  async importFile(file) {
    await this.boot(); const data = await file.arrayBuffer(), ab = await this.ctx.decodeAudioData(data.slice(0)), r = detect(ab);
    const t = { id: 'my' + Date.now() + Math.random().toString(36).slice(2, 5), era: 'club', mine: true, title: file.name.replace(/\.[^.]+$/, '').slice(0, 40), en: '', bpm: r.bpm, off: r.off, loose: r.loose, key: '', dur: Math.round(ab.duration), wave: outline(ab.getChannelData(0), ab.getChannelData(Math.min(1, ab.numberOfChannels - 1))), data };
    this.lib.push(t); return t;
  }
}
export function detect(ab) {
  const sr = ab.sampleRate, L = ab.getChannelData(0), R = ab.numberOfChannels > 1 ? ab.getChannelData(1) : L, hz = 200, hop = sr / hz, n = Math.floor(L.length / hop), e = new Float32Array(n), lo = new Float32Array(n); let y = 0, pv = 0;
  for (let i = 0; i < n; i++) { let a = 0, b = 0; const s = Math.floor(i * hop), t = Math.floor(s + hop); for (let j = s; j < t; j++) { const v = (L[j] + R[j]) / 2; y += (v - y) * .02; b += y * y; const h = v - pv; pv = v; a += h * h; } e[i] = Math.log(1 + 3000 * a / hop); lo[i] = Math.log(1 + 400 * b / hop); }
  const fx = new Float32Array(n), fl = new Float32Array(n); for (let i = 1; i < n; i++) { fl[i] = Math.max(0, lo[i] - lo[i - 1]); fx[i] = Math.max(0, e[i] - e[i - 1]) + 1.5 * fl[i]; }
  const sm = new Float32Array(n); for (let i = 2; i < n - 2; i++) sm[i] = (fx[i - 2] + 2 * fx[i - 1] + 3 * fx[i] + 2 * fx[i + 1] + fx[i + 2]) / 9; let mean = 0; for (const v of sm) mean += v / n; for (let i = 0; i < n; i++) sm[i] -= mean;
  const m0 = Math.min(n, hz * 90), st = Math.max(0, Math.floor((n - m0) / 2)), memo = {}, ac0 = l => memo[l] ??= (() => { let s = 0; for (let i = st; i < st + m0 - l; i++) s += sm[i] * sm[i + l]; return s / (m0 - l); })(), ac = l => { const i = Math.floor(l), f = l - i; return ac0(i) * (1 - f) + ac0(i + 1) * f; };
  let best = 120, bs = -1e9;
  for (let b = 72; b <= 168; b += .25) { const l = 60 / b * hz, s = (ac(l) + ac(l * 2) + 1.4 * ac(l * 4) + .7 * ac(l * 8)) * Math.exp(-.5 * (Math.log2(b / 116) / .6) ** 2); if (s > bs) { bs = s; best = b; } }
  const mag = f => { const w = 2 * Math.PI * f / 60 / hz; let re = 0, im = 0; for (let i = 0; i < n; i++) { re += sm[i] * Math.cos(w * i); im += sm[i] * Math.sin(w * i); } return Math.hypot(re, im); }, score = b => mag(b) + mag(2 * b) + mag(4 * b);
  let bb = best, sc = 0; for (let b = best - 1; b <= best + 1; b += .04) { const s = score(b); if (s > sc) { sc = s; bb = b; } } const c0 = bb; for (let b = c0 - .04; b <= c0 + .04; b += .005) { const s = score(b); if (s > sc) { sc = s; bb = b; } }
  const r = Math.round(bb); if (Math.abs(bb - r) < .04) bb = r;
  // 拍點位置：低音與整體起音最集中的地方
  const per = 60 / bb, comb = o => { let s = 0, c = 0; for (let t = o * hz; t < n - 2; t += per * hz) { const i = Math.round(t); s += 2.5 * fl[i] + 1.5 * fl[Math.max(0, i - 1)] + 1.5 * fl[i + 1] + .5 * (fx[i] + fx[i + 1]); c++; } return s / c; };
  let off = 0, top = 0, avg = 0, cn = 0; for (let o = 0; o < per; o += .0025) { const v = comb(o); avg += v; cn++; if (v > top) { top = v; off = o; } } avg /= cn;
  const acc = [0, 0, 0, 0]; for (let b = 0; (off + b * per) * hz < n - 8; b++) { const i = Math.round((off + b * per) * hz); let m = 0; for (let j = Math.max(0, i - 4); j < i + 6; j++) m = Math.max(m, fl[j]); acc[b % 4] += m; }
  off += acc.indexOf(Math.max(...acc)) * per;
  return { bpm: +bb.toFixed(3), off, loose: top / avg < 1.5, conf: +(top / avg).toFixed(1) };
}
