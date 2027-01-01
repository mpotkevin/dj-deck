import { HIP, dancePose, rig } from './dancer.js?v=0f32c3b8';
import { REAL, loadMoves, realPose, realRig } from './mocap.js?v=0f32c3b8';
import { OUTFITS, wardrobe } from './outfits.js?v=0f32c3b8';
export { OUTFITS };
// 帶運動的教練：直接沿用「職能治療師 3D角色素材」，只控制動作
const H = (L, R, w) => ({ L: { p: L[0], dir: L[1], back: L[2], fist: 0, w }, R: { p: R[0], dir: R[1], back: R[2], fist: 0, w } }), UP = [0, 1, 0], BK = [0, 0, -1], FW = [0, 0, 1];
// draw(P, w, side, sit)：w 是一下動作的 0 到 1，side 是 0 左 1 右。crowd 給後面的舞客跟著做
export const MOVES = [
  { n: '原地踏步', draw(P, w, s) { P[s ? 'R' : 'L'].up = w; }, crowd: (w, s) => [.15, s ? .7 * w : -.3 * w, .9, .15, s ? -.3 * w : .7 * w, .9, 0, .05 * w, 0, s ? 0 : w, s ? w : 0] },
  { n: '踏步拍手', draw(P, w, s) { P[s ? 'R' : 'L'].up = w * .8; P.open = 1; P.clap = Math.max(0, 1 - Math.abs(w - 1) * 2.2); }, crowd: (w, s) => [-.1 - .25 * w, 1.1, 1.2, -.1 - .25 * w, 1.1, 1.2, 0, .05 * w, 0, s ? 0 : w, s ? w : 0] },
  { n: '左右側點', draw(P, w, s) { const q = P[s ? 'R' : 'L']; q.sd = w; q.sa = Math.sin(Math.PI * w) * .4; P.open = .8; }, crowd: (w, s) => [.4 + .4 * w, .3, .6, .4 + .4 * w, .3, .6, (s ? .2 : -.2) * w, .03 * w, 0, 0, 0] },
  { n: '雙手往前推', draw(P, w, s, sit) { const y = sit ? 1 : 1.36; P.hand = H([[-.2, y, .2 + .32 * w], UP, BK], [[.2, y, .2 + .32 * w], UP, BK], 1); P.nod = w * .5; }, crowd: w => [.05, 1.5, 1.5 * (1 - w), .05, 1.5, 1.5 * (1 - w), 0, 0, 0, 0, 0] },
  { n: '腳跟前點', draw(P, w, s) { P[s ? 'R' : 'L'].fw = w; }, crowd: (w, s) => [.3, .4, 1.1, .3, .4, 1.1, 0, -.02 * w, (s ? .2 : -.2) * w, s ? 0 : w * .5, s ? w * .5 : 0] },
  { n: '輪流舉高', draw(P, w, s, sit) { const y = sit ? 1.04 : 1.42, up = [.27, y + (sit ? .48 : .36), .08], lo = [.27, y - .3, .24]; const a = [[s ? -lo[0] : -up[0], s ? lo[1] : up[1], .1], s ? FW : UP, s ? UP : BK], b = [[s ? up[0] : lo[0], s ? up[1] : lo[1], .1], s ? UP : FW, s ? BK : UP]; P.hand = H(a, b, w); }, crowd: (w, s) => [s ? .2 : .2 + .1 * w, s ? .2 : .2 + 2.6 * w, .3, s ? .2 + .1 * w : .2, s ? .2 + 2.6 * w : .2, .3, (s ? .08 : -.08) * w, .04 * w, 0, 0, 0] },
  { n: '張開手臂', draw(P, w, s, sit) { const y = sit ? 1.02 : 1.38, x = .2 + .46 * w; P.hand = H([[-x, y, .4 - .32 * w], [-w, 0, 1 - w * .9], UP], [[x, y, .4 - .32 * w], [w, 0, 1 - w * .9], UP], 1); }, crowd: w => [.2 + 1.3 * w, 1.3 * (1 - w), .5 * (1 - w), .2 + 1.3 * w, 1.3 * (1 - w), .5 * (1 - w), 0, .03 * w, 0, 0, 0] },
  { n: '半蹲站起', sit: '踮腳跟', draw(P, w, s, sit) { if (sit) { P.L.toe = P.R.toe = w; return; } P.bend = w; P.hand = H([[-.15, 1.18, .4], FW, UP], [[.15, 1.18, .4], FW, UP], w); }, crowd: w => [.1, 1.3 * w, .2, .1, 1.3 * w, .2, 0, -.2 * w, 0, 0, 0] },
];
const script = s => new Promise((ok, no) => { const e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = no; document.head.append(e); });
export class Coach {
  constructor() { this.cv = document.createElement('canvas'); this.cv.width = 720; this.cv.height = 1020; this.x = this.cv.getContext('2d'); this.sit = false; this.slow = true; this.outfit = 'sport'; this.ready = false; this.lag = -.03; this.style = 'real'; this.P = null; } // style：hip 街舞風、fit 健康操
  get list() { return this.style === 'real' && REAL.length ? REAL : this.style === 'fit' ? MOVES : HIP; }
  load() { return this.p ??= (async () => { if (!window.THREE) await script('coach/three.min.js'); if (!window.OTCharacter) await script('coach/character.js'); this.ch = await window.OTCharacter.create(); const go = rig(this.ch); await loadMoves().catch(e => console.error(e)); const real = REAL.length ? realRig(this.ch, go.legs) : null; this.wd = wardrobe(this.ch); this.ch.scene.onBeforeRender = () => { if (this.M) real(this.M, this.sit, this.beatNow); else if (this.D) go(this.D, this.sit); this.wd.frame(this.beatNow || 0, this.sit); this.ch.man.scale.setScalar(.74); this.ch.man.updateMatrixWorld(true); }; this.ready = true; })(); }
  // 連續的拍子：換歌或跳段落時，八拍不會斷掉，動作也不會跳
  clock(raw, id) { if (!Number.isFinite(raw)) return this.tot || 0; if (this.tot != null && (id !== this.id || Math.abs(raw - this.lr) > 2)) this.off = Math.round((this.tot - raw) / 8) * 8; else if (this.tot == null) this.off = 0; this.id = id; this.lr = raw; return this.tot = Math.max(0, raw + this.off); }
  // 每個動作做 32 拍（四個八拍），最後 8 拍預告下一個。姿勢剛好在拍點上到位、停一下再收回：慢的是 1 到位、2 收回；快的是每拍都到位
  at(beat) {
    const b = Math.max(0, beat), len = 32, u = this.slow ? 2 : 1, L = this.list, sh = L === REAL ? 0 : u / 2, i = Math.floor((b + sh) / len) % L.length, r = b / u, f = r % 1, a = .3, e = v => v * v * (3 - 2 * v);
    const w = f > 1 - a ? e((f - 1 + a) / a) : f < .5 - a ? 1 : f < .5 ? 1 - e((f - .5 + a) / a) : 0;
    return { m: L[i], prev: L[(i + L.length - 1) % L.length], next: L[(i + 1) % L.length], w, s: Math.floor(r + .5) % 2, count: Math.floor(b) % 8 + 1, left: len - (b + sh) % len, name: m => this.sit && m.sit || m.n };
  }
  draw(beat, run, t) {
    if (!this.ready) return; const P = window.OTCharacter.pose(), a = this.at(beat), rl = this.style === 'real' && REAL.length, hip = !rl && this.style !== 'fit'; this.M = null; P.stand = !this.sit; P.g.t = t; P.g.mood = t % 4 > 3.86 ? 'blink' : 'joy'; this.beatNow = beat; this.D = null;
    if (rl) this.M = realPose(run ? a : { ...a, m: REAL[0], prev: REAL[0], left: 32 - (t * .9 % 16) }, run ? beat : 0, this.slow && run ? 2 : 1); else if (hip) this.D = dancePose(run ? b => this.at(b) : b => ({ ...this.at(b), m: HIP[0], prev: HIP[0], w: 0 }), run ? beat : t * .5, this.sit, this.slow ? 2 : 1);
    else if (run) { a.m.draw(P, a.w, a.s, this.sit); P.nod = Math.max(P.nod || 0, .5 * Math.max(0, Math.cos(beat % 1 * Math.PI * 2))); }
    this.x.clearRect(0, 0, 720, 1020); this.ch.draw(this.x, 360, 866, .82 / .74, P, { outfit: this.wd.wear(this.outfit), yaw: 0 }); return a;
  }
}
