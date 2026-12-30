/* Engaz CRM festive login. No dependencies.
   1 copy  2 snow  3 hats and ornaments  4 touch  5 form and ending. hat.js must load first. */
{
const $ = id => document.getElementById(id), root = document.documentElement;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } };

/* ---------- 1 copy ---------- */
const COPY = {
  en: { title: 'Log in to your account', sub: 'Welcome back! Please enter your details.', email: 'Work email', password: 'Password', remember: 'Remember for 30 days', forgot: 'Forgot password?', login: 'Log in', busy: 'Logging in…', by: 'Created by', hny: "Happy New Year. You're in!", replay: 'Back to login', head: 'The easiest CRM for real estate.', lead: 'Manage leads, properties and sales activity in one CRM.', go: 'Go to dashboard', done: 'Taking you to your dashboard.', caps: 'Caps Lock is on.', eEmpty: 'Enter your work email.', eEmail: 'This email looks incomplete. Try name@company.com.', ePass: 'Enter your password.', show: 'Show password', snow: 'Falling snow', code: 'AR', lang: 'Switch to Arabic' },
  ar: { title: 'سجّل الدخول إلى حسابك', sub: 'أهلاً بعودتك! يُرجى إدخال بياناتك.', email: 'بريد العمل الإلكتروني', password: 'كلمة المرور', remember: 'تذكّرني لمدة 30 يومًا', forgot: 'نسيت كلمة المرور؟', login: 'تسجيل الدخول', busy: 'جارٍ الدخول…', by: 'صُنع بواسطة', hny: 'عام سعيد! تم تسجيل دخولك', replay: 'العودة لتسجيل الدخول', head: 'أسهل CRM للشركات العقارية.', lead: 'أدِر العملاء المحتملين والوحدات ونشاط المبيعات في نظام واحد.', go: 'الذهاب إلى لوحة التحكم', done: 'جارٍ نقلك إلى لوحة التحكم.', caps: 'مفتاح Caps Lock مفعّل.', eEmpty: 'أدخل بريد العمل الإلكتروني.', eEmail: 'البريد الإلكتروني غير مكتمل. مثال: name@company.com', ePass: 'أدخل كلمة المرور.', show: 'إظهار كلمة المرور', snow: 'تساقط الثلج', code: 'EN', lang: 'التبديل إلى الإنجليزية' }
};
let lang = store.get('engaz-lang') === 'ar' ? 'ar' : 'en', snowing = !calm.matches && store.get('engaz-snow') !== 'off';
const t = k => COPY[lang][k];
function paintCopy() {
  root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t) });
  const name = (id, k, on) => { $(id).setAttribute('aria-label', t(k)); $(id).title = t(k); if (on !== undefined) $(id).setAttribute('aria-pressed', on) };
  name('snow', 'snow', snowing); name('lang', 'lang'); name('eye', 'show'); $('lang').textContent = t('code');
}
$('lang').onclick = () => { lang = lang === 'en' ? 'ar' : 'en'; store.set('engaz-lang', lang); setErr('email'); setErr('password'); paintCopy() };

/* ---------- 2 snow ---------- */
const air = $('air').getContext('2d'), back = $('back').getContext('2d'), front = $('front').getContext('2d'), COL = 2;
let W = 0, H = 0, flakes = [], bits = [], last = 0, busy = false, clock = rand(0, 99);
const mouse = { x: -999, y: -999, vx: 0 };

/* patches: [from, to, height in px]. Written left to right and mirrored for Arabic */
const PATCHES = {
  login: [[.02, .28, 13], [.4, .5, 6], [.7, .98, 14]],
  'email-box': [[.42, .63, 9], [.87, 1, 11]],
  'password-box': [[.2, .36, 8], [.62, .84, 10]]
};
const ledges = Object.keys(PATCHES).map(id => ({ id, el: $(id), r: 12, h: [], hot: 0, box: null }));

function build(l) {
  const col = COL, n = Math.round(l.box.width / col) + 1; l.col = col; l.key = l.box.width + lang; l.want = new Array(n).fill(0); l.drip = new Array(n).fill(1.2);
  for (let [a, b, max] of PATCHES[l.id]) {
    if (lang === 'ar') [a, b] = [1 - b, 1 - a];
    const s = Math.max(2, a * (n - 1)), e = Math.min(n - 3, b * (n - 1)), len = (e - s) * col, p = rand(0, 6), q = rand(0, 6), lean = rand(.35, .65);
    for (let i = Math.ceil(s); i <= e; i++) {
      const u = (i - s) / (e - s), x = u * len;
      const body = Math.pow(Math.sin(Math.PI * Math.pow(u, Math.log(.5) / Math.log(lean))), .5); // off-centre mound, never a perfect dome
      l.want[i] = Math.max(2.4, max * body * (.76 + .15 * Math.sin(x / 9 + p) + .09 * Math.sin(x / 4.3 + q)));
    }
    for (let k = Math.max(1, Math.round(len / 48)); k > 0; k--) { const c = rand(s + (e - s) * .2, e - (e - s) * .2), d = rand(2.4, 5), w = rand(1.6, 2.8); for (let i = Math.ceil(s); i <= e; i++) l.drip[i] += d * Math.exp(-(((i - c) / w) ** 2)) }
  }
  l.h = l.want.map(v => snowing || calm.matches ? v : 0);
}
function edge(l, i) { // follow the rounded corners
  const x = i * l.col, w = l.box.width;
  const d = Math.min(x, w - x), R = l.r; return l.box.top + (d < R ? R - Math.sqrt(Math.max(0, R * R - (R - d) ** 2)) : 0);
}
function settle(l, dt) {
  const h = l.h, n = h.length, wet = performance.now() - l.hot;
  if (wet < 1500) for (let i = 1; i < n; i++) { const d = h[i] - h[i - 1], over = Math.abs(d) - 1.9; if (over > 0) { const m = Math.sign(d) * over * .22; h[i] -= m; h[i - 1] += m } } // steep edges slump
  if (snowing && !busy && wet > 3500) for (let i = 0; i < n; i++) h[i] += clamp(l.want[i] - h[i], -2.4 * dt, .55 * dt); // slowly snows back
}
function drawPile(l) {
  const c = front, n = l.h.length, soft = 6;
  for (let i = 0; i < n;) {
    if (l.h[i] < .8) { i++; continue }
    const s = i; while (i < n && l.h[i] >= .8) i++;
    const e = i - 1, up = [], dn = []; if (e - s < 4) continue;
    for (let j = s; j <= e; j++) { const d = Math.min(j - s, e - j) * l.col, k = d >= soft ? 1 : Math.sqrt(1 - (1 - d / soft) ** 2), x = l.box.left + j * l.col, y = edge(l, j); up.push([x, y - l.h[j] * k]); dn.push([x, y + 1 + l.drip[j] * k * Math.min(1, l.h[j] / 5)]) }
    const trace = dy => { c.beginPath(); up.forEach(([x, y], q) => q ? c.lineTo(x, y + dy) : c.moveTo(x, y + dy)); for (let q = dn.length - 1; q >= 0; q--) c.lineTo(dn[q][0], dn[q][1] + dy); c.closePath() };
    c.save(); trace(0); c.fillStyle = '#7fa6f7'; c.fill(); c.clip(); trace(-1.6); c.fillStyle = '#cbdcff'; c.fill(); trace(-3.6); c.fillStyle = '#fff'; c.fill(); c.restore();
    trace(0); c.strokeStyle = '#7fa6f7'; c.lineWidth = 1; c.lineJoin = 'round'; c.stroke();
  }
}

/* The snow falls across the whole screen. Every flake is drawn twice: blue on the page (#air) and
   white inside the panel (#back), so it changes colour exactly at the panel's edge. */
let P = { left: 0, top: 0, right: 0, width: 1, height: 1 }, zone = null;
function size() {
  const d = Math.min(devicePixelRatio || 1, 2), p = $('panel'); W = innerWidth; H = innerHeight;
  for (const [c, w, h] of [[air, W, H], [back, p.clientWidth, p.clientHeight], [front, W, H]]) { c.canvas.width = w * d; c.canvas.height = h * d; c.setTransform(d, 0, 0, d, 0, 0) }
  flakes = Array.from({ length: clamp(W * H / 9500, 40, 150) | 0 }, (_, i) => spawn({ star: i % 3 === 0 }, true));
}
function spawn(f, any) {
  const z = f.z = Math.random(); f.x = rand(0, W); f.y = any ? rand(0, H) : -16; f.vx = 0; f.s = f.star ? 5 + z * 7 : 1.4 + z * 2.1; f.v = 20 + z * 28; f.p = rand(0, 6.3); f.w = rand(-.4, .4);
  f.c = f.star ? ['#bcd1ff', '#7ea8ff', '#2f6bff'][Math.min(2, z * 3 | 0)] : ['#c6d8ff', '#6f9dff'][z * 2 | 0]; return f; // far flakes are paler, near ones brand blue
}
const room = (f, z) => clamp(Math.max(z.l - f.x - f.s, f.x - z.r - f.s, z.t - f.y - f.s, f.y - z.b - f.s) / 24, 0, 1); // flakes shrink away before they reach text
function flake(c, f, x, y, colour, k) {
  const s = f.s; if (k < .05) return;
  if (!f.star) { c.fillStyle = colour; c.beginPath(); c.arc(x, y, s * k, 0, 6.3); c.fill(); return }
  c.save(); c.translate(x, y); c.rotate(f.p * f.w); c.scale(k, k); c.strokeStyle = colour; c.lineWidth = 1 + f.z * .7; c.lineCap = 'round'; c.beginPath();
  for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.moveTo(0, 0); c.lineTo(0, s); c.moveTo(-s * .26, s * .9); c.lineTo(0, s * .64); c.lineTo(s * .26, s * .9) }
  c.stroke(); c.restore();
}
function drawFlake(f) {
  if (f.x < P.left + 14 || f.x > P.right - 14 || f.y < P.top + 14 || f.y > P.bottom - 14) flake(air, f, f.x, f.y, f.c, room(f, zone.form));
  if (f.x > P.left - 14 && f.x < P.right + 14) { back.globalAlpha = .5 + f.z * .45; flake(back, f, f.x - P.left, f.y - P.top, '#fff', room(f, zone.head)) }
}
const area = (a, b, p) => { const x = a.getBoundingClientRect(), y = b.getBoundingClientRect(); return { l: Math.min(x.left, y.left) - p, r: Math.max(x.right, y.right) + p, t: x.top - p, b: y.bottom + p } };

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.034, (now - last) / 1000 || .016); last = now;
  if (document.hidden) return;
  clock += dt; mouse.vx *= Math.exp(-dt * 7);
  air.clearRect(0, 0, W, H); back.clearRect(0, 0, 4e3, 4e3); front.clearRect(0, 0, innerWidth, innerHeight);
  P = $('panel').getBoundingClientRect(); zone = { form: area(document.querySelector('.mid'), document.querySelector('.mid'), -8), head: area(document.querySelector('.head'), document.querySelector('.lead'), 2) };
  for (const l of ledges) { l.box = l.el.getBoundingClientRect(); if (l.box.width && l.key !== l.box.width + lang) build(l) }
  if (snowing) for (const f of flakes) {
    f.p += dt; const d = Math.hypot(f.x - mouse.x, f.y - mouse.y), near = d < 120 ? (1 - d / 120) ** 2 : 0;
    const want = Math.sin(clock * .3 + f.y * .003) * 14 + Math.sin(f.p) * 7 + near * ((f.x - mouse.x) / (d || 1) * 90 + mouse.vx * .3); // shared wind, and the cursor nudges flakes aside
    f.vx += (want - f.vx) * Math.min(1, dt * 3); f.x += f.vx * dt; f.y += f.v * dt;
    if (f.y > H + 20 || f.x < -40 || f.x > W + 40) spawn(f); else drawFlake(f);
  }
  back.globalAlpha = 1;
  sweep(now);
  for (const l of ledges) if (l.box.width) { settle(l, dt); drawPile(l) }
  bits = bits.filter(b => (b.age += dt) < b.life);
  for (const b of bits) {
    b.vx *= 1 - dt * 2.2; b.vy = Math.min(150, b.vy + 420 * dt); b.x += b.vx * dt; b.y += b.vy * dt;
    const k = Math.min(1, (b.life - b.age) * 3); if (b.r * k < .4) continue;
    front.fillStyle = b.x > P.left && b.x < P.right ? '#fff' : '#a9c4ff'; front.beginPath(); front.arc(b.x, b.y, b.r * k, 0, 6.3); front.fill();
  }
  if (!calm.matches) { orns.forEach(o => swing(o, dt)); hatStep(hat, dt); EngazHat.hatStep(small, dt, clock) }
}
function powder(b, n) { if (calm.matches) return; for (let i = 0; i < n; i++) bits.push({ x: rand(b.left, b.right), y: rand(b.top, b.bottom), vx: rand(-130, 130), vy: rand(-190, -30), r: rand(1.2, 3.2), age: 0, life: rand(.8, 1.5) }) }

/* ---------- 3 hat and ornaments ---------- */
/* The hat is two pictures: the body, and a tail that is redrawn in thin strips so it can bend and swing. */
const art = ['body', 'tail'].map(n => { const i = new Image(); i.src = `assets/hat-${n}.webp`; i.onload = () => hatDraw(hat); return i });
const hat = { el: $('hat'), c: $('hat').getContext('2d'), x: 0, vx: 0, up: 0, vu: 0, a: 0, va: 0, p: rand(0, 6), over: false };
const small = EngazHat.logoHat; if (!calm.matches) small.up = -260; // the flat hat on the form's logo, same as on the HR login
$('hat-hit').onclick = () => { EngazHat.hop(small, 2); powder(small.el.getBoundingClientRect(), 14) };
const PAD = 140, SRC = 840, TOP = 235, POM = 540;
function hatDraw(h) {
  const w = Math.round(h.el.clientWidth * Math.min(devicePixelRatio || 1, 2)); if (!w || !art.every(i => i.complete && i.naturalWidth)) return;
  if (h.el.width !== w) h.el.width = h.el.height = w; else h.c.clearRect(0, 0, w, w);
  const k = w / (SRC + PAD * 2), s = SRC * k, c = h.c, step = 7; c.save(); c.translate(PAD * k, PAD * k); c.imageSmoothingQuality = 'high'; c.drawImage(art[0], 0, 0, s, s);
  for (let y = TOP; y < SRC; y += step) { // bends more towards the pom-pom, which then moves as one piece
    const u = Math.min(1, (y - TOP) / (POM - TOP)), dx = h.x * u * u, dy = -Math.abs(h.x) * u * u * .2;
    c.drawImage(art[1], 0, y, SRC, step + 1, dx * k, (y + dy) * k, s, (step + 1) * k);
  }
  c.restore();
  h.el.style.transform = `translateY(${(h.up * h.el.clientWidth / 346).toFixed(2)}px) rotate(${h.a.toFixed(2)}deg)`;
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

const orns = [...document.querySelectorAll('.orn')].map(el => ({ el, a: 0, v: rand(-40, 40), p: rand(0, 6) }));
function swing(o, dt) {
  const r = o.el.lastElementChild.getBoundingClientRect(), d = Math.hypot(mouse.x - r.left - r.width / 2, mouse.y - r.top - r.height / 2);
  if (d < 64) o.v += clamp(-mouse.vx, -500, 500) * dt * 1.6;
  o.v += (-o.a * 22 - o.v * 1.1 + Math.sin(clock * .8 + o.p) * 12) * dt; o.a = clamp(o.a + o.v * dt, -50, 50); o.el.style.transform = `rotate(${o.a}deg)`;
}
const inside = (b, x, y) => x > b.left && x < b.right && y > b.top && y < b.bottom;

/* ---------- 4 touch ---------- */
function brush(l, x, dir, speed) { // the cursor ploughs: some snow piles up ahead of it, the rest falls as powder
  const c = (x - l.box.left) / l.col, R = 5, h = l.h; let vol = 0;
  for (let i = Math.max(0, Math.ceil(c - R)); i < Math.min(h.length, c + R); i++) { const take = h[i] * (1 - Math.abs(i - c) / (R + 3)); h[i] -= take; vol += take }
  if (vol < .6) return; l.hot = performance.now();
  for (let k = 0; k < 7; k++) { const i = Math.round(c + dir * (R + k)); if (i > 1 && i < h.length - 2) h[i] = Math.min(16, h[i] + vol * .5 / 7) }
  if (calm.matches) return;
  for (let q = clamp(vol / 9 + Math.random(), 0, 3) | 0; q > 0 && bits.length < 260; q--) bits.push({ x: x + rand(-8, 8), y: l.box.top - rand(0, 9), vx: dir * Math.min(150, speed) * rand(.2, 1) + rand(-25, 25), vy: rand(-90, -15), r: rand(.9, 2.7), age: 0, life: rand(.6, 1.2) });
}
addEventListener('pointermove', e => {
  const dx = e.clientX - mouse.x, fresh = Math.abs(dx) > 400; mouse.x = e.clientX; mouse.y = e.clientY; if (fresh) return;
  mouse.vx = clamp(mouse.vx + dx * 6, -500, 500); if (busy) return;
  { const h = hat, over = inside(h.el.getBoundingClientRect(), mouse.x, mouse.y); if (over && !h.over) hop(h, .9); if (over) h.vx += dx * 14; h.over = over }
  { const h = small, over = inside(h.el.getBoundingClientRect(), mouse.x, mouse.y); if (over && !h.over) EngazHat.hop(h, 1.5); if (over) h.tvx += dx * 26; h.over = over }
  if (!dx) return;
  for (const l of ledges) if (l.box && mouse.y > l.box.top - 18 && mouse.y < l.box.top + (l.id === 'login' ? 28 : 10) && mouse.x > l.box.left - 8 && mouse.x < l.box.right + 8) {
    const n = Math.max(1, Math.ceil(Math.abs(dx) / 5)); for (let s = n - 1; s >= 0; s--) brush(l, mouse.x - dx * s / n, Math.sign(dx), Math.abs(dx) * 14);
  }
}, { passive: true });
addEventListener('pointerdown', e => {
  mouse.x = e.clientX; mouse.y = e.clientY; const b = $('big').getBoundingClientRect();
  if (inside(b, mouse.x, mouse.y)) { hop(hat, 1.4); powder(hat.el.getBoundingClientRect(), 20) }
});
root.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; hat.over = small.over = false });
let sweepAt = 0;
function sweep(now) {
  if (!sweepAt) return; const k = (now - sweepAt) / 600;
  for (const l of ledges) for (let q = Math.max(0, k - .06); q <= Math.min(1, k); q += .015) brush(l, l.box.left + l.box.width * q, 1, 130);
  if (k > 1.1) { sweepAt = 0; ledges.forEach(l => l.h.fill(0)) }
}
$('snow').onclick = () => { snowing = !snowing; store.set('engaz-snow', snowing ? 'on' : 'off'); if (snowing) { ledges.forEach(l => { l.hot = 0 }); flakes.forEach(f => { spawn(f); f.y = rand(-H * .6, 0) }) } else sweepAt = performance.now(); paintCopy() };

/* ---------- 5 form and ending ---------- */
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

/* the logo rises out of the snow with a burst of light; the movement itself is in crm.css under .done */
const WAIT = 5; // seconds until the dashboard opens by itself
let leave = 0;
function countdown() {
  const end = performance.now() + WAIT * 1000, show = () => { const s = Math.ceil((end - performance.now()) / 1000); $('count').textContent = Math.max(0, s); if (s <= 0) { clearInterval(leave); $('go').click() } };
  clearInterval(leave); leave = setInterval(show, 100); show();
}
$('go').onclick = () => { clearInterval(leave); store.set('engaz-lang', lang) };
addEventListener('pageshow', e => { if (e.persisted && busy) $('replay').click() }); // browser Back returns to a clean form
function finale() {
  document.body.classList.add('done'); $('form').hidden = true; $('finale').hidden = false; $('finale').focus({ preventScroll: true });
  if (!calm.matches) setTimeout(() => hop(hat, 1.3), 450);
  countdown(); /* PRODUCTION: point #go at the real dashboard address. */
}
$('replay').onclick = () => { clearInterval(leave); document.body.classList.remove('done'); $('finale').hidden = true; $('form').hidden = false; pass.value = ''; ledges.forEach(l => { l.key = '' }); reset(); email.focus() };

addEventListener('resize', size);
paintCopy(); size(); mark(); requestAnimationFrame(frame);
/* keeps the typed email if this prototype page is updated while open; never the password */
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ email: email.value }));
hot?.ready?.(d => { if (d?.email) { email.value = d.email; mark() } });
}
