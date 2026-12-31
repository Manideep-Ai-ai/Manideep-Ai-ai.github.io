/* Book intro for manideepreddy.website
   1. a Blender-rendered book turns its pages as the real loading percentage climbs
   2. the page's own book drops onto the desk, slams, bursts open
   3. its cover swings open onto the Hello page
   Load in <head>, before the stylesheets. Works on the page's own #tilt, #stage, nav and #next. */
(() => {
const here = document.currentScript ? document.currentScript.src : location.href;
const SHEET = new URL('assets/intro-book.webp', here).href, SHEET_LO = new URL('assets/intro-book-lo.webp', here).href;  // the small one shows first on slow links
const art = f => new URL('assets/' + f + '.webp', here).href;
/* stickers from the book that land around the loader as it fills:
   file, desktop x y, phone x y (vw/vh from centre), width, tilt, % they land at. Phones show the first six. */
const SCRAPS = [['book/real/headphones',-34,-24,-30,-31,120,-12,4],['deco/clap',33,-26,30,-32,118,9,14],['book/real/guitar',-38,16,-34,33,74,-18,28],['book/real/kiwi',36,12,33,27,96,12,40],['book/real/heart',-24,34,-2,38,70,-8,55],['deco/crew',27,32,14,36,150,4,68],['book/real/cat',-41,-2,0,0,92,6,80],['book/real/pin',41,-6,0,0,54,-20,92]];
const SMALL = innerWidth < 760;
const FRAMES = 60, COLS = 8, ROWS = 8;
const MIN_MS = 2600, MAX_MS = 9000;          // shortest and longest the loader may stay up
const OPEN_TO = 1;                           // nav data-page value of the Hello (photo) page
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const wait = ms => new Promise(r => setTimeout(r, ms));
const frame = () => new Promise(r => requestAnimationFrame(r));

const css = document.createElement('style');
css.textContent = `
.bi-on{overflow:hidden}
.bi-on .scaler{animation:none!important}
.bi-on #tilt{transition:none!important}
.bi-hide #tilt,.bi-hide .bar,.bi-hide header,.bi-hide .note{opacity:0}
.bi-hide .deco{visibility:hidden}
header,.bar,.note{transition:opacity .5s}
#bi{position:fixed;inset:0;z-index:9998;display:grid;place-content:center;justify-items:center;background:radial-gradient(ellipse 75% 70% at 50% 46%,transparent 45%,rgba(30,42,28,.22)),radial-gradient(rgba(92,112,87,.18) 1px,transparent 1.4px) 0 0/18px 18px,#ACC5A6;color:#1E2A1C;overflow:hidden}
#bi .bw{position:relative;z-index:2}
#bi .bw::after{content:"";position:absolute;left:16%;right:16%;bottom:9%;height:11%;z-index:-1;border-radius:50%;background:radial-gradient(closest-side,rgba(30,42,28,.42),rgba(30,42,28,.14) 60%,transparent);filter:blur(5px);animation:biBreath 2.4s ease-in-out infinite}
@keyframes biBreath{50%{transform:scaleX(.92);opacity:.8}}
#bi .tag{position:relative;z-index:3;display:grid;justify-items:center;background:#F7F8F2;padding:10px 26px 12px;margin-top:-8px;rotate:-2deg;box-shadow:3px 4px 0 rgba(30,42,28,.16),0 14px 26px -8px rgba(30,42,28,.35)}
#bi .tag::before{content:"";position:absolute;top:-11px;left:50%;width:84px;height:22px;translate:-50% 0;rotate:4deg;background:rgba(209,237,211,.85) repeating-linear-gradient(90deg,rgba(255,255,255,.3) 0 3px,transparent 3px 7px);box-shadow:0 1px 2px rgba(30,42,28,.15)}
#bi .pr{width:min(220px,60vw);height:9px;margin-top:8px;border-radius:5px;background:rgba(30,42,28,.12);box-shadow:inset 0 1px 2px rgba(30,42,28,.25);overflow:hidden}
#bi .pr i{display:block;height:100%;width:calc(var(--p,0) * 1%);border-radius:5px;background:linear-gradient(#89A482,#5C7057);box-shadow:inset 0 -1px 0 rgba(30,42,28,.25)}
#bi .sc{position:absolute;left:calc(50% + var(--x) * 1vw);top:calc(50% + var(--y) * 1vh);width:calc(var(--w) * 1px);translate:-50% -50%;z-index:1;opacity:0;rotate:calc(var(--r) * 1deg);transform-origin:50% 6%}
#bi .sc img{display:block;width:100%;height:auto;filter:drop-shadow(0 5px 4px rgba(30,42,28,.3))}
#bi .sc i{position:absolute;top:-9px;left:50%;width:max(34px,42%);height:15px;translate:-50% 0;rotate:-7deg;transform-origin:0 50%;opacity:0;background:rgba(209,237,211,.82) repeating-linear-gradient(90deg,rgba(255,255,255,.3) 0 3px,transparent 3px 7px);box-shadow:0 1px 2px rgba(30,42,28,.18);clip-path:polygon(0 10%,5% 0,95% 8%,100% 0,97% 50%,100% 100%,4% 92%,0 100%,3% 50%)}
#bi .sc:nth-child(even) i{rotate:6deg}
/* a sticker is slapped down from above: lifted shadow, overshoot, pressed flat, taped, then flutters on its tape */
#bi .sc.in{opacity:1;animation:biSlap .62s cubic-bezier(.3,1.25,.5,1) both,biFlut 3.4s ease-in-out calc(.7s + var(--i) * .3s) infinite alternate}
#bi .sc.in img{animation:biPress .62s ease-out both}
#bi .sc.in i{animation:biTape .32s .5s cubic-bezier(.3,1.4,.5,1) both}
@keyframes biSlap{0%{opacity:0;scale:1.7;rotate:calc(var(--r) * 1deg - 28deg);translate:-50% calc(-50% - 60px)}55%{opacity:1;scale:.92;rotate:calc(var(--r) * 1deg + 3deg);translate:-50% -50%}78%{scale:1.04}100%{scale:1}}
@keyframes biPress{0%{filter:drop-shadow(0 28px 16px rgba(30,42,28,.14))}55%,100%{filter:drop-shadow(0 5px 4px rgba(30,42,28,.3))}}
@keyframes biTape{from{opacity:0;scale:0 1}to{opacity:1;scale:1}}
@keyframes biFlut{from{rotate:calc(var(--r) * 1deg - 2.5deg)}to{rotate:calc(var(--r) * 1deg + 2.5deg)}}
/* the tag hangs from its tape: it swings in, then keeps a slow sway; the strip runs like tape off a roll */
#bi .tag{transform-origin:50% -8px;animation:biSwing 1.1s cubic-bezier(.3,1.6,.5,1) both,biSway 4s ease-in-out 1.1s infinite alternate}
@keyframes biSwing{from{opacity:0;rotate:-16deg;translate:0 -34px}}
@keyframes biSway{from{rotate:-2.8deg}to{rotate:-1.2deg}}
#bi .pr i{background:repeating-linear-gradient(-45deg,rgba(247,248,242,.22) 0 6px,transparent 6px 12px),linear-gradient(#89A482,#5C7057);background-size:17px 100%,auto;animation:biRun .7s linear infinite}
@keyframes biRun{to{background-position:17px 0,0 0}}
@media (max-width:759px){#bi .sc{--w:58!important}#bi .sc:nth-child(n+7){display:none}}
#bi .bw:not(.ready)::after{opacity:0;animation:none}
@media (prefers-reduced-motion:reduce){#bi .sc.in,#bi .sc.in img,#bi .sc.in i,#bi .tag,#bi .pr i,#bi .bw::after{animation:none}#bi .sc.in i{opacity:1}}
#bi .bk{width:min(560px,92vw,72vh);aspect-ratio:4/3;background-size:${COLS*100}% ${ROWS*100}%;background-repeat:no-repeat;transform-origin:50% 70%}
#bi .ct{display:flex;align-items:baseline;font:400 clamp(46px,9vw,74px)/1 'Bowlby One','Arial Black',sans-serif;color:#1E2A1C;font-variant-numeric:tabular-nums;text-shadow:3px 3px 0 #D1EDD3}
#bi .ct small{font-size:.45em;margin-left:.12em;color:#5C7057}
#bi .ms{position:relative;z-index:3;font:700 24px/1.2 Caveat,'Segoe Print',cursive;color:#3E5039;margin-top:14px;min-height:1.2em;text-shadow:0 1px 0 rgba(247,248,242,.6)}
.bi-skip{position:fixed;right:max(20px,env(safe-area-inset-right));bottom:20px;z-index:10001;min-height:44px;padding:0 18px;border:0;border-radius:24px;background:#5C7057;color:#F7F8F2;font:600 15px 'DM Sans',system-ui,sans-serif;cursor:pointer;box-shadow:0 3px 0 #3E5039,0 8px 16px rgba(30,42,28,.25);transition:translate .15s,box-shadow .15s}
.bi-skip:hover{translate:0 1px;box-shadow:0 2px 0 #3E5039,0 6px 12px rgba(30,42,28,.25)}
.bi-skip:focus-visible{outline:3px solid #1E2A1C;outline-offset:2px}
#bi-fx{position:fixed;inset:0;z-index:9000;pointer-events:none;width:100%;height:100%}`;
root.appendChild(css);

let running = false, skipped = false, skipFns = [];
const orSkip = p => Promise.race([p, new Promise(r => { if (skipped) r(); else skipFns.push(r); })]);

function loader() {
  const el = document.createElement('div');
  el.id = 'bi'; el.setAttribute('role', 'progressbar'); el.setAttribute('aria-label', 'Loading portfolio');
  el.setAttribute('aria-valuemin', 0); el.setAttribute('aria-valuemax', 100);
  el.innerHTML = SCRAPS.map(([f, dx, dy, mx, my, w, r], i, _, x = SMALL ? mx : dx, y = SMALL ? my : dy) => `<span class="sc" style="--x:${x};--y:${y};--w:${w};--r:${r};--i:${i}"><img src="${art(f)}" alt=""><i></i></span>`).join('') +
    '<div class="bw"><div class="bk"></div></div><div class="tag"><div class="ct"><span>0</span><small>%</small></div><div class="pr"><i></i></div></div><div class="ms"></div>';
  root.appendChild(el);
  const bk = el.querySelector('.bk'), n = el.querySelector('.ct span'), ms = el.querySelector('.ms'), sc = [...el.querySelectorAll('.sc')];
  bk.style.backgroundImage = `url("${SHEET}"),url("${SHEET_LO}")`;
  const LINES = [[0,'finding the scissors'],[25,'sticking in the photos'],[50,'untangling the tape'],[75,'drawing the arrows'],[100,'done!']];
  let ten = 0, line = '';
  return { el, bk, sc, set(p) {
    const f = Math.min(FRAMES - 1, Math.floor(p / 100 * (FRAMES - 1)));
    bk.style.backgroundPosition = `${f % COLS / (COLS - 1) * 100}% ${Math.floor(f / COLS) / (ROWS - 1) * 100}%`;
    const v = Math.floor(p); n.textContent = v; el.setAttribute('aria-valuenow', v); el.style.setProperty('--p', v);
    sc.forEach((s, i) => s.classList.toggle('in', v >= SCRAPS[i][7]));
    const l = LINES.filter(l => v >= l[0]).pop()[1];
    if (l !== line) { line = ms.textContent = l; if (!reduced) ms.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 560, easing: 'cubic-bezier(.3,.7,.4,1)' }); }
    if ((v / 10 | 0) !== ten && !reduced) n.animate([{ scale: 1.28, rotate: '-5deg' }, { scale: 1, rotate: '0deg' }], { duration: 280, easing: 'cubic-bezier(.3,1.6,.5,1)' });
    ten = v / 10 | 0;
  }};
}

/* real progress: every picture on the page, the fonts, and the page itself */
function track() {
  const st = { done: 0, total: 3 };
  const one = p => p.catch(() => {}).then(() => st.done++);
  const img = new Image(); img.src = SHEET; one(img.decode());
  const lo = new Image(); lo.src = SHEET_LO; st.sheet = Promise.race([lo.decode(), img.decode()]).catch(() => {});
  const dom = document.readyState === 'loading' ? new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true })) : Promise.resolve();
  one(dom);
  st.all = dom.then(async () => {
    const urls = [...new Set([...document.images].map(i => i.currentSrc || i.src).filter(u => u && !u.startsWith('data:')))];
    st.total += urls.length;
    await Promise.all([one(document.fonts ? document.fonts.ready : Promise.resolve()), ...urls.map(u => one(new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = u; })))]);
  });
  st.dom = dom;
  return st;
}

/* dust and paper scraps thrown out by the slam */
function burst(box) {
  const c = document.createElement('canvas'); c.id = 'bi-fx'; document.body.appendChild(c);
  const k = Math.min(devicePixelRatio || 1, 2), w = c.width = innerWidth * k, h = c.height = innerHeight * k, g = c.getContext('2d');
  const R = Math.random, col = ['#5C7057','#89A482','#D1EDD3','#F7F8F2','#3E4F3A','#EEF2EA'];
  const cx = (box.left + box.right) / 2, cy = (box.top + box.bottom) / 2, small = innerWidth < 760;
  const edge = () => { const a = R() * 4 | 0, t = R(); return a < 2 ? [box.left + t * box.width, a ? box.top : box.bottom] : [a === 2 ? box.left : box.right, box.top + t * box.height]; };
  const dust = Array.from({ length: small ? 26 : 54 }, () => { const [x, y] = edge(), a = Math.atan2(y - cy, x - cx) + (R() - .5) * .7, v = 3 + R() * 9; return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .45, r: 14 + R() * 30, l: 1 }; });
  const specks = Array.from({ length: small ? 40 : 90 }, () => { const [x, y] = edge(), a = Math.atan2(y - cy, x - cx) + (R() - .5) * .9, v = 4 + R() * 12; return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .5 - R() * 3, r: .6 + R() * 1.6, l: .6 + R() * .4 }; });
  const bits = Array.from({ length: small ? 18 : 40 }, () => { const [x, y] = edge(), a = Math.atan2(y - cy, x - cx) + (R() - .5), v = 7 + R() * 14; return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5 - R() * 6, s: 6 + R() * 13, a: R() * 6, va: (R() - .5) * .35, f: R() * 6, vf: .12 + R() * .2, c: col[R() * col.length | 0], j: [R(), R(), R(), R()], ruled: R() < .3 }; });
  let last = performance.now(), age = 0;
  (function step(now) {
    const d = Math.min((now - last) / 16.67, 3); last = now; age += d;
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h);
    for (const p of dust) { p.x += p.vx * d; p.y += p.vy * d; p.vx *= .9 ** d; p.vy *= .9 ** d; p.r += 1.1 * d; p.l -= .022 * d; if (p.l <= 0) continue;
      const q = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); q.addColorStop(0, `rgba(235,242,228,${p.l * .32})`); q.addColorStop(1, 'rgba(235,242,228,0)'); g.fillStyle = q; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }
    for (const p of bits) { p.vx *= .97 ** d; p.vy = p.vy * .985 ** d + .42 * d; p.x += p.vx * d + Math.sin(p.f) * .8; p.y += p.vy * d; p.a += p.va * d; p.f += p.vf * d;
      const s = p.s, cf = Math.cos(p.f), shape = () => { g.beginPath(); g.moveTo(-s, -s * (.4 + p.j[0] * .4)); g.lineTo(s * (.6 + p.j[1] * .4), -s * .7); g.lineTo(s, s * (.3 + p.j[2] * .4)); g.lineTo(-s * (.5 + p.j[3] * .5), s * .6); g.closePath(); };
      const fade = Math.max(0, Math.min(1, (120 - age) / 30));
      g.save(); g.translate(p.x + 6, p.y + 10); g.rotate(p.a); g.scale(1, cf); g.globalAlpha = fade * .16; g.fillStyle = '#0f160d'; shape(); g.fill(); g.restore();
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, cf); g.globalAlpha = fade; g.fillStyle = p.c; shape(); g.fill();
      if (p.ruled && cf > 0) { g.strokeStyle = 'rgba(92,112,87,.45)'; g.lineWidth = .8; g.beginPath(); g.moveTo(-s, -s * .1); g.lineTo(s, -s * .1); g.moveTo(-s, s * .3); g.lineTo(s, s * .3); g.stroke(); }
      g.fillStyle = `rgba(20,30,18,${(cf < 0 ? .22 : 0) + (1 - Math.abs(cf)) * .25})`; shape(); g.fill(); g.restore(); }
    for (const p of specks) { p.vx *= .93 ** d; p.vy = p.vy * .93 ** d + .12 * d; p.x += p.vx * d; p.y += p.vy * d; p.l -= .012 * d; if (p.l <= 0) continue;
      g.globalAlpha = p.l * .7; g.fillStyle = '#3E4F3A'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    age < 120 && !(skipped && age > 20) ? requestAnimationFrame(step) : c.remove();
  })(last);
}

const anims = [];
const play = (el, kf, o) => { const a = el.animate(kf, o); anims.push(a); return a.finished.catch(() => {}); };

async function slam() {
  const tilt = document.getElementById('tilt'), stage = document.getElementById('stage');
  const V = innerHeight, P = 'perspective(1800px)';
  root.classList.remove('bi-hide');
  document.querySelectorAll('header,.bar,.note').forEach(e => play(e, [{ opacity: 0 }, { opacity: 0 }], { duration: 480 }));
  await orSkip(play(tilt, [
    { transform: `${P} translateY(${-V * .98}px) scale(1.9) rotateX(48deg) rotateZ(-17deg)`, opacity: 1, easing: 'cubic-bezier(.55,0,.95,.55)' },
    { transform: `${P} translateY(0) scale(1) rotateX(0deg) rotateZ(0deg)`, opacity: 1 }], { duration: 480 }));
  if (skipped) return;
  burst(document.querySelector('#book').getBoundingClientRect());
  play(stage, [[0,0],[-9,11],[8,-8],[-6,5],[4,-3],[-2,1],[0,0]].map(([x, y]) => ({ translate: `${x}px ${y}px` })), { duration: 420 });
  document.querySelectorAll('.deco > *').forEach((e, i) => play(e, [{ translate: '0 0' }, { translate: `0 ${-26 - i * 5 % 17}px`, easing: 'ease-in' }, { translate: '0 0' }, { translate: '0 -6px' }, { translate: '0 0' }], { duration: 520, delay: 30 + i * 18, easing: 'ease-out' }));
  await orSkip(play(tilt, [
    { transform: `${P} scale(1.05,.955)`, easing: 'ease-out' },
    { transform: `${P} translateY(-16px) scale(.99,1.012) rotateX(5deg) rotateZ(1deg)`, offset: .4, easing: 'ease-in' },
    { transform: `${P} scale(1.012,.988)`, offset: .75 },
    { transform: `${P} scale(1)` }], { duration: 460 }));
}

const turning = () => document.querySelector('.leaf.turning');
async function settle(max) { const t = performance.now(); await wait(120); while (!skipped && turning() && performance.now() - t < max) await frame(); }
const chapter = p => { const b = document.querySelector(`nav [data-page="${p}"]`); if (b) b.click(); return !!b; };
async function press(id, times, gap) { for (let i = 0; i < times && !skipped; i++) { document.getElementById(id).click(); await wait(gap); } }

async function open() {                         // the cover swings open straight onto the Hello page, no detour through later pages
  if (chapter(OPEN_TO)) { await settle(2600); return; }
  await press('next', 1, 0); await settle(1600);
}

function finish() {                              // always leaves the book on the photo page
  anims.splice(0).forEach(a => { try { a.cancel(); } catch (e) {} });
  document.getElementById('bi')?.remove(); document.querySelector('.bi-skip')?.remove();
  root.classList.remove('bi-on', 'bi-hide'); running = false;
}

async function run() {
  if (running) return; running = true; skipped = false; skipFns = [];
  root.classList.add('bi-on', 'bi-hide');
  const st = track(), ui = loader(), t0 = performance.now();
  const skip = document.createElement('button');
  skip.className = 'bi-skip'; skip.type = 'button'; skip.textContent = 'Skip intro';
  const stop = () => { skipped = true; skipFns.splice(0).forEach(f => f()); };
  skip.addEventListener('click', stop); root.appendChild(skip);
  const key = e => { if (e.key === 'Escape') stop(); }; addEventListener('keydown', key);
  let shown = 0; ui.set(0);
  st.sheet.then(() => ui.bk.parentNode.classList.add('ready'));
  await orSkip(Promise.race([st.sheet, wait(2500)]));
  const t1 = performance.now();
  while (shown < 100 && !skipped) {              // follows the real figure, never faster than the pages can turn
    await frame();
    const t = performance.now(), real = t - t0 > MAX_MS ? 100 : st.done / st.total * 100;
    shown = Math.min(100, Math.max(shown, Math.min(shown + (real - shown) * .14 + .15, real, (t - t1) / MIN_MS * 100)));
    ui.set(shown);
  }
  await st.dom; await frame();
  const sc = document.getElementById('scaler'); if (sc) sc.style.animation = 'none';
  if (!skipped && !reduced) {
    await orSkip(wait(180));                     // the loader book is flicked up out of frame...
    if (!skipped) ui.sc.forEach(s => { const x = +s.style.getPropertyValue('--x'), y = +s.style.getPropertyValue('--y'); play(s, [{ transform: 'none' }, { transform: `translate(${x * 9}px,${y * 9 - 120}px) rotate(${x > 0 ? 70 : -70}deg) scale(.6)`, opacity: 0 }], { duration: 480, easing: 'cubic-bezier(.5,0,.9,.4)', fill: 'forwards' }); });
    if (!skipped) await orSkip(play(ui.bk, [{ transform: 'none' }, { transform: 'scale(1.08,.86)', offset: .28, easing: 'cubic-bezier(.5,0,.9,.4)' }, { transform: `translateY(${-innerHeight}px) scale(1.5) rotate(-14deg)` }], { duration: 520, fill: 'forwards' }));
  }
  if (skipped || reduced) { root.classList.remove('bi-hide'); if (!chapter(OPEN_TO)) await press('next', 1, 0); }
  else {
    await play(ui.el, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }); ui.el.remove();
    await slam();                                // ...and comes back down as the real one
    if (!skipped) { await orSkip(wait(120)); await open(); }
    if (skipped) { while (turning()) await frame(); chapter(OPEN_TO); }
  }
  removeEventListener('keydown', key); finish();
}
window.playBookIntro = run;
let seen = false; try { seen = sessionStorage.getItem('book-intro') === '1'; sessionStorage.setItem('book-intro', '1'); } catch (e) {}
if (/[?&]intro\b/.test(location.search) || (!seen && !location.hash)) run();
})();
