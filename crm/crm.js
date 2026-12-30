/* Engaz CRM festive login. No dependencies.
   1 copy  2 snow  3 hats, ornaments and halves  4 touch  5 form  6 finale */
{
const $ = id => document.getElementById(id), root = document.documentElement;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } };

/* ---------- 1 copy ---------- */
const COPY = {
  en: { title: 'Welcome back', sub: 'Log in to your Engaz CRM account.', email: 'Work email', password: 'Password', remember: 'Remember for 30 days', forgot: 'Forgot password?', login: 'Log in', busy: 'Logging in…', by: 'Created by', hny: "Happy New Year. You're in!", replay: 'Back to login', caps: 'Caps Lock is on.', eEmpty: 'Enter your work email.', eEmail: 'This email looks incomplete. Try name@company.com.', ePass: 'Enter your password.', show: 'Show password', snow: 'Falling snow', theme: 'Light theme', code: 'AR', lang: 'Switch to Arabic' },
  ar: { title: 'أهلاً بعودتك', sub: 'سجّل الدخول إلى حسابك في إنجاز CRM.', email: 'بريد العمل الإلكتروني', password: 'كلمة المرور', remember: 'تذكّرني لمدة 30 يومًا', forgot: 'نسيت كلمة المرور؟', login: 'تسجيل الدخول', busy: 'جارٍ الدخول…', by: 'صُنع بواسطة', hny: 'عام سعيد! تم تسجيل دخولك', replay: 'العودة لتسجيل الدخول', caps: 'مفتاح Caps Lock مفعّل.', eEmpty: 'أدخل بريد العمل الإلكتروني.', eEmail: 'البريد الإلكتروني غير مكتمل. مثال: name@company.com', ePass: 'أدخل كلمة المرور.', show: 'إظهار كلمة المرور', snow: 'تساقط الثلج', theme: 'المظهر الفاتح', code: 'EN', lang: 'التبديل إلى الإنجليزية' }
};
let lang = store.get('engaz-lang') === 'ar' ? 'ar' : 'en', snowing = !calm.matches && store.get('engaz-snow') !== 'off', light = root.dataset.theme === 'light';
const t = k => COPY[lang][k];
function paintCopy() {
  root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t) });
  const name = (id, k, on) => { $(id).setAttribute('aria-label', t(k)); $(id).title = t(k); if (on !== undefined) $(id).setAttribute('aria-pressed', on) };
  name('snow', 'snow', snowing); name('theme', 'theme', light); name('lang', 'lang'); name('eye', 'show'); $('lang').textContent = t('code');
}
$('lang').onclick = () => { lang = lang === 'en' ? 'ar' : 'en'; store.set('engaz-lang', lang); setErr('email'); setErr('password'); paintCopy() };
$('theme').onclick = () => { light = !light; root.dataset.theme = light ? 'light' : 'dark'; store.set('engaz-theme', light ? 'light' : 'dark'); paintCopy(); flakes.forEach(tone) };

/* ---------- 2 snow ---------- */
const back = $('back').getContext('2d'), front = $('front').getContext('2d'), COL = 2;
let W = 0, H = 0, flakes = [], bits = [], last = 0, busy = false, clock = rand(0, 99);
const mouse = { x: -999, y: -999, vx: 0 };
const done = () => document.body.classList.contains('done');

/* patches: [from, to, height in px]. Written left to right and mirrored for Arabic, except on the logo */
const PATCHES = {
  'email-box': [[.4, .62, 9], [.86, 1, 12]],
  'password-box': [[.27, .43, 8], [.64, .86, 11]],
  login: [[.03, .3, 13], [.41, .5, 6], [.68, .97, 14]],
  word: [[.01, .165, 7], [.2, .27, 5], [.345, .395, 5], [.47, .59, 6], [.675, .76, 7], [.82, .985, 7]]
};
const ledges = Object.keys(PATCHES).map(id => ({ id, el: $(id), r: { login: 28, word: 0 }[id] ?? 14, logo: id === 'word', h: [], hot: 0, box: null }));

function build(l) {
  const col = l.logo ? 1 : COL, n = Math.round(l.box.width / col) + 1; l.col = col; l.key = l.box.width + lang; l.want = new Array(n).fill(0); l.drip = new Array(n).fill(l.logo ? .8 : 1.2);
  for (let [a, b, max] of PATCHES[l.id]) {
    if (lang === 'ar' && !l.logo) [a, b] = [1 - b, 1 - a];
    const s = Math.max(2, a * (n - 1)), e = Math.min(n - 3, b * (n - 1)), len = (e - s) * col, p = rand(0, 6), q = rand(0, 6), lean = rand(.35, .65);
    if (l.logo) max *= l.box.width / 134;
    for (let i = Math.ceil(s); i <= e; i++) {
      const u = (i - s) / (e - s), x = u * len;
      const body = Math.pow(Math.sin(Math.PI * Math.pow(u, Math.log(.5) / Math.log(lean))), .5); // off-centre mound, never a perfect dome
      l.want[i] = Math.max(l.logo ? 1.6 : 2.4, max * body * (.76 + .15 * Math.sin(x / 9 + p) + .09 * Math.sin(x / 4.3 + q)));
    }
    for (let k = Math.max(1, Math.round(len / 48)); k > 0; k--) { const c = rand(s + (e - s) * .2, e - (e - s) * .2), d = l.logo ? rand(1, 2) : rand(2.4, 5), w = rand(1.6, 2.8); for (let i = Math.ceil(s); i <= e; i++) l.drip[i] += d * Math.exp(-(((i - c) / w) ** 2)) }
  }
  l.h = l.want.map(v => snowing || calm.matches ? v : 0);
}
function edge(l, i) { // follow the rounded corners, and the pointed A in the logo
  const x = i * l.col, w = l.box.width;
  if (l.logo) { const k = w / 293.5, a = Math.abs(x / k - 210); return l.box.top + (a < 17 ? 2 + a * a * .07 : 4) * k }
  const d = Math.min(x, w - x), R = l.r; return l.box.top + (d < R ? R - Math.sqrt(Math.max(0, R * R - (R - d) ** 2)) : 0);
}
function settle(l, dt) {
  const h = l.h, n = h.length, wet = performance.now() - l.hot;
  if (wet < 1500) for (let i = 1; i < n; i++) { const d = h[i] - h[i - 1], over = Math.abs(d) - 1.9; if (over > 0) { const m = Math.sign(d) * over * .22; h[i] -= m; h[i - 1] += m } } // steep edges slump
  if (snowing && !busy && wet > 3500) for (let i = 0; i < n; i++) h[i] += clamp(l.want[i] - h[i], -2.4 * dt, .55 * dt); // slowly snows back
}
function drawPile(l) {
  const c = front, n = l.h.length, soft = l.logo ? 4 : 6;
  for (let i = 0; i < n;) {
    if (l.h[i] < .8) { i++; continue }
    const s = i; while (i < n && l.h[i] >= .8) i++;
    const e = i - 1, up = [], dn = []; if (e - s < 4) continue;
    for (let j = s; j <= e; j++) { const d = Math.min(j - s, e - j) * l.col, k = d >= soft ? 1 : Math.sqrt(1 - (1 - d / soft) ** 2), x = l.box.left + j * l.col, y = edge(l, j); up.push([x, y - l.h[j] * k]); dn.push([x, y + 1 + l.drip[j] * k * Math.min(1, l.h[j] / 5)]) }
    const trace = dy => { c.beginPath(); up.forEach(([x, y], q) => q ? c.lineTo(x, y + dy) : c.moveTo(x, y + dy)); for (let q = dn.length - 1; q >= 0; q--) c.lineTo(dn[q][0], dn[q][1] + dy); c.closePath() };
    c.save(); trace(0); c.fillStyle = '#7fa6f7'; c.fill(); c.clip(); trace(l.logo ? -1.1 : -1.6); c.fillStyle = '#cbdcff'; c.fill(); trace(l.logo ? -2.2 : -3.6); c.fillStyle = '#fff'; c.fill(); c.restore();
    if (light) { trace(0); c.strokeStyle = '#8caef5'; c.lineWidth = 1; c.lineJoin = 'round'; c.stroke() }
  }
}

function size() {
  const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
  for (const c of [back, front]) { c.canvas.width = W * d; c.canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0) }
  flakes = Array.from({ length: clamp(W * H / 11500, 36, 150) | 0 }, (_, i) => spawn({ star: i % 6 === 0 }, true));
}
/* depth: small slow flakes far away, a few large soft ones close to the eye */
function tone(f) { f.a = (f.star ? .55 + f.z * .4 : f.big ? .2 : .4 + f.z * .5); f.c = light ? ['#9bbcff', '#5e92ff', '#2f6bff'][Math.min(2, f.z * 3 | 0)] : '#fff'; return f }
function spawn(f, any) {
  const z = f.z = Math.random(); f.big = !f.star && Math.random() < .06; f.x = rand(0, W); f.y = any ? rand(0, H) : -20; f.vx = 0;
  f.s = f.star ? 5 + z * 7 : f.big ? rand(7, 13) : .9 + z * 2.1; f.v = f.big ? rand(58, 80) : 18 + z * 34; f.p = rand(0, 6.3); f.w = rand(-.4, .4); return tone(f);
}
let zone = { l: 0, r: 0, t: 0, b: 0 };
function room(f) { // flakes shrink away before they reach the form, so nothing crosses the text
  if (done()) return 1;
  const land = clamp((H - 50 - f.y) / 70, 0, 1); // and melt into the drifts at the bottom
  const dx = Math.max(zone.l - f.x, f.x - zone.r), up = zone.t - f.y, dn = f.y - zone.b;
  return clamp(Math.max((dx - f.s) / 26, (up - f.s) / 26, (dn - f.s) / 8), 0, 1) * land;
}
function drawFlake(f) {
  const c = back, k = room(f), s = f.s; if (k < .05) return;
  c.globalAlpha = f.a * k;
  if (f.big) { const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, s); g.addColorStop(0, f.c); g.addColorStop(1, light ? '#5e92ff00' : '#ffffff00'); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, s, 0, 6.3); c.fill(); return }
  if (!f.star) { c.fillStyle = f.c; c.beginPath(); c.arc(f.x, f.y, s * k, 0, 6.3); c.fill(); return }
  c.save(); c.translate(f.x, f.y); c.rotate(f.p * f.w); c.scale(k, k); c.strokeStyle = f.c; c.lineWidth = .9 + f.z * .6; c.lineCap = 'round'; c.beginPath();
  for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.moveTo(0, 0); c.lineTo(0, s); c.moveTo(-s * .26, s * .9); c.lineTo(0, s * .64); c.lineTo(s * .26, s * .9) }
  c.stroke(); c.restore();
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.034, (now - last) / 1000 || .016); last = now;
  if (document.hidden) return;
  clock += dt; mouse.vx *= Math.exp(-dt * 7);
  back.clearRect(0, 0, W, H); front.clearRect(0, 0, W, H);
  const f0 = $('form').getBoundingClientRect(); zone = { l: f0.left, r: f0.right, t: f0.top - 20, b: f0.bottom + 4 };
  for (const l of ledges) { l.box = l.el.getBoundingClientRect(); if (l.key !== l.box.width + lang) build(l) }
  if (snowing) for (const f of flakes) {
    f.p += dt; const d = Math.hypot(f.x - mouse.x, f.y - mouse.y), near = d < 120 ? (1 - d / 120) ** 2 : 0;
    const want = Math.sin(clock * .3 + f.y * .003) * 14 + Math.sin(f.p) * 7 + near * ((f.x - mouse.x) / (d || 1) * 90 + mouse.vx * .3); // shared wind, and the cursor nudges flakes aside
    f.vx += (want - f.vx) * Math.min(1, dt * 3); f.x += f.vx * dt; f.y += f.v * dt;
    if (f.y > H + 20 || f.x < -40 || f.x > W + 40) spawn(f); else drawFlake(f);
  }
  back.globalAlpha = 1;
  sweep(now);
  if (!done()) for (const l of ledges) { settle(l, dt); drawPile(l) }
  bits = bits.filter(b => (b.age += dt) < b.life);
  for (const b of bits) {
    b.vx *= 1 - dt * 2.2; b.vy = b.hot ? b.vy * (1 - dt * 3) : Math.min(150, b.vy + 420 * dt); b.x += b.vx * dt; b.y += b.vy * dt;
    const k = Math.min(1, (b.life - b.age) * 3); if (b.r * k < .4) continue;
    front.fillStyle = b.c || (light ? '#a9c4ff' : '#fff'); front.beginPath(); front.arc(b.x, b.y, b.r * k, 0, 6.3); front.fill();
  }
  if (!calm.matches) { orns.forEach(o => swing(o, dt)); hats.forEach(h => hatStep(h, dt)); halves.forEach(h => lean(h, dt)) }
}
function powder(b, n) { if (calm.matches) return; for (let i = 0; i < n; i++) bits.push({ x: rand(b.left, b.right), y: rand(b.top, b.bottom), vx: rand(-130, 130), vy: rand(-190, -30), r: rand(1.2, 3.2), age: 0, life: rand(.8, 1.5) }) }

/* ---------- 3 hats, ornaments and halves ---------- */
/* The hat is two pictures: the body, and a tail that is redrawn in thin strips so it can bend and swing. */
const art = ['body', 'tail'].map(n => { const i = new Image(); i.src = `assets/hat-${n}.webp`; i.onload = () => hats.forEach(hatDraw); return i });
const hats = [...document.querySelectorAll('[data-hat]')].map(el => ({ el, c: el.getContext('2d'), logo: el.dataset.hat === 'logo', x: 0, vx: 0, up: 0, vu: 0, a: 0, va: 0, p: rand(0, 6), over: false }));
const logoHat = hats.find(h => h.logo), bigHat = hats.find(h => !h.logo), SRC = 840, TOP = 235, POM = 540;
function hatDraw(h) {
  const w = Math.round(h.el.clientWidth * Math.min(devicePixelRatio || 1, 2) * (h.logo ? 1.5 : 1)); if (!w || !art.every(i => i.complete && i.naturalWidth)) return;
  if (h.el.width !== w) h.el.width = h.el.height = w; else h.c.clearRect(0, 0, w, w);
  const k = w / SRC, c = h.c, step = h.logo ? 14 : 7; c.imageSmoothingQuality = 'high'; c.drawImage(art[0], 0, 0, w, w);
  for (let y = TOP; y < SRC; y += step) { // bends more towards the pom-pom, which then moves as one piece
    const u = Math.min(1, (y - TOP) / (POM - TOP)), dx = h.x * u * u, dy = -Math.abs(h.x) * u * u * .2;
    c.drawImage(art[1], 0, y, SRC, step + 1, dx * k, (y + dy) * k, w, (step + 1) * k);
  }
  h.el.style.transform = `translateY(${(h.up * h.el.clientWidth / 260).toFixed(2)}px) rotate(${h.a.toFixed(2)}deg)`;
}
function hop(h, power) { if (calm.matches) return; h.vu = -640 * power; h.va = 70 * power; h.vx -= 620 * power }
function hatStep(h, dt) {
  dt /= 2; for (let n = 0; n < 2; n++) {
    h.vu += (-h.up * 190 - h.vu * 10) * dt; h.up += h.vu * dt; if (h.up > 0) { h.up = 0; if (h.vu > 160) { h.vx += h.vu * .5; h.vu *= -.34 } else h.vu = 0 } // lands with a small bounce
    h.va += (-h.a * 130 - h.va * 9) * dt; h.a += h.va * dt;
    h.vx += (-h.x * 62 - h.vx * 4.2 + Math.sin(clock * 1.1 + h.p) * 260 + h.va * 3) * dt; h.x = clamp(h.x + h.vx * dt, -120, 34); // the brim stops the tail on one side
  }
  hatDraw(h);
}
if (!calm.matches) hats.forEach(h => { h.up = h.logo ? -300 : -420 }); // the hats drop on as the curtain opens

const orns = [...document.querySelectorAll('.orn')].map(el => ({ el, a: 0, v: rand(-40, 40), p: rand(0, 6) }));
function swing(o, dt) {
  const r = o.el.lastElementChild.getBoundingClientRect(), d = Math.hypot(mouse.x - r.left - r.width / 2, mouse.y - r.top - r.height / 2);
  if (d < 64) o.v += clamp(-mouse.vx, -500, 500) * dt * 1.6;
  o.v += (-o.a * 22 - o.v * 1.1 + Math.sin(clock * .8 + o.p) * 12) * dt; o.a = clamp(o.a + o.v * dt, -50, 50); o.el.style.transform = `rotate(${o.a}deg)`;
}
/* each half leans a little when it is touched, like a sign planted in snow */
const halves = [$('left'), $('right')].map((el, i) => ({ el, i, a: 0, v: 0, over: false }));
function lean(h, dt) { if (busy) return; h.v += (-h.a * 90 - h.v * 5) * dt; h.a += h.v * dt; h.el.style.rotate = h.a.toFixed(2) + 'deg' }
const face = h => { const b = h.el.getBoundingClientRect(), w = b.width; return h.i ? { left: b.left + w * .3, right: b.right, top: b.top, bottom: b.bottom } : { left: b.left, right: b.right - w * .3, top: b.top, bottom: b.bottom } };
const inside = (b, x, y) => x > b.left && x < b.right && y > b.top && y < b.bottom;

/* ---------- 4 touch ---------- */
function brush(l, x, dir, speed) { // the cursor ploughs: some snow piles up ahead of it, the rest falls as powder
  const c = (x - l.box.left) / l.col, R = 5, h = l.h; let vol = 0;
  for (let i = Math.max(0, Math.ceil(c - R)); i < Math.min(h.length, c + R); i++) { const take = h[i] * (1 - Math.abs(i - c) / (R + 3)); h[i] -= take; vol += take }
  if (vol < .6) return; l.hot = performance.now();
  if (!l.logo) for (let k = 0; k < 7; k++) { const i = Math.round(c + dir * (R + k)); if (i > 1 && i < h.length - 2) h[i] = Math.min(16, h[i] + vol * .5 / 7) }
  if (calm.matches) return;
  for (let q = clamp(vol / 9 + Math.random(), 0, 3) | 0; q > 0 && bits.length < 260; q--) bits.push({ x: x + rand(-8, 8), y: l.box.top - rand(0, 9), vx: dir * Math.min(150, speed) * rand(.2, 1) + rand(-25, 25), vy: rand(-90, -15), r: rand(.9, 2.7), age: 0, life: rand(.6, 1.2) });
}
addEventListener('pointermove', e => {
  const dx = e.clientX - mouse.x, fresh = Math.abs(dx) > 400; mouse.x = e.clientX; mouse.y = e.clientY; if (fresh) return;
  mouse.vx = clamp(mouse.vx + dx * 6, -500, 500); if (busy) return;
  for (const h of hats) { const over = inside(h.el.getBoundingClientRect(), mouse.x, mouse.y); if (over && !h.over) hop(h, h.logo ? 1 : .7); if (over) h.vx += dx * 14; h.over = over }
  for (const h of halves) { const over = inside(face(h), mouse.x, mouse.y); if (over && !h.over) h.v += Math.sign(dx || 1) * 16; h.over = over }
  if (!dx) return;
  for (const l of ledges) if (l.box && mouse.y > l.box.top - 18 && mouse.y < l.box.top + (l.id === 'login' ? 28 : 10) && mouse.x > l.box.left - 8 && mouse.x < l.box.right + 8) {
    const n = Math.max(1, Math.ceil(Math.abs(dx) / 5)); for (let s = n - 1; s >= 0; s--) brush(l, mouse.x - dx * s / n, Math.sign(dx), Math.abs(dx) * 14);
  }
}, { passive: true });
addEventListener('pointerdown', e => {
  mouse.x = e.clientX; mouse.y = e.clientY; if (busy || e.target.closest('form,header')) return;
  for (const h of halves) if (inside(face(h), mouse.x, mouse.y)) { h.v += h.i ? 45 : -45; if (h.i) powder(h.el.querySelector('.cap').getBoundingClientRect(), 26); else { hop(bigHat, 1.2); powder(bigHat.el.getBoundingClientRect(), 16) } }
});
root.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; [...hats, ...halves].forEach(h => { h.over = false }) });
$('hat-hit').onclick = () => { hop(logoHat, 1.5); powder(logoHat.el.getBoundingClientRect(), 16) };
let sweepAt = 0;
function sweep(now) {
  if (!sweepAt) return; const k = (now - sweepAt) / 600;
  for (const l of ledges) for (let q = Math.max(0, k - .06); q <= Math.min(1, k); q += .015) brush(l, l.box.left + l.box.width * q, 1, 130);
  if (k > 1.1) { sweepAt = 0; ledges.forEach(l => l.h.fill(0)) }
}
$('snow').onclick = () => { snowing = !snowing; store.set('engaz-snow', snowing ? 'on' : 'off'); if (snowing) { ledges.forEach(l => { l.hot = 0 }); flakes.forEach(f => { spawn(f); f.y = rand(-H * .6, 0) }) } else sweepAt = performance.now(); paintCopy() };

/* ---------- 5 form ---------- */
const email = $('email'), pass = $('password'), valid = v => /^\S+@\S+\.\S{2,}$/.test(v.trim());
function setErr(id, msg) { $(id + '-err').textContent = msg || ''; $(id + '-box').classList.toggle('bad', !!msg); msg ? $(id).setAttribute('aria-invalid', 'true') : $(id).removeAttribute('aria-invalid') }
const mark = () => $('email-box').classList.toggle('good', valid(email.value));
email.oninput = () => { setErr('email'); mark() }; pass.oninput = () => setErr('password');
email.onblur = () => { if (email.value.trim() && !valid(email.value)) setErr('email', t('eEmail')) };
pass.onkeydown = pass.onkeyup = e => { $('caps').hidden = !e.getModifierState?.('CapsLock') }; pass.onblur = () => { $('caps').hidden = true };
$('eye').onclick = () => { const open = pass.type === 'password'; pass.type = open ? 'text' : 'password'; $('eye').setAttribute('aria-pressed', open) };
$('forgot').onclick = e => e.preventDefault();
$('form').onsubmit = async e => {
  e.preventDefault(); if (busy) return;
  const v = email.value.trim(), okE = valid(v), okP = !!pass.value;
  setErr('email', okE ? '' : t(v ? 'eEmail' : 'eEmpty')); setErr('password', okP ? '' : t('ePass'));
  if (!okE || !okP) { const f = $('form'); f.classList.remove('no'); void f.offsetWidth; f.classList.add('no'); (okE ? pass : email).focus(); return }
  busy = true; $('login').firstElementChild.textContent = t('busy'); document.activeElement.blur(); sweepAt = performance.now();
  /* PRODUCTION: await the real login request here. On an auth error, call reset() and show the message instead of finale(). */
  await new Promise(r => setTimeout(r, calm.matches ? 200 : 700));
  finale();
};
function reset() { busy = false; $('login').firstElementChild.textContent = t('login') }

/* ---------- 6 finale: the rocket leaves through the curtain and the two halves meet as the CRM mark ---------- */
let runs = [];
async function finale() {
  const box = $('finale'), from = $('word').querySelector('.rocket').getBoundingClientRect(), page = document.body.getBoundingClientRect(), seal = $('seal');
  scrollTo({ top: 0, behavior: 'instant' });
  const M = clamp(W * .27, 220, 380), cx = page.width / 2, cy = Math.min(H * .36, 360), ms = calm.matches ? 1 : 1500;
  document.body.classList.add('done', 'open'); box.hidden = false; box.classList.remove('in');
  if (!calm.matches) launch(from);
  const glide = (el, delay) => { // up out of the snow first, then across to the middle
    el.style.rotate = ''; const w = el.offsetWidth, h = el.offsetHeight, k = M / w, x = cx - el.offsetLeft - w / 2, y = cy + h * k / 2 - el.offsetTop - h, side = el.id === 'left' ? -7 : 7;
    const a = el.animate([{ transform: `rotate(${side}deg)`, easing: 'cubic-bezier(.5,0,.3,1)' }, { offset: .42, transform: `translate(${x * .08}px,${y * .72}px) rotate(${side * -.6}deg) scale(${1 + (k - 1) * .5})`, easing: 'cubic-bezier(.6,0,.15,1)' }, { transform: `translate(${x}px,${y}px) rotate(0) scale(${k})` }], { duration: ms, delay, fill: 'both' }); runs.push(a); return a.finished;
  };
  if (!calm.matches) hop(bigHat, .9);
  try { await Promise.all([glide($('left'), 0), glide($('right'), calm.matches ? 0 : 80)]) } catch { return } // cancelled by "Back to login"
  seal.style.width = M + 'px'; seal.style.left = cx - M / 2 + 'px'; seal.style.top = cy - M * 314 / 348 / 2 + 'px';
  runs.push(seal.animate([{ opacity: 0, transform: 'scale(.9)', filter: 'brightness(2.2)' }, { opacity: 1, transform: 'none', filter: 'brightness(1)' }], { duration: calm.matches ? 1 : 700, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' }));
  if (!calm.matches) { hop(bigHat, 1); for (let i = 0; i < 70; i++) { const a = rand(0, 6.3), v = rand(120, 460); bits.push({ hot: 1, x: cx, y: cy - scrollY, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(1.2, 3.4), age: 0, life: rand(.7, 1.6) }) } }
  box.classList.add('in'); box.focus({ preventScroll: true });
  /* PRODUCTION: go to the CRM from here, about two seconds later, so people can read the message. */
}
function launch(r) { // the A of ENGAZ is a rocket
  const ship = $('ship'), a = $('word').querySelector('.rocket'), w = r.width, x = r.left, y0 = r.top, t0 = performance.now(), T = 1150; a.style.visibility = 'hidden'; ship.hidden = false; ship.style.width = w + 'px'; ship.style.height = w * 82 / 52 + 'px';
  (function step(now) {
    const k = clamp((now - t0) / T, 0, 1), y = y0 + 6 * Math.sin(Math.min(1, k * 5) * Math.PI) - k ** 2.4 * (y0 + 160), mid = (innerWidth / 2 - x - w / 2) * k ** 1.5;
    ship.style.transform = `translate(${x + mid}px,${y}px) scale(${1 + k * .9})`;
    for (let i = 0; i < 3; i++) bits.push({ x: x + mid + w / 2 + rand(-4, 4), y: y + w * 1.7 + rand(0, 8), vx: rand(-30, 30), vy: rand(20, 110), r: rand(1.4, 4), age: 0, life: rand(.4, .9), c: ['#fd7701', '#ffb057', '#ffffff'][Math.random() * 3 | 0] });
    if (k < 1 && !ship.hidden) requestAnimationFrame(step); else ship.hidden = true;
  })(t0);
}
$('replay').onclick = () => { runs.forEach(a => a.cancel()); runs = []; document.body.classList.remove('done', 'open'); $('finale').hidden = true; $('ship').hidden = true; $('word').querySelector('.rocket').style.visibility = ''; pass.value = ''; ledges.forEach(l => { l.key = '' }); reset(); email.focus() };

addEventListener('resize', () => { size(); hats.forEach(hatDraw) });
paintCopy(); size(); mark(); requestAnimationFrame(frame);
/* keeps the typed email if this prototype page is updated while open; never the password */
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ email: email.value }));
hot?.ready?.(d => { if (d?.email) { email.value = d.email; mark() } });
}
