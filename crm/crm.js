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
  en: { title: 'Log in to your account', sub: 'Welcome back! Please enter your details.', email: 'Work email', password: 'Password', remember: 'Remember for 30 days', forgot: 'Forgot password?', login: 'Log in', busy: 'Logging in…', by: 'Created by', hny: "Happy New Year. You're in!", replay: 'Back to login', head: 'The simplest way to manage your company leads', lead: "Sign in to explore the changes we've made.", done: 'This is where your CRM opens.', caps: 'Caps Lock is on.', eEmpty: 'Enter your work email.', eEmail: 'This email looks incomplete. Try name@company.com.', ePass: 'Enter your password.', show: 'Show password', snow: 'Falling snow', code: 'AR', lang: 'Switch to Arabic' },
  ar: { title: 'سجّل الدخول إلى حسابك', sub: 'أهلاً بعودتك! يُرجى إدخال بياناتك.', email: 'بريد العمل الإلكتروني', password: 'كلمة المرور', remember: 'تذكّرني لمدة 30 يومًا', forgot: 'نسيت كلمة المرور؟', login: 'تسجيل الدخول', busy: 'جارٍ الدخول…', by: 'صُنع بواسطة', hny: 'عام سعيد! تم تسجيل دخولك', replay: 'العودة لتسجيل الدخول', head: 'أسهل طريقة لإدارة العملاء المحتملين في شركتك', lead: 'سجّل الدخول لاكتشاف التغييرات الجديدة.', done: 'من هنا سيفتح نظام CRM الخاص بك.', caps: 'مفتاح Caps Lock مفعّل.', eEmpty: 'أدخل بريد العمل الإلكتروني.', eEmail: 'البريد الإلكتروني غير مكتمل. مثال: name@company.com', ePass: 'أدخل كلمة المرور.', show: 'إظهار كلمة المرور', snow: 'تساقط الثلج', code: 'EN', lang: 'التبديل إلى الإنجليزية' }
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
const back = $('back').getContext('2d'), front = $('front').getContext('2d'), COL = 2;
let W = 0, H = 0, words = 0, flakes = [], bits = [], last = 0, busy = false, clock = rand(0, 99);
const mouse = { x: -999, y: -999, vx: 0 };

/* patches: [from, to, height in px]. Written left to right and mirrored for Arabic, except on the logo */
const PATCHES = {
  login: [[.02, .28, 13], [.4, .5, 6], [.7, .98, 14]],
  word: [[.01, .165, 7], [.2, .27, 5], [.345, .395, 5], [.47, .59, 6], [.675, .76, 7], [.82, .985, 7]]
};
const ledges = Object.keys(PATCHES).map(id => ({ id, el: $(id), r: { login: 10, word: 0 }[id], logo: id === 'word', h: [], hot: 0, box: null }));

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
    trace(0); c.strokeStyle = '#7fa6f7'; c.lineWidth = 1; c.lineJoin = 'round'; c.stroke();
  }
}

/* the falling snow lives inside the right panel only */
let P = { left: 0, top: 0, width: 1, height: 1 };
function size() {
  const d = Math.min(devicePixelRatio || 1, 2); W = $('panel').clientWidth; H = $('panel').clientHeight;
  for (const [c, w, h] of [[back, W, H], [front, innerWidth, innerHeight]]) { c.canvas.width = w * d; c.canvas.height = h * d; c.setTransform(d, 0, 0, d, 0, 0) }
  flakes = Array.from({ length: clamp(W * H / 7500, 30, 90) | 0 }, (_, i) => spawn({ star: i % 3 === 0 }, true));
}
function spawn(f, any) {
  const z = f.z = Math.random(); f.x = rand(0, W); f.y = any ? rand(0, H) : -16; f.vx = 0; f.s = f.star ? 5 + z * 7 : 1.3 + z * 2; f.v = 20 + z * 30; f.p = rand(0, 6.3); f.w = rand(-.4, .4); return f;
}
function drawFlake(f) {
  const c = back, s = f.s; c.globalAlpha = (.45 + f.z * .5) * (f.y < words ? .35 : 1); // fainter behind the headline
  if (!f.star) { c.fillStyle = '#fff'; c.beginPath(); c.arc(f.x, f.y, s, 0, 6.3); c.fill(); return }
  c.save(); c.translate(f.x, f.y); c.rotate(f.p * f.w); c.strokeStyle = '#fff'; c.lineWidth = 1 + f.z * .7; c.lineCap = 'round'; c.beginPath();
  for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.moveTo(0, 0); c.lineTo(0, s); c.moveTo(-s * .26, s * .9); c.lineTo(0, s * .64); c.lineTo(s * .26, s * .9) }
  c.stroke(); c.restore();
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.034, (now - last) / 1000 || .016); last = now;
  if (document.hidden) return;
  clock += dt; mouse.vx *= Math.exp(-dt * 7);
  back.clearRect(0, 0, W, H); front.clearRect(0, 0, innerWidth, innerHeight);
  P = $('panel').getBoundingClientRect(); words = document.querySelector('.lead').getBoundingClientRect().bottom - P.top + 12;
  const mx = mouse.x - P.left, my = mouse.y - P.top;
  for (const l of ledges) { l.box = l.el.getBoundingClientRect(); if (l.box.width && l.key !== l.box.width + lang) build(l) }
  if (snowing) for (const f of flakes) {
    f.p += dt; const d = Math.hypot(f.x - mx, f.y - my), near = d < 120 ? (1 - d / 120) ** 2 : 0;
    const want = Math.sin(clock * .3 + f.y * .003) * 14 + Math.sin(f.p) * 7 + near * ((f.x - mx) / (d || 1) * 90 + mouse.vx * .3); // shared wind, and the cursor nudges flakes aside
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
  if (!calm.matches) { orns.forEach(o => swing(o, dt)); hats.forEach(h => hatStep(h, dt, clock)) }
}
function powder(b, n) { if (calm.matches) return; for (let i = 0; i < n; i++) bits.push({ x: rand(b.left, b.right), y: rand(b.top, b.bottom), vx: rand(-130, 130), vy: rand(-190, -30), r: rand(1.2, 3.2), age: 0, life: rand(.8, 1.5) }) }

/* ---------- 3 hats and ornaments ---------- */
const { hats, hop, hatStep } = EngazHat, [logoHat, bigHat] = hats;
if (!calm.matches) hats.forEach(h => { h.up = -300 }); // the hats drop on when the page opens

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
  if (!l.logo) for (let k = 0; k < 7; k++) { const i = Math.round(c + dir * (R + k)); if (i > 1 && i < h.length - 2) h[i] = Math.min(16, h[i] + vol * .5 / 7) }
  if (calm.matches) return;
  for (let q = clamp(vol / 9 + Math.random(), 0, 3) | 0; q > 0 && bits.length < 260; q--) bits.push({ x: x + rand(-8, 8), y: l.box.top - rand(0, 9), vx: dir * Math.min(150, speed) * rand(.2, 1) + rand(-25, 25), vy: rand(-90, -15), r: rand(.9, 2.7), age: 0, life: rand(.6, 1.2) });
}
addEventListener('pointermove', e => {
  const dx = e.clientX - mouse.x, fresh = Math.abs(dx) > 400; mouse.x = e.clientX; mouse.y = e.clientY; if (fresh) return;
  mouse.vx = clamp(mouse.vx + dx * 6, -500, 500); if (busy) return;
  for (const h of hats) { const over = inside(h.el.getBoundingClientRect(), mouse.x, mouse.y); if (over && !h.over) hop(h, 1.2); if (over) h.tvx += dx * 26; h.over = over }
  if (!dx) return;
  for (const l of ledges) if (l.box && mouse.y > l.box.top - 18 && mouse.y < l.box.top + (l.id === 'login' ? 28 : 10) && mouse.x > l.box.left - 8 && mouse.x < l.box.right + 8) {
    const n = Math.max(1, Math.ceil(Math.abs(dx) / 5)); for (let s = n - 1; s >= 0; s--) brush(l, mouse.x - dx * s / n, Math.sign(dx), Math.abs(dx) * 14);
  }
}, { passive: true });
addEventListener('pointerdown', e => {
  mouse.x = e.clientX; mouse.y = e.clientY; const b = bigHat.el.getBoundingClientRect();
  if (inside(b, mouse.x, mouse.y)) { hop(bigHat, 1.8); powder(b, 18) }
});
root.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; hats.forEach(h => { h.over = false }) });
$('hat-hit').onclick = () => { hop(logoHat, 2); powder(logoHat.el.getBoundingClientRect(), 16) };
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

/* the two halves meet as the CRM mark; the movement itself is in crm.css under .done */
function finale() {
  document.body.classList.add('done'); $('form').hidden = true; $('finale').hidden = false; $('finale').focus({ preventScroll: true });
  if (!calm.matches) setTimeout(() => hop(bigHat, 1.2), 1050);
  /* PRODUCTION: go to the CRM from here, about three seconds later, so people can read the message. */
}
$('replay').onclick = () => { document.body.classList.remove('done'); $('finale').hidden = true; $('form').hidden = false; pass.value = ''; ledges.forEach(l => { l.key = '' }); reset(); email.focus() };

addEventListener('resize', size);
paintCopy(); size(); mark(); requestAnimationFrame(frame);
/* keeps the typed email if this prototype page is updated while open; never the password */
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ email: email.value }));
hot?.ready?.(d => { if (d?.email) { email.value = d.email; mark() } });
}
