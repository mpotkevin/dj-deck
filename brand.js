// 魔術治療師的小彩蛋：飛鳥標誌、跳舞機小畫面
const base = new URL('brand/', import.meta.url).href, load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = base + s; });
export const bird = load('bird.png');
export const OWN = [{ id: 'yt_ag70-BVSxhA', yt: 'ag70-BVSxhA', title: '手勢跳舞機', sub: '拍、握拳、切，動動雙手', bpm: 60 }, { id: 'yt_ObkNn1l6x3Y', yt: 'ObkNn1l6x3Y', title: '腳步跳舞機', sub: '坐著也能動動腳', bpm: 64 }, { id: 'yt_QhBfakQLUwE', yt: 'QhBfakQLUwE', title: '猜拳跳舞機', sub: '要贏還是要輸？', bpm: 90 }];
// 把白色標誌換成指定顏色
export const tint = (img, c) => { const o = document.createElement('canvas'); o.width = img.width; o.height = img.height; const x = o.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = c; x.fillRect(0, 0, o.width, o.height); return o; };
const ICON = [
  [(x, r) => { x.beginPath(); x.roundRect(-r * .62, -r * .1, r * 1.24, r * .85, r * .3); x.fill(); for (let i = 0; i < 4; i++) { x.beginPath(); x.roundRect(-r * .6 + i * r * .31, -r * (.72 + (i % 3 ? .16 : 0)), r * .25, r, r * .12); x.fill(); } }, (x, r) => { x.beginPath(); x.roundRect(-r * .7, -r * .5, r * 1.4, r * 1.1, r * .38); x.fill(); }, (x, r) => { x.beginPath(); x.roundRect(-r * .2, -r * .85, r * .44, r * 1.7, r * .2); x.fill(); x.beginPath(); x.roundRect(-r * .5, -r * .1, r * .4, r * .7, r * .18); x.fill(); }],
  [(x, r) => { x.beginPath(); x.ellipse(0, -r * .32, r * .4, r * .5, 0, 0, 7); x.ellipse(0, r * .55, r * .28, r * .32, 0, 0, 7); x.fill(); }],
  [(x, r) => { x.beginPath(); x.roundRect(-r * .62, -r * .45, r * 1.24, r, r * .36); x.fill(); }, (x, r) => { for (const a of [-.3, .3]) { x.save(); x.rotate(a); x.beginPath(); x.roundRect(-r * .14, -r * .9, r * .28, r * 1.1, r * .13); x.fill(); x.restore(); } x.beginPath(); x.roundRect(-r * .45, 0, r * .9, r * .75, r * .28); x.fill(); }, (x, r) => { for (let i = 0; i < 5; i++) { x.save(); x.translate(0, r * .5); x.rotate((i - 2) * .36); x.beginPath(); x.roundRect(-r * .12, -r * 1.35, r * .24, r * 1.3, r * .12); x.fill(); x.restore(); } }],
];
const rnd = n => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
// 迷你跳舞機：圖案往下掉，碰到線的時候剛好在拍點上；每 32 拍換一款
export function miniDance(x, w, h, beat) {
  const k = Math.floor(beat / 32) % 3, bg = ['#1a0b33', '#0b2340', '#fff1cf'][k], ink = k === 2 ? '#2a2340' : '#ffffff', GL = ['#2fd67f', '#3aa4ff'], ly = h * .8, L = w * .17, LW = w * .33;
  x.fillStyle = bg; x.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) { x.fillStyle = k === 2 ? 'rgba(42,35,64,.07)' : 'rgba(255,255,255,.07)'; x.fillRect(L + i * LW + 4, h * .2, LW - 8, h * .8); } const f = Math.exp(-(beat % 1) * 4);
  for (let n = Math.ceil(beat / 2) * 2 + 8; n > beat - 1; n -= 2) { const y = ly - (n - beat) * h * .15; if (y < h * .18 || n < 0) continue; const s = rnd(n) > .5 ? 1 : 0, S = ICON[k], r = w * .066; x.save(); x.globalAlpha = y > ly ? Math.max(0, 1 - (y - ly) / (h * .12)) : 1; x.translate(L + (s + .5) * LW, y); x.fillStyle = GL[s]; x.beginPath(); x.roundRect(-LW * .4, -r * 1.15, LW * .8, r * 2.3, r * .6); x.fill(); x.fillStyle = '#fff'; S[Math.floor(rnd(n + 5) * S.length)](x, r * .82); x.restore(); }
  x.fillStyle = k === 2 ? '#2a2340' : '#ffd23f'; x.fillRect(L, ly - 2 - f * 2, LW * 2, 4 + f * 4); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 ${Math.round(h * .12)}px "Noto Sans TC","Noto Sans CJK TC",sans-serif`; x.fillText(OWN[k].title, w / 2, h * .1); return k;
}
