/* Engaz HR winter login. No dependencies.
   1 copy  2 snow  3 touch  4 form  5 finale */
{
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } };

/* ---------- 1 copy ---------- */
const COPY = {
  en: { title: 'Log in to your account', sub: 'Welcome back! Please enter your details.', email: 'Email or Phone', password: 'Password', remember: 'Remember for 30 days', forgot: 'Forgot password', login: 'Login', busy: 'Logging in…', by: 'Created by', hny: "Happy New Year. You're in!", replay: 'Back to login', ph: 'name@company.com or +201234567890', eEmail: 'Enter a valid email or phone number.', ePass: 'Enter your password.', show: 'Show password', snow: 'Falling snow', lang: 'Switch to Arabic' },
  ar: { title: 'سجّل الدخول إلى حسابك', sub: 'أهلاً بعودتك! يُرجى إدخال بياناتك.', email: 'البريد الإلكتروني أو الهاتف', password: 'كلمة المرور', remember: 'تذكّرني لمدة 30 يومًا', forgot: 'نسيت كلمة المرور', login: 'تسجيل الدخول', busy: 'جارٍ الدخول…', by: 'صُنع بواسطة', hny: 'عام سعيد! تم تسجيل دخولك', replay: 'العودة لتسجيل الدخول', ph: 'name@company.com أو ‎+201234567890', eEmail: 'أدخل بريدًا إلكترونيًا أو رقم هاتف صحيحًا.', ePass: 'أدخل كلمة المرور.', show: 'إظهار كلمة المرور', snow: 'تساقط الثلج', lang: 'التبديل إلى الإنجليزية' }
};
let lang = 'en', snowing = !calm.matches && store.get('engaz-snow') !== 'off';
const t = k => COPY[lang][k];
function paintCopy() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
  $('email').placeholder = t('ph'); $('eye').setAttribute('aria-label', t('show'));
  $('toggle').setAttribute('aria-label', t('snow')); $('toggle').title = t('snow'); $('toggle').setAttribute('aria-pressed', snowing);
  $('lang-code').textContent = lang.toUpperCase(); $('lang').setAttribute('aria-label', t('lang'));
}
$('lang').onclick = () => { lang = lang === 'en' ? 'ar' : 'en'; setErr('email'); setErr('password'); paintCopy() };

/* ---------- 2 snow: brand flakes in the air, small natural patches on the fields ---------- */
const back = $('back').getContext('2d'), front = $('front').getContext('2d'), COL = 2;
const LINE = '#7cc8b3', SHADE = '#e3f5ef';
let W = 0, H = 0, flakes = [], bits = [], last = 0, busy = false, clock = rand(0, 99);
const mouse = { x: -999, y: -999, vx: 0 };
const done = () => document.body.classList.contains('done');

/* patches: [from, to, height in px]; written for left to right and mirrored for Arabic, so labels stay clear */
const PATCHES = {
  email: [[.36, .57, 8], [.83, 1, 11]],
  password: [[.24, .37, 6], [.62, .86, 10]],
  login: [[0, .27, 12], [.4, .5, 6], [.71, 1, 13]]
};
const ledges = Object.keys(PATCHES).map(id => ({ id, el: $(id), h: [], hot: 0, box: null }));

function build(l) {
  const n = Math.round(l.box.width / COL) + 1; l.key = l.box.width + lang; l.want = new Array(n).fill(0); l.drip = new Array(n).fill(1.2);
  for (let [a, b, max] of PATCHES[l.id]) {
    if (lang === 'ar') [a, b] = [1 - b, 1 - a];
    const s = Math.max(2, a * (n - 1)), e = Math.min(n - 3, b * (n - 1)), len = (e - s) * COL, p = rand(0, 6), q = rand(0, 6), lean = rand(.35, .65);
    for (let i = Math.ceil(s); i <= e; i++) {
      const u = (i - s) / (e - s), x = u * len;
      const body = Math.pow(Math.sin(Math.PI * Math.pow(u, Math.log(.5) / Math.log(lean))), .5); // off-centre mound, never a perfect dome
      const lumps = .74 + .16 * Math.sin(x / 9 + p) + .1 * Math.sin(x / 4.3 + q);
      l.want[i] = Math.max(2.4, max * body * lumps);
    }
    for (let k = Math.max(1, Math.round(len / 48)); k > 0; k--) { const c = rand(s + 7, e - 7), d = rand(2.4, 5), w = rand(1.6, 2.6); for (let i = Math.ceil(s); i <= e; i++) l.drip[i] += d * Math.exp(-(((i - c) / w) ** 2)) }
  }
  l.h = l.want.map(v => snowing || calm.matches ? v : 0);
}
const edge = (l, i) => { const d = Math.min(i, l.h.length - 1 - i) * COL, R = 8; return l.box.top + (d < R ? R - Math.sqrt(R * R - (R - d) ** 2) : 0) }; // hug the rounded corner
function settle(l, dt) {
  const h = l.h, n = h.length, wet = performance.now() - l.hot;
  if (wet < 1500) for (let i = 1; i < n; i++) { const d = h[i] - h[i - 1], over = Math.abs(d) - 1.9; if (over > 0) { const m = Math.sign(d) * over * .22; h[i] -= m; h[i - 1] += m } } // steep edges slump
  if (snowing && !busy && wet > 3500) for (let i = 0; i < n; i++) h[i] += clamp(l.want[i] - h[i], -2.4 * dt, .55 * dt); // slowly snows back to its natural shape
}
function drawPile(l) {
  const c = front, n = l.h.length;
  for (let i = 0; i < n;) {
    if (l.h[i] < .8) { i++; continue }
    const s = i; while (i < n && l.h[i] >= .8) i++;
    const e = i - 1, up = [], dn = []; if (e - s < 4) continue;
    for (let j = s; j <= e; j++) { const d = Math.min(j - s, e - j) * COL, k = d >= 6 ? 1 : Math.sqrt(1 - (1 - d / 6) ** 2), x = l.box.left + j * COL, y = edge(l, j); up.push([x, y - l.h[j] * k]); dn.push([x, y + 1 + l.drip[j] * k * Math.min(1, l.h[j] / 5)]) }
    const trace = dy => { c.beginPath(); up.forEach(([x, y], q) => q ? c.lineTo(x, y + dy) : c.moveTo(x, y + dy)); for (let q = dn.length - 1; q >= 0; q--) c.lineTo(dn[q][0], dn[q][1] + dy); c.closePath() };
    c.save(); trace(0); c.fillStyle = SHADE; c.fill(); c.clip(); trace(-3.2); c.fillStyle = '#fff'; c.fill(); c.restore();
    trace(0); c.strokeStyle = LINE; c.lineWidth = 1.3; c.lineJoin = 'round'; c.stroke();
  }
}

function size() {
  const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
  for (const c of [back, front]) { c.canvas.width = W * d; c.canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0) }
  flakes = Array.from({ length: clamp(W * H / 19000, 20, 80) | 0 }, (_, i) => spawn({ star: i % 5 < 3 }, true));
}
function spawn(f, any) {
  const z = f.z = Math.random(); f.x = rand(0, W); f.y = any ? rand(0, H) : -16; f.vx = 0; f.s = f.star ? 5.5 + z * 6.5 : 1.6 + z * 2; f.v = 20 + z * 26; f.p = rand(0, 6.3); f.w = rand(-.4, .4);
  f.c = f.star ? ['#a9e3d0', '#5cc9ab', '#029873'][Math.min(2, z * 3 | 0)] : ['#bfeedd', '#21CFA9'][z * 2 | 0]; return f; // far flakes are paler, near ones full brand green
}
let zone = { l: 0, r: 0, t: 0, b: 0 };
function room(f) { // flakes shrink away before they reach the form, so nothing crosses the text
  if (done()) return 1;
  const dx = Math.max(zone.l - f.x, f.x - zone.r), up = zone.t - f.y, dn = f.y - zone.b;
  return clamp(Math.max((dx - f.s) / 26, (up - f.s) / 26, (dn - f.s) / 8), 0, 1);
}
function drawFlake(f) {
  const c = back, k = room(f), s = f.s; if (k < .05) return;
  if (!f.star) { c.fillStyle = f.c; c.beginPath(); c.arc(f.x, f.y, s * k, 0, 6.3); c.fill(); return }
  c.save(); c.translate(f.x, f.y); c.rotate(f.p * f.w); c.scale(k, k); c.strokeStyle = f.c; c.lineWidth = .9 + f.z * .7; c.lineCap = 'round'; c.beginPath();
  for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.moveTo(0, 0); c.lineTo(0, s); c.moveTo(-s * .26, s * .9); c.lineTo(0, s * .64); c.lineTo(s * .26, s * .9) }
  c.stroke(); c.restore();
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.034, (now - last) / 1000 || .016); last = now;
  if (document.hidden) return;
  clock += dt; mouse.vx *= Math.exp(-dt * 7);
  back.clearRect(0, 0, W, H); front.clearRect(0, 0, W, H);
  const f0 = $('form').getBoundingClientRect(), r0 = $('forgot').getBoundingClientRect(); zone = { l: f0.left, r: f0.right, t: f0.top - 14, b: r0.bottom + 4 };
  for (const l of ledges) { l.box = l.el.getBoundingClientRect(); if (l.key !== l.box.width + lang) build(l) }
  if (snowing) for (const f of flakes) {
    f.p += dt; const d = Math.hypot(f.x - mouse.x, f.y - mouse.y), near = d < 110 ? (1 - d / 110) ** 2 : 0;
    const want = Math.sin(clock * .3 + f.y * .003) * 12 + Math.sin(f.p) * 7 + near * ((f.x - mouse.x) / (d || 1) * 90 + mouse.vx * .3); // gentle shared wind, and the cursor nudges flakes aside
    f.vx += (want - f.vx) * Math.min(1, dt * 3); f.x += f.vx * dt; f.y += f.v * dt;
    if (f.y > H + 16 || f.x < -40 || f.x > W + 40) spawn(f); else drawFlake(f);
  }
  sweep(now);
  if (!done()) for (const l of ledges) { settle(l, dt); drawPile(l) }
  bits = bits.filter(b => (b.age += dt) < b.life);
  front.lineWidth = 1; front.strokeStyle = LINE; front.fillStyle = '#fff';
  for (const b of bits) {
    b.vx *= 1 - dt * 2.2; b.vy = Math.min(150, b.vy + 420 * dt); b.x += b.vx * dt; b.y += b.vy * dt;
    const k = Math.min(1, (b.life - b.age) * 3); if (b.r * k < .5) continue;
    front.beginPath(); front.arc(b.x, b.y, b.r * k, 0, 6.3); front.fill(); front.stroke();
  }
  if (!calm.matches) { orns.forEach(o => swing(o, dt)); hats.forEach(h => hatStep(h, dt)) }
}

/* ---------- 3 touch: brushing the snow, the hats and the ornaments ---------- */
function brush(l, x, dir, speed) { // the cursor ploughs: some snow piles up ahead of it, the rest falls as powder
  const c = (x - l.box.left) / COL, R = 5, h = l.h; let vol = 0;
  for (let i = Math.max(0, Math.ceil(c - R)); i < Math.min(h.length, c + R); i++) { const take = h[i] * (1 - Math.abs(i - c) / (R + 3)); h[i] -= take; vol += take }
  if (vol < .6) return; l.hot = performance.now();
  for (let k = 0; k < 7; k++) { const i = Math.round(c + dir * (R + k)); if (i > 1 && i < h.length - 2) h[i] = Math.min(15, h[i] + vol * .5 / 7) }
  if (calm.matches) return;
  for (let q = clamp(vol / 9 + Math.random(), 0, 3) | 0; q > 0 && bits.length < 240; q--) bits.push({ x: x + rand(-8, 8), y: l.box.top - rand(0, 9), vx: dir * Math.min(150, speed) * rand(.2, 1) + rand(-25, 25), vy: rand(-90, -15), r: rand(.9, 2.7), age: 0, life: rand(.6, 1.2) });
}
addEventListener('pointermove', e => {
  const dx = e.clientX - mouse.x, fresh = Math.abs(dx) > 400; mouse.x = e.clientX; mouse.y = e.clientY; if (fresh) return;
  mouse.vx = clamp(mouse.vx + dx * 6, -500, 500);
  for (const h of hats) { const b = h.el.getBoundingClientRect(), over = mouse.x > b.left && mouse.x < b.right && mouse.y > b.top && mouse.y < b.bottom; if (over && !h.over) hop(h, h.s === SHAPES.logo ? 1.6 : .8); if (over) h.tvx += dx * 26; h.over = over }
  if (done() || !dx) return;
  for (const l of ledges) if (l.box && mouse.y > l.box.top - 18 && mouse.y < l.box.top + (l.id === 'login' ? 26 : 9) && mouse.x > l.box.left - 8 && mouse.x < l.box.right + 8) {
    const n = Math.max(1, Math.ceil(Math.abs(dx) / 5)); for (let s = n - 1; s >= 0; s--) brush(l, mouse.x - dx * s / n, Math.sign(dx), Math.abs(dx) * 14);
  }
}, { passive: true });
addEventListener('pointerdown', e => { mouse.x = e.clientX; mouse.y = e.clientY });
document.documentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; hats.forEach(h => { h.over = false }) });
let sweepAt = 0;
function sweep(now) {
  if (!sweepAt) return; const k = (now - sweepAt) / 600;
  for (const l of ledges) for (let q = Math.max(0, k - .06); q <= Math.min(1, k); q += .015) brush(l, l.box.left + l.box.width * q, 1, 130);
  if (k > 1.1) { sweepAt = 0; ledges.forEach(l => l.h.fill(0)) }
}

/* each bauble is a small damped pendulum */
const orns = [...document.querySelectorAll('.orn')].map(el => ({ el, a: 0, v: 0, p: rand(0, 6) }));
function swing(o, dt) {
  const r = o.el.lastElementChild.getBoundingClientRect(), d = Math.hypot(mouse.x - r.left - r.width / 2, mouse.y - r.top - r.height / 2);
  if (d < 60) o.v += clamp(-mouse.vx, -500, 500) * dt * 1.6;
  o.v += (-o.a * 22 - o.v * 1.1 + Math.sin(clock * .8 + o.p) * 12) * dt; o.a = clamp(o.a + o.v * dt, -50, 50); o.el.style.transform = `rotate(${o.a}deg)`;
}

/* hats: vector drawings whose tail is re-drawn every frame. x and y shift the tail tip; k says how strongly a point follows it */
const SHAPES = {
  front: { pivot: [410, 400], pom: [107, 538, 54],
    body: p => `M622 345C600 262 575 215 548 190C500 150 440 108 390 108C340 108 300 135 ${p(235, 158, .06)}C${p(180, 178, .15)} ${p(150, 195, .25)} ${p(135, 245, .4)}C${p(120, 295, .6)} ${p(115, 370, .85)} ${p(101, 495, 1)}L${p(134, 495, 1)}C${p(148, 460, .85)} ${p(160, 440, .6)} 178 405L300 380Z`,
    fold: p => `M190 232C200 250 235 235 270 205C300 182 322 172 333 182C338 200 300 215 270 245C240 275 235 305 285 320L190 400C${p(158, 445, .6)} ${p(148, 465, .85)} ${p(134, 495, 1)}L${p(118, 492, 1)}C${p(150, 420, .7)} 175 340 180 290Z`,
    crease: 'M325 180C285 190 250 235 215 275C198 295 192 320 190 350M189 232C190 255 195 275 206 288',
    band: 'M172 375C172 355 182 348 195 342C270 300 410 285 500 302C550 310 590 325 622 338C645 348 648 365 644 395C640 420 650 440 647 460C643 475 630 482 620 476C520 415 300 410 205 482C195 492 180 485 172 470C164 440 175 420 170 395Z' },
  side: { pivot: [290, 330], pom: [462, 532, 48],
    body: p => `M125 225C190 150 260 118 355 100C420 98 450 130 ${p(505, 165, .06)}C${p(540, 190, .15)} ${p(560, 215, .3)} ${p(556, 290, .45)}C${p(554, 350, .6)} ${p(525, 420, .85)} ${p(482, 495, 1)}L${p(446, 495, 1)}C${p(462, 460, .8)} 478 420 470 380L300 330Z`,
    fold: () => 'M430 210C470 235 484 300 484 400L425 345C450 310 448 260 430 222Z',
    crease: 'M430 208C468 240 480 310 486 396',
    band: 'M140 209C250 235 400 310 490 405C503 420 500 440 488 455C475 470 480 490 465 508C452 524 435 522 422 512C340 430 230 360 98 328C75 322 65 300 78 275C90 250 92 240 102 222C112 208 125 206 140 209Z' },
  logo: { pivot: [400, 330], pom: [162, 512, 57],
    body: p => `M540 235C490 160 420 122 345 122C300 122 280 140 250 160C${p(190, 197, .1)} ${p(150, 215, .2)} ${p(138, 250, .3)}C${p(125, 300, .5)} ${p(135, 380, .85)} ${p(142, 470, 1)}L${p(186, 470, 1)}C${p(189, 440, .85)} ${p(192, 425, .6)} 215 395L330 300Z`,
    light: p => `M${p(134, 330, .6)}C${p(130, 280, .45)} ${p(128, 250, .3)} ${p(148, 232, .25)}C180 205 240 178 285 150C330 128 400 145 490 178C430 135 390 122 345 122C300 122 280 140 250 160C${p(190, 197, .1)} ${p(150, 215, .2)} ${p(138, 250, .3)}C${p(130, 280, .45)} ${p(131, 310, .55)} ${p(134, 330, .6)}Z`,
    fold: p => `M240 225C200 250 190 310 190 350L215 400C${p(192, 425, .6)} ${p(189, 440, .85)} ${p(186, 470, 1)}L${p(168, 470, 1)}C${p(185, 390, .7)} 186 330 195 290C205 260 220 245 240 225Z`,
    band: 'M188 355C188 335 200 322 215 305C300 215 420 185 535 217C585 228 598 260 594 320C592 328 585 330 578 326C470 275 330 290 235 420C228 430 218 428 212 420C195 400 186 380 188 355Z',
    shade: 'M188 355C195 385 215 385 235 365C310 275 440 262 550 288C580 290 578 262 565 228C590 240 598 270 594 320C592 328 585 330 578 326C470 275 330 290 235 420C228 430 218 428 212 420C195 400 186 380 188 355Z' }
};
const hats = [...document.querySelectorAll('[data-hat]')].map(el => {
  const s = SHAPES[el.dataset.hat], q = (tag, cls, d) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); n.setAttribute('class', cls); if (d) n.setAttribute('d', d); el.append(n); return n };
  const h = { el, s, x: 0, y: 0, tvx: 0, tvy: 0, up: 0, vu: 0, a: 0, va: 0, p: rand(0, 6), over: false };
  h.body = q('path', 'h-red'); if (s.light) h.light = q('path', 'h-light'); h.fold = q('path', 'h-fold'); h.rim = q('path', 'h-rim'); if (s.crease) q('path', 'h-rim', s.crease);
  q('path', 'h-fur', s.band); if (s.shade) { q('path', 'h-shade', s.shade); q('path', 'h-edge', s.band) }
  h.pom = q('circle', 'h-fur'); h.pom.setAttribute('r', s.pom[2]); if (s.shade) { h.pomShade = q('path', 'h-shade') }
  hatDraw(h); return h;
});
function hatDraw(h) {
  const { s } = h, p = (x, y, k) => `${(x + h.x * k).toFixed(1)} ${(y + h.y * k - Math.abs(h.x) * k * .12).toFixed(1)}`, [cx, cy, r] = s.pom, [X, Y] = p(cx, cy, 1).split(' ').map(Number);
  h.body.setAttribute('d', s.body(p)); h.rim.setAttribute('d', s.body(p)); h.fold.setAttribute('d', s.fold(p)); if (h.light) h.light.setAttribute('d', s.light(p));
  h.pom.setAttribute('cx', X); h.pom.setAttribute('cy', Y);
  if (h.pomShade) h.pomShade.setAttribute('d', `M${X + r * .66} ${Y - r * .75}A${r} ${r} 0 1 1 ${X - r * .9} ${Y + r * .43}A${r * .98} ${r * .98} 0 0 0 ${X + r * .66} ${Y - r * .75}Z`);
  h.el.style.transform = `translate(0,${h.up.toFixed(2)}px) rotate(${h.a.toFixed(2)}deg)`;
}
function hop(h, power) { if (calm.matches) return; const dir = h.s === SHAPES.side ? 1 : -1; h.vu = -900 * power; h.va = -dir * 95 * power; h.tvx += dir * 420 * power; h.tvy -= 300 * power }
function hatStep(h, dt) {
  dt /= 2; for (let n = 0; n < 2; n++) {
    const au = -h.up * 190 - h.vu * 10; h.vu += au * dt; h.up += h.vu * dt; if (h.up > 0) { h.up = 0; if (h.vu > 160) { h.tvy += h.vu * .8; h.vu *= -.34 } else h.vu = 0 } // lands back on the head with a small bounce
    h.va += (-h.a * 150 - h.va * 11) * dt; h.a += h.va * dt;
    h.tvx += (-h.x * 95 - h.tvx * 5.5 + Math.sin(clock * 1.1 + h.p) * 420) * dt; h.tvy += (-h.y * 150 - h.tvy * 8 - au * .12) * dt; // the soft tail lags behind
    h.x = clamp(h.x + h.tvx * dt, -75, 75); h.y = clamp(h.y + h.tvy * dt, -70, 40);
  }
  hatDraw(h);
}
const logoHat = hats.find(h => h.s === SHAPES.logo);
$('hat-hit').onclick = () => hop(logoHat, 2.2);
if (!calm.matches) { logoHat.up = -260; logoHat.el.classList.add('drop') } // it drops onto the logo when the page opens

$('toggle').onclick = () => { snowing = !snowing; store.set('engaz-snow', snowing ? 'on' : 'off'); if (snowing) { ledges.forEach(l => { l.hot = 0 }); flakes.forEach(f => { spawn(f); f.y = rand(-H * .6, 0) }) } else sweepAt = performance.now(); paintCopy() };

/* ---------- 4 form ---------- */
const email = $('email'), pass = $('password');
function setErr(id, msg) {
  const p = $(id + '-err'); p.classList.toggle('bad', !!msg);
  if (id === 'password') { p.hidden = !msg; p.textContent = msg || '' }
  msg ? $(id).setAttribute('aria-invalid', 'true') : $(id).removeAttribute('aria-invalid');
}
const ready = () => $('login').classList.toggle('idle', !(email.value.trim() && pass.value)); // Figma: faded until both fields are filled
email.oninput = () => { setErr('email'); ready() }; pass.oninput = () => { setErr('password'); ready() };
$('eye').onclick = () => { const open = pass.type === 'password'; pass.type = open ? 'text' : 'password'; $('eye').setAttribute('aria-pressed', open) };
$('forgot').onclick = e => e.preventDefault();
$('form').onsubmit = async e => {
  e.preventDefault(); if (busy) return;
  const v = email.value.trim(), okE = /^\S+@\S+\.\S+$/.test(v) || /^\+?[\d\s-]{8,16}$/.test(v), okP = !!pass.value;
  setErr('email', okE ? '' : t('eEmail')); setErr('password', okP ? '' : t('ePass'));
  if (!okE || !okP) { const f = $('form'); f.classList.remove('no'); void f.offsetWidth; f.classList.add('no'); (okE ? pass : email).focus(); return }
  busy = true; $('login').firstElementChild.textContent = t('busy'); document.activeElement.blur(); sweepAt = performance.now();
  /* PRODUCTION: await the real login request here. On an auth error, call reset() and show the message instead of finale(). */
  await new Promise(r => setTimeout(r, calm.matches ? 200 : 700));
  finale();
};
function reset() { busy = false; $('login').firstElementChild.textContent = t('login'); ready() }

/* ---------- 5 finale: the A in ENGAZ flies off and draws 2027 with the brand ribbon ---------- */
const strokes = [...document.querySelectorAll('.yr')].map(el => ({ el, len: el.getTotalLength() })), ship = $('ship'); // "202", then "7"
function finale() {
  const a = $('rocket').getBoundingClientRect(), box = $('finale');
  document.body.classList.add('done'); box.hidden = false; box.classList.remove('in');
  const ink = (s, k) => { s.el.style.strokeDasharray = s.len + ' ' + s.len; s.el.style.strokeDashoffset = s.len * (1 - k); s.el.style.visibility = k ? '' : 'hidden' };
  strokes.forEach(s => ink(s, calm.matches ? 1 : 0));
  const end = () => { ship.hidden = true; box.classList.add('in'); box.focus({ preventScroll: true }) };
  if (calm.matches) return end();
  $('rocket').style.visibility = 'hidden'; ship.hidden = false;
  const at = (s, d) => { const p = s.el.getPointAtLength(d).matrixTransform(s.el.getScreenCTM()); return [p.x, p.y] };
  const curve = (k, a, b, c, d) => { const q = 1 - k; return [0, 1].map(i => q ** 3 * a[i] + 3 * q * q * k * b[i] + 3 * q * k * k * c[i] + k ** 3 * d[i]) };
  const ease = k => .75 * k + .25 * (3 * k * k - 2 * k ** 3), [A, B] = strokes;
  const from = [a.left + a.width / 2, a.top + a.height / 2], start = at(A, 0), t0 = performance.now();
  const gap = at(B, 0)[0] - at(A, A.len)[0], legs = [
    [750, k => curve(k ** 1.6, from, [from[0], from[1] - 210], [start[0], start[1] + 130], start)],
    [1700, k => { ink(A, ease(k)); return at(A, A.len * ease(k)) }],
    [280, k => curve(k, at(A, A.len), [at(A, A.len)[0] + gap, at(A, A.len)[1]], [at(B, 0)[0] - gap, at(B, 0)[1]], at(B, 0))], // hop, no ribbon
    [620, k => { ink(B, ease(k)); return at(B, B.len * ease(k)) }]];
  let ox = from[0], oy = from[1], ang = 0, leg = 0, begun = t0;
  (function step(now) {
    while (leg < legs.length && now - begun > legs[leg][0]) { legs[leg][1](1); begun += legs[leg][0]; leg++ }
    if (leg === legs.length) return end();
    const [x, y] = legs[leg][1](Math.max(0, now - begun) / legs[leg][0]);
    if (Math.hypot(x - ox, y - oy) > .6) { ang = Math.atan2(y - oy, x - ox) * 57.3 + 90; ox = x; oy = y }
    ship.style.transform = `translate(${x - 12}px,${y - 21}px) rotate(${ang}deg) scale(${(1 + Math.min(1, (now - t0) / 750) * .7) * a.width / 24})`;
    requestAnimationFrame(step);
  })(t0);
}
$('replay').onclick = () => { document.body.classList.remove('done'); $('finale').hidden = true; $('rocket').style.visibility = ''; pass.value = ''; ledges.forEach(l => { l.key = '' }); reset(); email.focus() };

addEventListener('resize', size);
paintCopy(); size(); ready(); requestAnimationFrame(frame);
/* keeps the typed email if this prototype page is updated while open; never the password */
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ email: email.value }));
hot?.ready?.(d => { if (d?.email) { email.value = d.email; ready() } });
}
