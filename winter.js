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
  en: { title: 'Log in to your account', sub: 'Welcome back! Please enter your details.', email: 'Email or Phone', password: 'Password', remember: 'Remember for 30 days', forgot: 'Forgot password', login: 'Login', busy: 'Logging in…', by: 'Created by', hny: "Happy New Year. You're in!", go: 'Go to dashboard', replay: 'Back to login', ph: 'name@company.com or +201234567890', eEmail: 'Enter a valid email or phone number.', ePass: 'Enter your password.', show: 'Show password', snow: 'Falling snow', lang: 'Switch to Arabic' },
  ar: { title: 'سجّل الدخول إلى حسابك', sub: 'أهلاً بعودتك! يُرجى إدخال بياناتك.', email: 'البريد الإلكتروني أو الهاتف', password: 'كلمة المرور', remember: 'تذكّرني لمدة 30 يومًا', forgot: 'نسيت كلمة المرور', login: 'تسجيل الدخول', busy: 'جارٍ الدخول…', by: 'صُنع بواسطة', hny: 'عام سعيد! تم تسجيل دخولك', go: 'الانتقال إلى لوحة التحكم', replay: 'العودة لتسجيل الدخول', ph: 'name@company.com أو ‎+201234567890', eEmail: 'أدخل بريدًا إلكترونيًا أو رقم هاتف صحيحًا.', ePass: 'أدخل كلمة المرور.', show: 'إظهار كلمة المرور', snow: 'تساقط الثلج', lang: 'التبديل إلى الإنجليزية' }
};
let lang = store.get('engaz-lang') === 'ar' ? 'ar' : 'en', snowing = !calm.matches && store.get('engaz-snow') !== 'off';
const t = k => COPY[lang][k];
function paintCopy() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
  $('email').placeholder = t('ph'); $('eye').setAttribute('aria-label', t('show'));
  $('toggle').setAttribute('aria-label', t('snow')); $('toggle').title = t('snow'); $('toggle').setAttribute('aria-pressed', snowing);
  $('lang-code').textContent = lang.toUpperCase(); $('lang').setAttribute('aria-label', t('lang'));
}
$('lang').onclick = () => { lang = lang === 'en' ? 'ar' : 'en'; store.set('engaz-lang', lang); setErr('email'); setErr('password'); paintCopy() };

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
  if (!calm.matches) { orns.forEach(o => swing(o, dt)); hats.forEach(h => hatStep(h, dt, clock)) }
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
  for (const h of hats) { const b = h.el.getBoundingClientRect(), over = mouse.x > b.left && mouse.x < b.right && mouse.y > b.top && mouse.y < b.bottom; if (over && !h.over) hop(h, h === logoHat ? 1.6 : .8); if (over) h.tvx += dx * 26; h.over = over }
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

/* the hats live in hat.js, shared with the dashboard */
const { hats, logoHat, hop, hatStep } = EngazHat;
$('hat-hit').onclick = () => { hop(logoHat, 2.2); shake() };
function shake() { // a click shakes a little snow off the hat
  if (calm.matches) return; const b = logoHat.el.getBoundingClientRect();
  for (let i = 0; i < 22; i++) bits.push({ x: rand(b.left, b.right), y: rand(b.top, b.bottom), vx: rand(-120, 120), vy: rand(-170, -30), r: rand(1.2, 3), age: 0, life: rand(.8, 1.5) });
}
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
const WAIT = 7; // seconds from the start of the ending until the dashboard opens
let leave = 0;
function countdown() {
  const end = performance.now() + WAIT * 1000, show = () => { const s = Math.ceil((end - performance.now()) / 1000); $('count').textContent = Math.max(0, s); if (s <= 0) $('go').click() };
  clearInterval(leave); leave = setInterval(show, 100); show();
}
function finale() {
  const a = $('rocket').getBoundingClientRect(), box = $('finale');
  document.body.classList.add('done'); box.hidden = false; box.classList.remove('in'); countdown();
  const ink = (s, k) => { s.el.style.strokeDasharray = s.len + ' ' + s.len; s.el.style.strokeDashoffset = s.len * (1 - k); s.el.style.visibility = k ? '' : 'hidden' };
  strokes.forEach(s => ink(s, calm.matches ? 1 : 0));
  const end = () => { ship.hidden = true; box.classList.add('in'); if (!box.contains(document.activeElement)) box.focus({ preventScroll: true }); };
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
$('go').onclick = () => { clearInterval(leave); store.set('engaz-lang', lang) };
addEventListener('pageshow', e => { if (e.persisted && busy) $('replay').click() }); // browser Back from the dashboard returns to a clean form
$('replay').onclick = () => { clearInterval(leave); document.body.classList.remove('done'); $('finale').hidden = true; $('rocket').style.visibility = ''; pass.value = ''; ledges.forEach(l => { l.key = '' }); reset(); email.focus() };

addEventListener('resize', size);
paintCopy(); size(); ready(); requestAnimationFrame(frame);
/* keeps the typed email if this prototype page is updated while open; never the password */
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ email: email.value }));
hot?.ready?.(d => { if (d?.email) { email.value = d.email; ready() } });
}
