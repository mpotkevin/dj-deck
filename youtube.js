// YouTube 官方嵌入播放器（只播放，不下載），以及兩首歌之間的過門音效
export const canYT = /^https?:$/.test(location.protocol) && !/claude/i.test(location.hostname);
export const ytId = s => { const m = String(s).match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})/); return m ? m[1] : null; };
export const ytIds = s => [...new Set([...String(s).matchAll(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})/g)].map(m => m[1]))];
export async function ytTitle(id) {
  for (const u of ['https://www.youtube.com/oembed?format=json&url=', 'https://noembed.com/embed?url=']) try { const r = await fetch(u + encodeURIComponent('https://www.youtube.com/watch?v=' + id)); const j = await r.json(); if (j.title) return j.title; } catch {}
  return '';
}
export class YT {
  constructor(e) {
    this.e = e; this.box = document.getElementById('yt'); this.want = 100;
    this.ready = new Promise((ok, no) => {
      const mk = () => { this.p = new window.YT.Player('ytp', { width: '100%', height: '100%', playerVars: { playsinline: 1, rel: 0, origin: location.origin }, events: { onReady: () => ok(), onStateChange: x => this.state(x.data), onError: x => this.fail?.(x.data), onAutoplayBlocked: () => this.blocked() } }); };
      if (window.YT?.Player) return mk(); window.onYouTubeIframeAPIReady = mk; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = no; document.head.append(s); setTimeout(() => no(new Error('yt timeout')), 15000);
    });
  }
  show(on) { document.body.classList.toggle('yt', on); }
  blocked() { this.e.emit('note', '請點一下影片的播放鍵'); }
  state(s) {
    this.st = s; const d = this.e.deck[this.e.live];
    if (s === 1) { this.started?.(); if (d.isYt && !this.e.br) { d.play = true; if (this.e.hold) { this.e.hold = false; this.e.playing = true; this.e.node.port.postMessage({ t: 'freeze', on: false }); this.e.emit('queue'); } } }
    if (s === 2 && d.isYt && !this.e.br && !this.e.hold) { this.e.hold = true; this.e.playing = false; this.e.emit('queue'); }
    if (s === 0 && d.isYt && !this.e.br) { d.play = false; this.e.advance(); }
  }
  // 等到影片真的開始播才回報成功
  play(t) {
    return new Promise(ok => {
      const fin = v => { clearTimeout(a); clearTimeout(b); this.started = this.fail = null; if (v) { const n = this.p.getVideoData?.().title; if (n && !t.named) { t.title = n.slice(0, 60); t.named = 1; this.e.emit('titles'); } } ok(v); };
      const a = setTimeout(() => this.blocked(), 5000), b = setTimeout(() => fin(false), 45000);
      this.started = () => fin(true); this.fail = () => fin(false); this.p.loadVideoById({ videoId: t.yt, startSeconds: t.s || 0 });
    });
  }
  stop() { this.p.pauseVideo(); } pause() { this.p.pauseVideo(); } resume() { this.p.playVideo(); }
  vol(v) { const n = Math.round(Math.max(0, Math.min(1, v)) * 100); if (n !== this.last) { this.last = n; this.p.unMute?.(); this.p.setVolume(n); } }
  poll(d) { const now = performance.now(); if (now - (this.pt || 0) < 90) return; this.pt = now; const t = this.p.getCurrentTime?.() ?? 0, u = this.p.getDuration?.() || 0; if (t !== d.pos) { d.pos = d.vis = t; d.time = this.e.ctx.currentTime; } if (u && Math.abs(u - d.dur) > 1) { d.dur = d.track.dur = u; if (this.e.armed && !d.track.e) this.e.arm(); } d.play = this.st === 1 || this.st === 3; }
}

// ---------- 過門音效
const cache = {};
function noise(c, sec, f) { const n = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) f(b.getChannelData(k), n, c.sampleRate, k); return b; }
const make = {
  hiss: c => noise(c, 3, (d, n) => { for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }),
  vinyl: c => noise(c, 4, (d, n, sr) => { let y = 0; for (let i = 0; i < n; i++) { y += ((Math.random() * 2 - 1) - y) * .12; d[i] = y * .09; } for (let j = 0; j < 150; j++) { const p = Math.floor(Math.random() * (n - 200)), a = .1 + Math.random() ** 3 * .8; for (let i = 0; i < 60; i++) d[p + i] += (Math.random() * 2 - 1) * a * Math.exp(-i / 9); } }),
  clap: c => noise(c, 5, (d, n, sr) => { for (let j = 0; j < 1500; j++) { const p = Math.floor(Math.random() * (n - 900)), a = .05 + Math.random() * .13, q = 40 + Math.random() * 60; let y = 0, z = 0; const f = .25 + Math.random() * .3; for (let i = 0; i < 800; i++) { const x = (Math.random() * 2 - 1) * Math.exp(-i / q); y += (x - y) * f; z += (y - z) * .06; d[p + i] += (y - z) * a; } } for (let i = 0; i < 2000; i++) { const w = i / 2000; d[i] = d[i] * w + d[n - 2000 + i] * (1 - w); } }),
};
const buf = (c, k) => cache[k] ??= make[k](c);
export class Bridge {
  constructor(c, out, kind, bpm, t0, soft) {
    this.c = c; this.t0 = t0; this.bar = 240 / bpm; this.spb = 60 / bpm; this.g = c.createGain(); this.g.gain.setValueAtTime(0, t0); this.g.gain.linearRampToValueAtTime(1.7, t0 + this.bar * .9); this.g.connect(out); this.n = 0; this.nodes = [];
    const loop = (k, v) => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = buf(c, k); s.loop = true; g.gain.value = v; s.connect(g).connect(this.g); s.start(t0); this.nodes.push(s); return s; };
    if (kind === 'vinyl') loop('vinyl', .9); else if (kind === 'clap') loop('clap', .8); else if (kind === 'drum') { loop('vinyl', .18); this.soft = soft; const tick = () => { while (this.t0 + this.n * this.spb / 4 < c.currentTime + .3) this.step(this.n++); }; tick(); this.iv = setInterval(tick, 80); }
  }
  hit(t, k, v) {
    const c = this.c, g = c.createGain(); g.connect(this.g);
    if (k === 'k') { const o = c.createOscillator(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(48, t + .07); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .26); o.connect(g); o.start(t); o.stop(t + .3); return; }
    if (k === 'c') { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(v > .3 ? 330 : 220, t); o.frequency.exponentialRampToValueAtTime(v > .3 ? 300 : 195, t + .1); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(g); o.start(t); o.stop(t + .2); return; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = buf(c, 'hiss'); f.type = k === 'h' ? 'highpass' : 'bandpass'; f.frequency.value = k === 'h' ? 8000 : 1900; f.Q.value = k === 'h' ? .7 : .6; const L = k === 'h' ? .05 : .15; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + L); s.connect(f).connect(g); s.start(t, Math.random()); s.stop(t + L + .02);
  }
  step(i) { const t = Math.max(this.c.currentTime, this.t0 + i * this.spb / 4), s = i % 16; if (s % 4 === 0) this.hit(t, 'k', this.soft ? .42 : .7); if (s === 4 || s === 12) this.hit(t, 's', .32); this.hit(t, 'h', s % 4 === 2 ? .16 : .07); if ([3, 6, 11, 14].includes(s)) this.hit(t, 'c', s === 6 || s === 14 ? .34 : .24); }
  nextBar(t) { return this.t0 + Math.ceil((t - this.t0) / this.bar) * this.bar; }
  end(sec) { const t = this.c.currentTime, g = this.g.gain; g.cancelScheduledValues(t); g.setValueAtTime(Math.min(1.7, Math.max(.05, g.value)), t); g.linearRampToValueAtTime(0, t + sec); setTimeout(() => { clearInterval(this.iv); this.nodes.forEach(n => { try { n.stop(); } catch {} }); this.g.disconnect(); }, sec * 1000 + 400); }
}
