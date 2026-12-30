/* Engaz Books festive login. No dependencies; hat.js must load first.
   1 copy  2 snow  3 digits: opening and 2027  4 hat, ornaments, touch  5 form */
{
const $ = id => document.getElementById(id), root = document.documentElement, all = s => [...document.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } };

/* ---------- 1 copy: taken from the live product, plus the New Year lines ---------- */
const COPY = {
  ar: { title: 'مرحبًا بعودتك', lead: 'سجّل دخولك لمتابعة المطالبات والتحصيل والمستحقات.', email: 'البريد الإلكتروني', pass: 'كلمة المرور', passPh: 'اكتب كلمة المرور', login: 'تسجيل الدخول', busy: 'جاري الدخول…', help: 'نسيت كلمة المرور أو محتاج حساب؟ تواصل مع مدير النظام.', safe: 'اتصال آمن', eEmail: 'اكتب بريد إلكتروني صحيح', ePass: 'اكتب كلمة المرور', show: 'إظهار كلمة المرور', hide: 'إخفاء كلمة المرور', snow: 'تساقط الثلج', other: 'English', prep: 'جارٍ تجهيز النظام…',
    brand: 'الحسابات المالية', brand2: 'لشركات الوساطة العقارية', h1: 'كل صفقة، من المطالبة', h2: 'لحد آخر جنيه يتصرف.', body: 'مطالبات واضحة، وتحصيل ومستحقات مترابطة، وتقارير قابلة للمراجعة.',
    NEW1: 'صفقة جديدة من CRM', NEW2: 'أفق ريزيدنس · وحدة A-512', NEW3: 'جديدة', CLAIM1: 'مطالبة الشركة اتعتمدت', CLAIM2: 'الأفق للتطوير العقاري', CLAIM3: 'معتمدة', CHEQUE1: 'شيك الشركة اتحصّل', CHEQUE2: 'إثبات تحصيل مرفق', CHEQUE3: 'محصّل', TEAM1: 'عمولات الفريق جاهزة للصرف', TEAM2: '3 مستفيدين', TEAM3: 'جاهزة', CASH1: 'كاش باك العميل اتسوّى', CASH2: 'تسوية كاملة', CASH3: 'تمت', TAX1: 'إشعار خصم اتسجّل', TAX2: 'مطالبة ضريبية', TAX3: 'مسجّل',
    hny: 'كل سنة وأنتم طيبين! دفاتر 2027 اتفتحت.', done: 'جاري فتح النظرة العامة.', go: 'افتح النظرة العامة', back: 'العودة لتسجيل الدخول' },
  en: { title: 'Welcome back', lead: 'Sign in to follow claims, collections, and entitlements.', email: 'Email', pass: 'Password', passPh: 'Enter your password', login: 'Sign in', busy: 'Signing in…', help: 'Forgot your password or need an account? Contact your system admin.', safe: 'Secure connection', eEmail: 'Enter a valid email address', ePass: 'Enter your password', show: 'Show password', hide: 'Hide password', snow: 'Falling snow', other: 'العربية', prep: 'Preparing the system…',
    brand: 'Financial accounts', brand2: 'For real estate brokerages', h1: 'Every deal, from the claim', h2: 'until the last pound is paid out.', body: 'Clear claims, linked collections and entitlements, and auditable reports.',
    NEW1: 'New CRM deal', NEW2: 'Afaq Residence · Unit A-512', NEW3: 'New', CLAIM1: 'Company claim approved', CLAIM2: 'Al-Ufuq Real Estate Development', CLAIM3: 'Approved', CHEQUE1: 'Company cheque collected', CHEQUE2: 'Collection proof attached', CHEQUE3: 'Collected', TEAM1: 'Team commissions ready to pay', TEAM2: '3 beneficiaries', TEAM3: 'Ready', CASH1: 'Client cashback settled', CASH2: 'Full settlement', CASH3: 'Done', TAX1: 'Tax notice recorded', TAX2: 'Tax claim', TAX3: 'Recorded',
    hny: 'Happy New Year. Your 2027 books are open.', done: 'Opening your overview.', go: 'Open overview', back: 'Back to sign in' }
};
let lang = store.get('engaz-books-lang') === 'en' ? 'en' : 'ar', snowing = !calm.matches && store.get('engaz-snow') !== 'off';
const t = k => COPY[lang][k];
function paint() {
  root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  all('[data-t]').forEach(e => { e.textContent = t(e.dataset.t) });
  all('.brand img,.vec').forEach(e => { e.src = `assets/logo-full${lang === 'ar' ? '-rtl' : ''}.svg` });
  all('.seat').forEach(e => e.setAttribute('transform', `translate(${lang === 'ar' ? 1046 : 142} 62) rotate(-6) scale(${lang === 'ar' ? .66 : .72}) translate(-400 -330)`)); // sits on the round part of the mark
  $('password').placeholder = t('passPh'); $('lang-w').textContent = t('other'); $('lang').setAttribute('aria-label', t('other')); $('lang-w').lang = lang === 'ar' ? 'en' : 'ar';
  $('snow').setAttribute('aria-label', t('snow')); $('snow').title = t('snow'); $('snow').setAttribute('aria-pressed', snowing);
  $('eye').setAttribute('aria-label', t($('password').type === 'password' ? 'show' : 'hide'));
}
$('lang').onclick = () => { lang = lang === 'en' ? 'ar' : 'en'; store.set('engaz-books-lang', lang); setErr('email'); setErr('password'); paint() };

/* ---------- 2 snow ---------- */
const air = $('air').getContext('2d'), front = $('front').getContext('2d'), feedC = $('feed-snow').getContext('2d'), COL = 2;
let W = 0, H = 0, flakes = [], bits = [], last = 0, busy = false, clock = rand(0, 99), sweepAt = 0;
let stage = root.classList.contains('intro-on') ? 'intro' : 'page', hush = stage === 'page' ? 1 : 0; // flakes stay off the feed cards; hush eases that in as the opening ends
const mouse = { x: -999, y: -999, vx: 0 };

/* snow that settles on edges. patches: [from, to, height], mirrored for Arabic. The two copies of each feed card share one pile, so the loop has no seam */
const FEED = [[[.03, .2, 7], [.55, .8, 8]], [[.3, .6, 8]], [[.02, .12, 6], [.7, .97, 8]], [[.12, .4, 8], [.86, .97, 6]], [[.45, .75, 7]], [[.05, .3, 8], [.6, .7, 5]]];
const heap = (patches, r) => ({ patches, r, h: [], want: [], drip: [], hot: 0, key: '' });
const ledges = [
  { el: $('email-box'), c: front, p: heap([[.42, .63, 9], [.87, 1, 11]], 8) }, { el: $('password-box'), c: front, p: heap([[.2, .36, 8], [.62, .84, 10]], 8) }, { el: $('login'), c: front, reach: 28, p: heap([[.02, .28, 12], [.4, .5, 6], [.7, .98, 13]], 8) }
];
{ const piles = FEED.map(p => heap(p, 14)); all('.feed li').forEach((el, i) => ledges.push({ el, c: feedC, feed: true, twin: i >= 6, p: piles[i % 6] })) }

function build(p, w) {
  const n = Math.round(w / COL) + 1; p.key = w + lang; p.w = w; p.want = new Array(n).fill(0); p.drip = new Array(n).fill(1.2);
  for (let [a, b, max] of p.patches) {
    if (lang === 'ar') [a, b] = [1 - b, 1 - a];
    const s = Math.max(2, a * (n - 1)), e = Math.min(n - 3, b * (n - 1)), len = (e - s) * COL, f = rand(0, 6), q = rand(0, 6), lean = rand(.35, .65);
    for (let i = Math.ceil(s); i <= e; i++) {
      const u = (i - s) / (e - s), x = u * len, body = Math.pow(Math.sin(Math.PI * Math.pow(u, Math.log(.5) / Math.log(lean))), .5); // off-centre mound, never a perfect dome
      p.want[i] = Math.max(2.4, max * body * (.76 + .15 * Math.sin(x / 9 + f) + .09 * Math.sin(x / 4.3 + q)));
    }
    for (let k = Math.max(1, Math.round(len / 48)); k > 0; k--) { const c = rand(s + (e - s) * .2, e - (e - s) * .2), d = rand(2, 4.4), g = rand(1.6, 2.8); for (let i = Math.ceil(s); i <= e; i++) p.drip[i] += d * Math.exp(-(((i - c) / g) ** 2)) }
  }
  p.h = p.want.map(v => snowing || calm.matches ? v : 0);
}
function settle(p, dt) {
  const h = p.h, n = h.length, wet = performance.now() - p.hot;
  if (wet < 1500) for (let i = 1; i < n; i++) { const d = h[i] - h[i - 1], over = Math.abs(d) - 1.9; if (over > 0) { const m = Math.sign(d) * over * .22; h[i] -= m; h[i - 1] += m } } // steep edges slump
  if (snowing && !busy && wet > 3500) for (let i = 0; i < n; i++) h[i] += clamp(p.want[i] - h[i], -2.4 * dt, .55 * dt); // slowly snows back
}
function drawPile(c, p, X, Y) {
  const { h, w, r } = p, n = h.length, edge = i => { const x = i * COL, d = Math.min(x, w - x); return Y + (d < r ? r - Math.sqrt(Math.max(0, r * r - (r - d) ** 2)) : 0) };
  for (let i = 0; i < n;) {
    if (h[i] < .8) { i++; continue }
    const s = i; while (i < n && h[i] >= .8) i++;
    const e = i - 1, up = [], dn = []; if (e - s < 4) continue;
    for (let j = s; j <= e; j++) { const d = Math.min(j - s, e - j) * COL, k = d >= 6 ? 1 : Math.sqrt(1 - (1 - d / 6) ** 2), y = edge(j); up.push([X + j * COL, y - h[j] * k]); dn.push([X + j * COL, y + 1 + p.drip[j] * k * Math.min(1, h[j] / 5)]) }
    const trace = dy => { c.beginPath(); up.forEach(([x, y], q) => q ? c.lineTo(x, y + dy) : c.moveTo(x, y + dy)); for (let q = dn.length - 1; q >= 0; q--) c.lineTo(dn[q][0], dn[q][1] + dy); c.closePath() };
    c.save(); trace(0); c.fillStyle = '#8fb0f8'; c.fill(); c.clip(); trace(-1.5); c.fillStyle = '#d5e2ff'; c.fill(); trace(-3.2); c.fillStyle = '#fff'; c.fill(); c.restore();
    trace(0); c.strokeStyle = '#8fb0f8'; c.lineWidth = 1; c.lineJoin = 'round'; c.stroke();
  }
}
const fit = (c, w, h) => { const d = Math.min(devicePixelRatio || 1, 2); c.canvas.width = w * d; c.canvas.height = h * d; c.setTransform(d, 0, 0, d, 0, 0) };
const many = () => clamp(W * H / 9500, 40, 140) | 0;
function size() { W = innerWidth; H = innerHeight; fit(air, W, H); fit(front, W, H); fit(feedC, $('feed').clientWidth, $('feed').clientHeight); if (stage !== 'intro') top_up(false) }
function top_up(grow) { flakes.length = Math.min(flakes.length, many()); while (flakes.length < many()) { const f = spawn({ star: flakes.length % 3 === 0 }); f.y = rand(0, H); if (grow) f.g = -rand(0, 2.6); flakes.push(f) } } // grow: flakes appear one by one all over the screen
function spawn(f) {
  const z = f.z = Math.random(); f.x = rand(0, W); f.y = -16; f.vx = 0; f.g = 1; f.s = f.star ? 5 + z * 7 : 1.4 + z * 2.1; f.v = 20 + z * 28; f.p = rand(0, 6.3); f.w = rand(-.4, .4);
  f.c = f.star ? ['#c3d3fb', '#8fb0f8', '#5b82ee'][Math.min(2, z * 3 | 0)] : ['#c6d6fd', '#86a8f7'][z * 2 | 0]; return f; // far flakes are paler, near ones brand blue
}
const room = (f, z) => z ? clamp(Math.max(z.l - f.x - f.s, f.x - z.r - f.s, z.t - f.y - f.s, f.y - z.b - f.s) / 24, 0, 1) : 1; // flakes shrink away before they reach text
function drawFlake(f, k) {
  if (k < .05) return; const s = f.s;
  if (!f.star) { air.fillStyle = f.c; air.beginPath(); air.arc(f.x, f.y, s * k, 0, 6.3); air.fill(); return }
  air.save(); air.translate(f.x, f.y); air.rotate(f.p * f.w); air.scale(k, k); air.strokeStyle = f.c; air.lineWidth = 1 + f.z * .7; air.lineCap = 'round'; air.beginPath();
  for (let i = 0; i < 6; i++) { air.rotate(Math.PI / 3); air.moveTo(0, 0); air.lineTo(0, s); air.moveTo(-s * .26, s * .9); air.lineTo(0, s * .64); air.lineTo(s * .26, s * .9) }
  air.stroke(); air.restore();
}
const area = (sel, pad = 0) => { let o = null; for (const e of all(sel)) { const b = e.getBoundingClientRect(); if (!b.width) continue; o = o ? { l: Math.min(o.l, b.left), r: Math.max(o.r, b.right), t: Math.min(o.t, b.top), b: Math.max(o.b, b.bottom) } : { l: b.left, r: b.right, t: b.top, b: b.bottom } } return o && { l: o.l - pad, r: o.r + pad, t: o.t - pad, b: o.b + pad } };

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.034, (now - last) / 1000 || .016); last = now; if (document.hidden) return;
  clock += dt; mouse.vx *= Math.exp(-dt * 7);
  air.clearRect(0, 0, W, H); front.clearRect(0, 0, W, H); feedC.clearRect(0, 0, 2e3, 3e3);
  if (stage === 'glide') hush = Math.min(1, hush + dt * 1.6);
  const zones = stage === 'year' ? [area('#year .nums,.say', 4)] : stage === 'intro' ? [introT > 2100 ? area('.load') : null] : [area('.inner', 4), area('.sb,#head,#sub', 0), area('.foot span')], feedBox = hush && stage !== 'year' ? area('#feed') : null;
  if (snowing) for (const f of flakes) {
    f.p += dt; f.g = Math.min(1, f.g + dt * 1.8); const d = Math.hypot(f.x - mouse.x, f.y - mouse.y), near = d < 120 ? (1 - d / 120) ** 2 : 0;
    const want = Math.sin(clock * .3 + f.y * .003) * 14 + Math.sin(f.p) * 7 + near * ((f.x - mouse.x) / (d || 1) * 90 + mouse.vx * .3); // shared wind, and the cursor nudges flakes aside
    f.vx += (want - f.vx) * Math.min(1, dt * 3); f.x += f.vx * dt; f.y += f.v * Math.max(0, f.g) * dt; if (f.g < 0) continue;
    if (f.y > H + 20 || f.x < -40 || f.x > W + 40) { spawn(f); continue }
    let k = f.g; for (const z of zones) k = Math.min(k, room(f, z)); if (feedBox) k *= 1 - hush * (1 - room(f, feedBox)); drawFlake(f, k);
  }
  sweep(now);
  const fb = $('feed').getBoundingClientRect();
  for (const l of ledges) {
    const b = l.box = l.el.getBoundingClientRect(); if (!b.width) continue;
    if (!l.twin) { if (l.p.key !== b.width + lang) build(l.p, b.width); settle(l.p, dt) }
    if (l.feed) { if (b.bottom > fb.top && b.top < fb.bottom + 12) drawPile(feedC, l.p, b.left - fb.left, b.top - fb.top) } else drawPile(front, l.p, b.left, b.top);
  }
  bits = bits.filter(b => (b.age += dt) < b.life); front.strokeStyle = '#8fb0f8'; front.fillStyle = '#fff'; front.lineWidth = 1;
  for (const b of bits) {
    b.vx *= 1 - dt * 2.2; b.vy = Math.min(150, b.vy + 420 * dt); b.x += b.vx * dt; b.y += b.vy * dt;
    const r = b.r * Math.min(1, (b.life - b.age) * 3); if (r < .4) continue; front.beginPath(); front.arc(b.x, b.y, r, 0, 6.3); front.fill(); front.stroke();
  }
  if (!calm.matches) { orns.forEach(o => swing(o, dt)); if (stage === 'intro' || stage === 'glide') { if (introT > 2150) EngazHat.hatStep(bigHat, dt, clock) } else EngazHat.hatStep(hat, dt, clock) }
}
const puff = (b, n) => { if (!calm.matches) for (let i = 0; i < n; i++) bits.push({ x: rand(b.left, b.right), y: rand(b.top, b.bottom), vx: rand(-110, 110), vy: rand(-160, -30), r: rand(1, 2.8), age: 0, life: rand(.8, 1.4) }) };

/* ---------- 3 digits ---------- */
const PAL = { 1: '#0B4CEC', 2: '#8FB1F6', 3: '#00024C', 4: '#FF7701' }, CELL = 26;
const LOGO = [ // the live page's grid, Arabic layout
  '.3333..3...3....333...3...3333........1111111.......', '33333.333..3..33333..333..333333.....111111111......', '33....333..3.333.....3333....333...1111111111111....', '3333..3333.3.33.....33.33...333....1111111111122222.', '3333..3333.3.33.333.33.33..333....111111111112222222', '33....333333.33...3333..3.333.....111111111112222222', '33333.33.333.333333333.33.33333...111111111122222222', '33333.33.333..33333.3.4.3.333333..111111111122222222',
  '......................44..........1111111.1112222222', '..................................111111.2.112222222', '................3.................11111.222.1122222.', '33333...........3..................111.22222.1112...', '3...3.3333.3333.3.33.333...........11.2222222.11....', '33333.3..3.3..3.333.33...............222222222......', '3...333..333..3.333..333............22222222222.....', '33333.3333.3333.3.333333.............222222222......'];
const NUM = {
  2: ['.#####.', '#######', '##...##', '.....##', '....##.', '...##..', '..##...', '.##....', '#######', '#######'], 0: ['.#####.', '#######', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '#######', '.#####.'],
  6: ['.#####.', '#######', '##.....', '##.....', '######.', '#######', '##...##', '##...##', '#######', '.#####.'], 7: ['#######', '#######', '.....##', '.....##', '....##.', '....##.', '...##..', '...##..', '..##...', '..##...'] };
let introT = 0;

/* Rolls digits until each cell's time, then locks it in colour. Cells outside the shape let go: loose(x, y) turns them into snow */
function digits(svg, rows, cellAt, { bg = .42, still = false, loose, tick, end }) {
  let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280, cells = [], NS = 'http://www.w3.org/2000/svg'; svg.replaceChildren();
  rows.forEach((row, r) => [...row].forEach((k, c) => {
    const lit = k !== '.'; if (!lit && rnd() > bg) return; const x = (c + .5) * CELL, y = (r + .5) * CELL, n = document.createElementNS(NS, 'text');
    n.setAttribute('x', x.toFixed(1)); n.setAttribute('y', (y + 1).toFixed(1)); n.setAttribute('class', lit ? 'nd' : 'no'); n.textContent = rnd() * 10 | 0; svg.append(n); cells.push({ n, x, y, lit, c, r, col: PAL[k], at: cellAt(x, c, r, rnd) });
  }));
  const lock = cell => { cell.done = true; if (cell.lit) { cell.n.style.fill = cell.col; cell.n.classList.add('on') } else { cell.n.classList.add('gone'); loose?.(cell) } };
  if (still) { cells.forEach(lock); return { cells, stop() {} } }
  let raf, t0 = performance.now(), rolled = 0;
  const step = now => {
    const T = now - t0, roll = T - rolled > 70; if (roll) rolled = T;
    for (const c of cells) if (!c.done) { if (T >= c.at) { c.n.textContent = Math.random() * 10 | 0; lock(c) } else if (roll) c.n.textContent = Math.random() * 10 | 0 }
    tick?.(T); if (T < end) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step); return { cells, stop: () => cancelAnimationFrame(raf) };
}
const toSnow = svg => cell => { if (!snowing || flakes.length >= many() || stage === 'intro' && Math.random() < .55) return; const b = svg.getBoundingClientRect(), k = b.width / svg.viewBox.baseVal.width, f = spawn({ star: Math.random() < .4 }); f.x = b.left + cell.x * k; f.y = b.top + cell.y * k; f.g = .1; f.vx = rand(-1, 1) * W * .42; flakes.push(f) }; // blown outwards, so they spread over the page

function opening() {
  const box = $('intro'), svg = box.querySelector('.nums'), ar = lang === 'ar', WIDE = 1373.5; $('main').inert = true;
  const rows = ar ? LOGO : LOGO.map(r => r.slice(34) + '...' + r.slice(0, 31)); // English logo has the mark on the left
  let over = false;
  const run = digits(svg, rows, (x, c, r, rnd) => 140 + (ar ? 1 - x / WIDE : x / WIDE) * 1050 + rnd() * 170, { end: 3150, loose: toSnow(svg), tick: T => { if (introT < 1300 && T >= 1300 && snowing) top_up(true); introT = T; bigHat.el.style.opacity = T > 2150 ? 1 : 0; if (T > 2200) $('pct').textContent = Math.min(99, Math.round((T - 2200) / 8.2)) + '%' } });
  const finish = () => {
    if (over) return; over = true; run.stop(); clearTimeout(timer); document.removeEventListener('keydown', key); $('pct').textContent = '100%'; introT = 9999; bigHat.el.style.opacity = 1; if (snowing) top_up(true);
    const a = $('i-logo').getBoundingClientRect(), b = $('brand').getBoundingClientRect(); stage = 'glide'; box.classList.add('out');
    svg.style.cssText = 'animation:none;opacity:0'; box.querySelector('.vec').style.animation = 'none';
    $('i-logo').style.transform = `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${b.width / a.width})`; // the logo travels to its place above the form
    setTimeout(() => { for (const k of ['x', 'y', 'tvx', 'tvy', 'up', 'vu', 'a', 'va', 'p']) hat[k] = bigHat[k]; root.classList.remove('intro-on', 'over'); stage = 'page'; $('main').inert = false }, 920);
  };
  const timer = setTimeout(finish, 3400), key = e => { if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); finish() } };
  document.addEventListener('keydown', key); box.addEventListener('click', finish, { once: true });
}

/* ---------- 4 hat, ornaments, touch ---------- */
const [bigHat, hat] = EngazHat.hats, { hop } = EngazHat; if (!calm.matches) { bigHat.up = -520; if (stage === 'page') hat.up = -260 } if (!calm.matches) EngazHat.hatStep(bigHat, .001, 0);
$('hit').onclick = () => { hop(hat, 2.4); puff(hat.el.getBoundingClientRect(), 16) };
const orns = all('.orn').map(el => ({ el, a: 0, v: rand(-40, 40), p: rand(0, 6) }));
function swing(o, dt) {
  const r = o.el.lastElementChild.getBoundingClientRect(), d = Math.hypot(mouse.x - r.left - r.width / 2, mouse.y - r.top - r.height / 2);
  if (d < 60) o.v += clamp(-mouse.vx, -500, 500) * dt * 1.6;
  o.v += (-o.a * 22 - o.v * 1.1 + Math.sin(clock * .8 + o.p) * 12) * dt; o.a = clamp(o.a + o.v * dt, -40, 40); o.el.style.transform = `rotate(${o.a}deg)`;
}
function brush(l, x, dir, speed) { // the cursor ploughs: some snow piles up ahead of it, the rest falls as powder
  const p = l.p, c = (x - l.box.left) / COL, h = p.h; let vol = 0;
  for (let i = Math.max(0, Math.ceil(c - 5)); i < Math.min(h.length, c + 5); i++) { const take = h[i] * (1 - Math.abs(i - c) / 8); h[i] -= take; vol += take }
  if (vol < .6) return; p.hot = performance.now();
  for (let k = 0; k < 7; k++) { const i = Math.round(c + dir * (5 + k)); if (i > 1 && i < h.length - 2) h[i] = Math.min(l.feed ? 9 : 16, h[i] + vol * .5 / 7) }
  if (calm.matches) return;
  for (let q = clamp(vol / 9 + Math.random(), 0, 3) | 0; q > 0 && bits.length < 260; q--) bits.push({ x: x + rand(-8, 8), y: l.box.top - rand(0, 9), vx: dir * Math.min(150, speed) * rand(.2, 1) + rand(-25, 25), vy: rand(-90, -15), r: rand(.9, 2.6), age: 0, life: rand(.6, 1.2) });
}
addEventListener('pointermove', e => {
  const dx = e.clientX - mouse.x, fresh = Math.abs(dx) > 400; mouse.x = e.clientX; mouse.y = e.clientY; if (fresh) return;
  mouse.vx = clamp(mouse.vx + dx * 6, -500, 500); if (busy || stage !== 'page') return;
  const b = hat.el.getBoundingClientRect(), over = mouse.x > b.left && mouse.x < b.right && mouse.y > b.top && mouse.y < b.bottom; if (over && !hat.over) hop(hat, 1.7); if (over) hat.tvx += dx * 26; hat.over = over;
  if (dx) for (const l of ledges) if (l.box?.width && mouse.y > l.box.top - (l.feed ? 10 : 18) && mouse.y < l.box.top + (l.reach || 10) && mouse.x > l.box.left - 8 && mouse.x < l.box.right + 8) {
    const n = Math.max(1, Math.ceil(Math.abs(dx) / 5)); for (let s = n - 1; s >= 0; s--) brush(l, mouse.x - dx * s / n, Math.sign(dx), Math.abs(dx) * 14);
  }
}, { passive: true });
root.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; hat.over = false });
function sweep(now) {
  if (!sweepAt) return; const k = (now - sweepAt) / 600;
  for (const l of ledges) if (!l.feed && l.box?.width) for (let q = Math.max(0, k - .06); q <= Math.min(1, k); q += .015) brush(l, l.box.left + l.box.width * q, 1, 130);
  if (k > 1.1) { sweepAt = 0; ledges.forEach(l => { if (!l.feed || !snowing) l.p.h.fill(0) }) }
}
$('snow').onclick = () => { snowing = !snowing; store.set('engaz-snow', snowing ? 'on' : 'off'); if (snowing) { ledges.forEach(l => { l.p.hot = 0 }); flakes = []; top_up(true) } else sweepAt = performance.now(); paint() };

/* ---------- 5 form ---------- */
const email = $('email'), pass = $('password'), valid = v => /^\S+@\S+\.\S{2,}$/.test(v.trim());
function setErr(id, msg) { const e = $(id + '-err'); e.innerHTML = msg ? '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-circle-alert"/></svg>' : ''; if (msg) e.append(msg); msg ? $(id).setAttribute('aria-invalid', 'true') : $(id).removeAttribute('aria-invalid') }
email.oninput = () => setErr('email'); pass.oninput = () => setErr('password');
email.onblur = () => { if (email.value.trim() && !valid(email.value)) setErr('email', t('eEmail')) };
$('eye').onclick = () => { const open = pass.type === 'password'; pass.type = open ? 'text' : 'password'; $('eye').setAttribute('aria-pressed', open); paint() };
$('form').onsubmit = async e => {
  e.preventDefault(); if (busy) return; const okE = valid(email.value), okP = !!pass.value;
  setErr('email', okE ? '' : t('eEmail')); setErr('password', okP ? '' : t('ePass'));
  if (!okE || !okP) { const f = $('form'); f.classList.remove('no'); void f.offsetWidth; f.classList.add('no'); (okE ? pass : email).focus(); return }
  busy = true; $('login').firstElementChild.textContent = t('busy'); document.activeElement.blur(); sweepAt = performance.now();
  /* PRODUCTION: await the real sign-in request here. On an error, set busy = false and show the message instead of calling turn(). */
  await new Promise(r => setTimeout(r, calm.matches ? 150 : 750)); turn();
};

/* 2026 rolls over to 2027 in the same digits as the opening, then the overview opens by itself */
const WAIT = 5; let leave = 0, later = [], year = null; // WAIT also sets the ring in books.css (.ready .run)
const yearRows = s => Array.from({ length: 10 }, (_, r) => [...s].map((d, i) => NUM[d][r].replaceAll('#', i === 3 ? '1' : '3')).join('..'));
function turn() {
  const box = $('year'), svg = box.querySelector('.nums'); $('count').textContent = WAIT; box.hidden = false; $('main').inert = true; root.classList.add('over'); stage = 'year'; box.focus({ preventScroll: true });
  const ready = () => { box.classList.add('ready'); const end = performance.now() + WAIT * 1000; leave = setInterval(() => { const s = Math.ceil((end - performance.now()) / 1000); $('count').textContent = Math.max(0, s); if (s <= 0) { clearInterval(leave); $('go').click() } }, 100) };
  if (calm.matches) { digits(svg, yearRows('2027'), () => 0, { bg: 0, still: true }); ready(); return }
  year = digits(svg, yearRows('2026'), (x, c, r, rnd) => 260 + (lang === 'ar' ? 1 - x / 884 : x / 884) * 620 + rnd() * 160, { bg: .4, end: 1100, loose: toSnow(svg) });
  later = [setTimeout(() => { // the last digit lets go and settles again as a 7
    year.stop(); const keep = year.cells.filter(c => c.lit && c.c < 27), six = yearRows('2026'), seven = yearRows('2027'), rows = six.map((row, r) => '.'.repeat(27) + [...row.slice(27)].map((k, i) => seven[r][27 + i] !== '.' ? '1' : k !== '.' ? 'x' : '.').join(''));
    const nodes = keep.map(c => (c.n.classList.remove('on'), c.n)); year = digits(svg, rows.map(r => r.replaceAll('x', '.')), (x, c, r, rnd) => 180 + r * 46 + rnd() * 160, { bg: 1, end: 1000, loose: cell => { if (six[cell.r][cell.c] !== '.') toSnow(svg)(cell) } });
    year.cells.forEach(c => { if (c.c < 27 || six[c.r][c.c] === '.' && !c.lit) { c.done = true; c.n.remove() } }); svg.append(...nodes);
  }, 1550), setTimeout(ready, 2500)];
}
$('go').onclick = () => { clearInterval(leave); store.set('engaz-books-lang', lang) };
function reset() { clearInterval(leave); later.forEach(clearTimeout); year?.stop(); $('year').hidden = true; $('year').classList.remove('ready'); root.classList.remove('over'); stage = 'page'; $('main').inert = false; pass.value = ''; busy = false; ledges.forEach(l => { l.p.key = '' }); paint(); email.focus() }
$('back').onclick = reset; addEventListener('pageshow', e => { if (e.persisted && busy) reset() }); // browser Back returns to a clean form

addEventListener('resize', size); paint(); size(); requestAnimationFrame(frame); if (stage === 'intro') opening();
}
