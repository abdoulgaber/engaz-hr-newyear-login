/* Engaz Books New Year overview. No dependencies; hat.js must load first. All names and numbers are made up.
   1 snowfall  2 snow on the user card  3 hat  4 copy  5 chart  6 page */
{
const $ = id => document.getElementById(id), root = document.documentElement, all = s => [...document.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } };
const mouse = { x: -999, y: -999 };
let snowing = !calm.matches && store.get('engaz-snow') !== 'off', lang = store.get('engaz-books-lang') === 'en' ? 'en' : 'ar', clock = rand(0, 99), last = 0;

/* ---------- 1 snowfall: same idea as <Snowfall count duration paused> in the reference component ----------
   count    how many flakes
   duration seconds an average flake takes to cross the area
   color    flake colour; alpha(y) can fade flakes by height, 0 top to 1 bottom */
class Snowfall {
  constructor(canvas, { count = 57, duration = 7, color = '#fff', size = [1, 2.8], stars = 0, quiet = null, alpha = () => 1 }) {
    Object.assign(this, { canvas, duration, color, alpha, quiet, c: canvas.getContext('2d'), w: 0, h: 0, fade: snowing ? 1 : 0 });
    this.flakes = Array.from({ length: count }, (_, i) => {
      const z = Math.random(), star = i < stars;
      return { star, z, u: Math.random(), t: Math.random(), r: star ? 5 + z * 4 : size[0] + z * (size[1] - size[0]), speed: .7 + z * .6, sway: rand(4, 12), p: rand(0, 6.3), dx: 0, o: star ? .9 : .45 + z * .55 };
    });
  }
  fit() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (w === this.w && h === this.h) return;
    const d = Math.min(devicePixelRatio || 1, 2); this.w = w; this.h = h; this.canvas.width = w * d; this.canvas.height = h * d; this.c.setTransform(d, 0, 0, d, 0, 0);
  }
  step(dt) {
    this.fade = clamp(this.fade + (snowing ? dt : -dt) * 1.6, 0, 1);
    this.fit(); const { c, w, h } = this; c.clearRect(0, 0, w, h); if (!this.fade || !h) return;
    const b = this.canvas.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return;
    const q = this.quiet?.getBoundingClientRect(), ql = q && q.left - b.left, qr = q && q.right - b.left; // flakes dim around this element so its text stays clear
    const mx = mouse.x - b.left, my = mouse.y - b.top;
    c.fillStyle = c.strokeStyle = this.color; c.lineCap = 'round';
    for (const f of this.flakes) {
      f.t += dt * f.speed / this.duration; if (f.t > 1) { f.t = 0; f.u = Math.random(); f.dx = 0 }
      const y = f.t * (h + 24) - 12; let x = f.u * w + Math.sin(clock * .9 + f.p) * f.sway + f.dx;
      const d = Math.hypot(x - mx, y - my); if (d < 60) f.dx += (x - mx) / (d || 1) * (1 - d / 60) * 130 * dt; // the cursor nudges flakes aside
      const hush = q ? clamp(Math.max(ql - x, x - qr) / 40, f.star ? 0 : .16, 1) : 1;
      c.globalAlpha = f.o * hush * this.alpha(clamp(y / h, 0, 1)) * this.fade;
      if (!f.star) { c.beginPath(); c.arc(x, y, f.r, 0, 6.3); c.fill(); continue }
      c.save(); c.translate(x, y); c.rotate(f.p + clock * .15); c.lineWidth = 1.2; c.beginPath();
      for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.moveTo(0, 0); c.lineTo(0, f.r); c.moveTo(-f.r * .26, f.r * .9); c.lineTo(0, f.r * .62); c.lineTo(f.r * .26, f.r * .9) }
      c.stroke(); c.restore();
    }
    c.globalAlpha = 1;
  }
}
const falls = [
  new Snowfall($('banner-snow'), { count: 57, duration: 7, stars: 8, quiet: document.querySelector('.say h2') }),
  new Snowfall($('menu-snow'), { count: 57, duration: 11, color: '#9db9fb', stars: 9, alpha: y => y < .4 ? 0 : Math.min(1, (y - .4) * 1.8) }), // starts part way down and gathers towards the user card
];

/* ---------- 2 snow that settles on the top of the user card in the side menu and brushes away ---------- */
const COL = 2, FLOOR = 44, pile = { cv: $('pile'), c: $('pile').getContext('2d'), w: 0, h: [], want: [], hot: 0 };
function pileFit() {
  const w = pile.cv.clientWidth; if (w === pile.w) return; const d = Math.min(devicePixelRatio || 1, 2), p = rand(0, 6), q = rand(0, 6);
  pile.w = w; pile.cv.width = w * d; pile.cv.height = FLOOR * d; pile.c.setTransform(d, 0, 0, d, 0, 0);
  pile.want = Array.from({ length: Math.round(w / COL) + 1 }, (_, i) => { const x = i * COL, u = x / w; return 13 + 11 * (2 * u - .9) ** 2 + 2.6 * Math.sin(x / 31 + p) + 1.1 * Math.sin(x / 12 + q) }); // higher at the sides
  pile.h = pile.want.map(v => snowing || calm.matches ? v : 0);
}
function pileStep(dt) {
  pileFit(); const { c, h, want } = pile, n = h.length, wet = performance.now() - pile.hot;
  if (wet < 1500) for (let i = 1; i < n; i++) { const d = h[i] - h[i - 1], over = Math.abs(d) - 1.9; if (over > 0) { const m = Math.sign(d) * over * .22; h[i] -= m; h[i - 1] += m } }
  if (snowing && wet > 2500) for (let i = 0; i < n; i++) h[i] += clamp(want[i] - h[i], -2.4 * dt, 1.6 * dt);
  if (!snowing && !calm.matches) for (let i = 0; i < n; i++) h[i] = Math.max(0, h[i] - 30 * dt); // melts when snow is turned off
  c.clearRect(0, 0, pile.w, FLOOR);
  for (let i = 0; i < n;) {
    if (h[i] < .8) { i++; continue } const s = i; while (i < n && h[i] >= .8) i++; const e = i - 1; if (e - s < 4) continue;
    const up = [], dn = [];
    for (let j = s; j <= e; j++) {
      const g = Math.min(s ? j - s : 99, e < n - 1 ? e - j : 99) * COL, k = g >= 6 ? 1 : Math.sqrt(1 - (1 - g / 6) ** 2);
      up.push([j * COL, FLOOR - h[j] * k]); dn.push([j * COL, FLOOR + 3]);
    }
    const trace = dy => { c.beginPath(); up.forEach(([x, y], q) => q ? c.lineTo(x, y + dy) : c.moveTo(x, y + dy)); for (let q = dn.length - 1; q >= 0; q--) c.lineTo(dn[q][0], dn[q][1] + dy); c.closePath() };
    c.save(); trace(0); c.fillStyle = '#d5e2ff'; c.fill(); c.clip(); trace(-3.2); c.fillStyle = '#fff'; c.fill(); c.restore();
    trace(0); c.strokeStyle = '#8fb0f8'; c.lineWidth = 1.3; c.lineJoin = 'round'; c.stroke();
  }
}
function brush(x, dir, box) {
  const at = x / COL, h = pile.h; let vol = 0;
  for (let i = Math.max(0, Math.ceil(at - 5)); i < Math.min(h.length, at + 5); i++) { const take = h[i] * (1 - Math.abs(i - at) / 8); h[i] -= take; vol += take }
  if (vol < .6) return; pile.hot = performance.now();
  for (let k = 0; k < 7; k++) { const i = Math.round(at + dir * (5 + k)); if (i > 1 && i < h.length - 2) h[i] = Math.min(34, h[i] + vol * .5 / 7) }
  if (!calm.matches) for (let q = clamp(vol / 9 + Math.random(), 0, 3) | 0; q > 0 && bits.length < 200; q--) bits.push({ x: box.left + x + rand(-8, 8), y: box.bottom - rand(4, 26), vx: dir * rand(10, 110), vy: rand(-90, -15), r: rand(.9, 2.6), age: 0, life: rand(.6, 1.2) });
}

/* powder is drawn on one full-page canvas that only draws while some is flying */
const front = $('front'), fx = front.getContext('2d'); let bits = [], dirty = false;
function size() { const d = Math.min(devicePixelRatio || 1, 2); front.width = innerWidth * d; front.height = innerHeight * d; fx.setTransform(d, 0, 0, d, 0, 0) }
function drawBits(dt) {
  if (!bits.length && !dirty) return; fx.clearRect(0, 0, innerWidth, innerHeight); dirty = bits.length > 0;
  bits = bits.filter(b => (b.age += dt) < b.life); fx.lineWidth = 1; fx.strokeStyle = '#8fb0f8';
  for (const b of bits) {
    b.vx *= 1 - dt * 2.2; b.vy = Math.min(150, b.vy + 420 * dt); b.x += b.vx * dt; b.y += b.vy * dt; const k = Math.min(1, (b.life - b.age) * 3), r = b.r * k; if (r < .4) continue;
    fx.fillStyle = '#fff'; fx.beginPath(); fx.arc(b.x, b.y, r, 0, 6.3); fx.fill(); fx.stroke()
  }
}

/* ---------- 3 hat ---------- */
const { logoHat: hat, hop, hatStep } = EngazHat; if (!calm.matches) hat.up = -300;
$('hit').onclick = () => { hop(hat, 2.4); if (calm.matches) return; const b = hat.el.getBoundingClientRect(); for (let i = 0; i < 18; i++) bits.push({ x: rand(b.left, b.right), y: rand(b.top, b.bottom), vx: rand(-90, 90), vy: rand(-90, -20), r: rand(1, 2.4), age: 0, life: rand(.8, 1.4) }) }; // a click shakes a little snow off
addEventListener('pointermove', e => {
  const dx = e.clientX - mouse.x, fresh = Math.abs(dx) > 400; mouse.x = e.clientX; mouse.y = e.clientY; if (fresh) return;
  const b = hat.el.getBoundingClientRect(), over = mouse.x > b.left && mouse.x < b.right && mouse.y > b.top && mouse.y < b.bottom;
  if (over && !hat.over) hop(hat, 1.7); if (over) hat.tvx += dx * 26; hat.over = over;
  const p = pile.cv.getBoundingClientRect(); if (!dx || mouse.y < p.top + 8 || mouse.y > p.bottom + 4 || mouse.x < p.left - 8 || mouse.x > p.right + 8) return;
  const n = Math.max(1, Math.ceil(Math.abs(dx) / 5)); for (let s = n - 1; s >= 0; s--) brush(mouse.x - p.left - dx * s / n, Math.sign(dx), p);
}, { passive: true });
addEventListener('pointerdown', e => { mouse.x = e.clientX; mouse.y = e.clientY });
root.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; hat.over = false });
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.034, (now - last) / 1000 || .016); last = now; if (document.hidden) return;
  clock += dt; falls.forEach(f => f.step(dt)); pileStep(dt); drawBits(dt); if (!calm.matches) hatStep(hat, dt, clock);
}

/* ---------- 4 copy: [Arabic, English], wording from the live product where it exists ---------- */
const T = {
  overview: ['نظرة عامة', 'Overview'], lead: ['كل تفاصيلك المالية، في صورة واحدة.', 'All your financial details, in one view.'], ws: ['مساحة العمل', 'Workspace'], company: ['شركة الوساطة التجريبية', 'Demo Brokerage Co.'], menu: ['القائمة الرئيسية', 'Main menu'],
  g_claims: ['المطالبات والتحصيل', 'Claims and collection'], deals: ['الصفقات', 'Deals'], claims: ['مطالبات الشركة', 'Company claims'], cheques: ['متابعة الشيكات', 'Cheque tracking'], g_comm: ['العمولات والمستحقات', 'Commissions and dues'], team: ['عمولات الفريق', 'Team commissions'], incentives: ['الحوافز', 'Incentives'], cashback: ['الكاش باك', 'Cashback'],
  g_fin: ['الإدارة المالية', 'Financial management'], invoices: ['الفواتير والضرائب', 'Invoices and taxes'], expenses: ['المصروفات', 'Expenses'], banks: ['البنوك والخزن', 'Banks and safes'], personal: ['الذمم والحسابات الشخصية', 'Personal accounts'], accounting: ['المحاسبة', 'Accounting'], reports: ['التقارير', 'Reports'], g_data: ['البيانات والإعدادات', 'Data and settings'], settings: ['الإعدادات', 'Settings'],
  me: ['عمر حسن', 'Omar Hassan'], initial: ['ع', 'O'], role: ['مدير النظام', 'System administrator'], logout: ['تسجيل الخروج', 'Log out'], online: ['متصل بقاعدة البيانات', 'Database connected'], snow: ['تساقط الثلج', 'Falling snow'], notif: ['الإشعارات', 'Notifications'], openmenu: ['فتح القائمة', 'Open menu'], fold: ['طي القائمة', 'Collapse menu'], unfold: ['توسيع القائمة', 'Expand menu'],
  due: ['7 مطالبات محتاجة متابعة النهارده', '7 claims need follow-up today'], newclaim: ['مطالبة جديدة', 'New claim'], b1: ['سنة جديدة، ودفاتر على نضافة.', 'New year, clean books.'], b2: ['كل سنة وأنتم طيبين من فريق إنجاز.', 'Happy 2027 from the Engaz team.'], hide: ['إخفاء اللافتة', 'Hide this banner'],
  egp: ['ج.م', 'EGP'], rev: ['إيرادات شركتي', 'My company revenue'], rev2: ['أصل العمولة دون VAT', 'Base commission excluding VAT'], gross: ['الربح الإجمالي', 'Gross profit'], gross2: ['بعد عمولات الفريق ومساهمة الشركة', 'After team commissions and cashback'], net: ['الربح الصافي', 'Net profit'], margin: ['هامش الربح 47%', 'Profit margin 47%'], net2: ['من كل 100 ج.م إيراد بيفضل 47 ج.م', 'EGP 47 kept from every EGP 100'], avail: ['إجمالي الرصيد المتاح', 'Total available balance'], avail2: ['الرصيد الحالي في 3 حسابات', 'Current balance in 3 accounts'],
  pl: ['من الإيرادات للربح الصافي', 'From revenue to net profit'], pl2: ['سنة 2026 · نسبة كل بند من الإيرادات', '2026 · each line as a share of revenue'], p1: ['إيرادات الشركة', 'Company revenue'], p2: ['عمولات الفريق', 'Team commissions'], p3: ['مساهمة الكاش باك', 'Cashback contribution'], p4: ['المصروفات', 'Expenses'],
  liq: ['السيولة', 'Liquidity'], liq2: ['الرصيد الحالي للحسابات', 'Current account balances'], total: ['إجمالي الرصيد المتاح', 'Total available balance'], a1: ['الحساب البنكي الرئيسي', 'Main bank account'], a2: ['حساب التحصيل', 'Collection account'], a3: ['الخزنة', 'Safe'], ofliq: ['من السيولة', 'of liquidity'],
  coll: ['التحصيل', 'Collection'], coll2: ['شهر بشهر · سنة 2026 · بالألف ج.م', 'Monthly · 2026 · EGP thousands'], collected: ['تم التحصيل', 'Collected'], not: ['لم يتم التحصيل', 'Not collected'], month: ['الشهر', 'Month'], tclaims: ['إجمالي مبالغ المطالبات', 'Total claim amounts'], f1: ['إجمالي المحصل', 'Total collected'], f2: ['لم يستحق بعد', 'Not yet due'], f3: ['متأخر', 'Overdue'],
  latest: ['آخر المطالبات', 'Latest claims'], latest2: ['آخر 5 مطالبات مسجلة', 'The last 5 claims recorded'], all: ['عرض الكل', 'View all'], view: ['عرض', 'View'], t1: ['المطالبة / العميل', 'Claim / customer'], t2: ['المطور / المشروع', 'Developer / project'], t3: ['صافي المطالبة', 'Net claim'], t4: ['المتابعة القادمة', 'Next follow-up'], t5: ['الحالة', 'Status'], t6: ['إجراءات', 'Actions'],
  approved: ['معتمدة', 'Approved'], overdue: ['متأخرة', 'Overdue'], invoice: ['تحتاج فاتورة', 'Needs invoice'], c1: ['منى رأفت', 'Mona Raafat'], c2: ['خالد نصر', 'Khaled Nasr'], c3: ['ندى شوقي', 'Nada Shawky'], c4: ['يوسف حلمي', 'Youssef Helmy'], c5: ['سارة منير', 'Sara Mounir'],
  d1: ['الأفق للتطوير · أفق ريزيدنس', 'Al-Ufuq · Afaq Residence'], d2: ['نسيم للتطوير · نسيم جاردنز', 'Naseem · Naseem Gardens'], d3: ['ضفاف العقارية · ضفاف هايتس', 'Difaf · Difaf Heights'], d4: ['مدار للتطوير · مدار بارك', 'Madar · Madar Park']
};
const t = k => T[k][lang === 'ar' ? 0 : 1];
function paint() {
  root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  all('[data-t]').forEach(e => { e.textContent = t(e.dataset.t) });
  const mini = root.classList.contains('mini');
  all('[data-l]').forEach(e => { const v = t(e.id === 'fold' && mini ? 'unfold' : e.dataset.l) + (e.dataset.n ? ' ' + e.dataset.n : ''); e.setAttribute('aria-label', v); if (e.matches('.icon,nav a')) e.title = v });
  const day = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); all('[data-d]').forEach(e => { e.textContent = day.format(new Date(e.dataset.d + 'T12:00')) });
  document.querySelector('.full').src = `assets/logo-full${lang === 'ar' ? '-rtl' : ''}.svg`;
  const right = lang === 'ar' && !mini; document.querySelector('.seat').setAttribute('transform', `translate(${right ? 1046 : 142} 62) rotate(-6) scale(${right ? .66 : .72}) translate(-400 -330)`);
  $('lang-w').textContent = lang === 'ar' ? 'English' : 'العربية'; $('lang-w').lang = lang === 'ar' ? 'en' : 'ar'; $('lang').setAttribute('aria-label', $('lang-w').textContent); $('snow').setAttribute('aria-pressed', snowing); chart();
}

/* ---------- 5 chart. PRODUCTION: replace DATA with the real months, in thousands ---------- */
const DATA = [[148, 40], [172, 38], [165, 52], [204, 44], [189, 61], [231, 58], [218, 72], [246, 90], [262, 104], [255, 148], [281, 186], [278.36, 242.44]];
function chart() {
  const box = $('plot'), w = box.clientWidth, h = box.clientHeight, ar = lang === 'ar'; if (!w) return;
  const top = 300, base = h - 24, gut = 34, step = (w - gut) / 12, bw = Math.min(14, step * .28), Y = v => base - v / top * (base - 8), name = new Intl.DateTimeFormat(ar ? 'ar-EG' : 'en-GB', { month: 'short' }), full = new Intl.DateTimeFormat(ar ? 'ar-EG' : 'en-GB', { month: 'long' }), month = i => new Date(2026, i, 15);
  const at = i => ar ? w - gut - (i + .5) * step : gut + (i + .5) * step, bar = (x, v, c) => { const y = Y(v), r = Math.min(4, bw / 2); return `<path fill="var(--${c})" d="M${x} ${base}V${y + r}q0-${r} ${r}-${r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${base}Z"/>` };
  let s = ''; for (const v of [0, 100, 200, 300]) s += `<line class="${v ? '' : 'z'}" x1="${ar ? 0 : gut}" x2="${ar ? w - gut : w}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${ar ? w : 0}" y="${Y(v) + 4}" style="text-anchor:${ar ? 'end' : 'start'};direction:ltr">${v}</text>`;
  DATA.forEach(([a, b], i) => { const x = at(i), first = ar ? x + 1 : x - bw - 1, second = ar ? x - bw - 1 : x + 1; s += `<g data-i="${i}"><rect class="hv" x="${x - step / 2}" y="0" width="${step}" height="${base}" rx="6"/>${bar(first, a, 'd1')}${bar(second, b, 'd2')}<text class="${i % 2 ? 'alt' : ''}" x="${x}" y="${h - 4}" text-anchor="middle">${name.format(month(i))}</text></g>` });
  box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg><div class="tip" hidden></div>`; const tip = box.lastElementChild, line = (k, v) => `<div><span>${t(k)}</span><span class="num">${v}</span></div>`;
  box.onpointermove = e => { const g = e.target.closest('g'); if (!g) { tip.hidden = true; return } const i = +g.dataset.i; tip.innerHTML = `<b>${full.format(month(i))}</b>` + line('collected', DATA[i][0]) + line('not', DATA[i][1]); tip.hidden = false; tip.style.left = clamp(at(i), 80, w - 80) + 'px' }; box.onpointerleave = () => { tip.hidden = true };
  $('data').innerHTML = `<table><caption>${t('coll')} · ${t('coll2')}</caption><tr><th>${t('month')}</th><th>${t('collected')}</th><th>${t('not')}</th></tr>${DATA.map(([a, b], i) => `<tr><th>${full.format(month(i))}</th><td>${a}</td><td>${b}</td></tr>`).join('')}</table>`; // the same numbers for screen readers
}

/* ---------- 6 page ---------- */
$('snow').onclick = () => { snowing = !snowing; pile.hot = 0; store.set('engaz-snow', snowing ? 'on' : 'off'); $('snow').setAttribute('aria-pressed', snowing) };
$('lang').onclick = () => { lang = lang === 'en' ? 'ar' : 'en'; store.set('engaz-books-lang', lang); paint() };
$('close').onclick = () => { const b = $('banner'); b.classList.add('gone'); $('close').blur(); setTimeout(() => { b.hidden = true }, calm.matches ? 0 : 450) }; // PRODUCTION: remember this per person; here a page reload brings it back
all('.grp').forEach(b => { b.onclick = () => { const open = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', open); $(b.getAttribute('aria-controls')).hidden = !open } });
const drawer = open => { document.body.classList.toggle('open', open); open ? $('menu').querySelector('.ws').focus() : $('burger').focus() };
$('burger').onclick = () => drawer(true); $('scrim').onclick = () => drawer(false); addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('open')) drawer(false) });
$('fold').onclick = () => { const mini = root.classList.toggle('mini'); $('fold').setAttribute('aria-expanded', !mini); if (mini) all('nav ul').forEach(u => { u.hidden = false }), all('.grp').forEach(b => b.setAttribute('aria-expanded', true)); paint() };
addEventListener('click', e => { if (e.target.closest('a[href="#"]')) e.preventDefault() });
new ResizeObserver(chart).observe($('plot'));
addEventListener('resize', size); size(); paint(); requestAnimationFrame(frame);
}
