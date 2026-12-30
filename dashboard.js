/* Engaz HR New Year dashboard. No dependencies; hat.js must load first.
   1 snowfall  2 snow on the help button  3 hat  4 page  5 Arabic */
{
const $ = id => document.getElementById(id), root = document.documentElement;
const rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } };
const mouse = { x: -999, y: -999 };
let snowing = !calm.matches && store.get('engaz-snow') !== 'off', lang = store.get('engaz-lang') === 'ar' ? 'ar' : 'en', clock = rand(0, 99), last = 0;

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
  new Snowfall($('banner-snow'), { count: 57, duration: 7, stars: 7, quiet: document.querySelector('.say h2') }),
  new Snowfall($('menu-snow'), { count: 57, duration: 11, color: '#8fdcc4', alpha: y => y < .35 ? 0 : Math.min(1, (y - .35) * 1.8) }), // starts half way down and gathers towards the button
  new Snowfall($('help-snow'), { count: 18, duration: 3.2, size: [.8, 1.9], alpha: () => .6 })
];

/* ---------- 2 snow that settles on the help button and brushes off ---------- */
const COL = 2, pile = { cv: $('help-pile'), c: $('help-pile').getContext('2d'), w: 0, h: [], want: [], drip: [], hot: 0 };
const PATCHES = [[0, .3, 11], [.45, .57, 5], [.7, 1, 13]], TOP = 20; // from, to, height in px
function pileFit() {
  const w = pile.cv.clientWidth; if (w === pile.w) return; const d = Math.min(devicePixelRatio || 1, 2);
  pile.w = w; pile.cv.width = w * d; pile.cv.height = 44 * d; pile.c.setTransform(d, 0, 0, d, 0, 0);
  const n = Math.round(w / COL) + 1; pile.want = new Array(n).fill(0); pile.drip = new Array(n).fill(1.2);
  for (const [a, b, max] of PATCHES) {
    const s = Math.max(2, a * (n - 1)), e = Math.min(n - 3, b * (n - 1)), p = rand(0, 6), q = rand(0, 6), lean = rand(.38, .62);
    for (let i = Math.ceil(s); i <= e; i++) { const u = (i - s) / (e - s), x = (i - s) * COL; pile.want[i] = Math.max(2.4, Math.min(max, w / 14) * Math.sin(Math.PI * u ** (Math.log(.5) / Math.log(lean))) ** .5 * (.74 + .16 * Math.sin(x / 9 + p) + .1 * Math.sin(x / 4.3 + q))) }
    const c = rand(s + 6, e - 6), k = rand(2.4, 5); for (let i = Math.ceil(s); i <= e; i++) pile.drip[i] += k * Math.exp(-(((i - c) / 2.2) ** 2));
  }
  pile.h = pile.want.map(v => snowing || calm.matches ? v : 0);
}
function pileStep(dt) {
  pileFit(); const { c, h, want, drip } = pile, n = h.length, wet = performance.now() - pile.hot;
  if (wet < 1500) for (let i = 1; i < n; i++) { const d = h[i] - h[i - 1], over = Math.abs(d) - 1.9; if (over > 0) { const m = Math.sign(d) * over * .22; h[i] -= m; h[i - 1] += m } }
  if (snowing && wet > 2500) for (let i = 0; i < n; i++) h[i] += clamp(want[i] - h[i], -2.4 * dt, .7 * dt);
  if (!snowing && !calm.matches) for (let i = 0; i < n; i++) h[i] = Math.max(0, h[i] - 14 * dt); // melts when snow is turned off
  c.clearRect(0, 0, pile.w, 44);
  for (let i = 0; i < n;) {
    if (h[i] < .8) { i++; continue } const s = i; while (i < n && h[i] >= .8) i++; const e = i - 1; if (e - s < 4) continue;
    const up = [], dn = [];
    for (let j = s; j <= e; j++) {
      const g = Math.min(j - s, e - j) * COL, k = g >= 6 ? 1 : Math.sqrt(1 - (1 - g / 6) ** 2), t = Math.min(j, n - 1 - j) * COL, R = 14, y = TOP + (t < R ? R - Math.sqrt(R * R - (R - t) ** 2) : 0); // hugs the rounded corner
      up.push([j * COL, y - h[j] * k]); dn.push([j * COL, y + 1 + drip[j] * k * Math.min(1, h[j] / 5)]);
    }
    const trace = dy => { c.beginPath(); up.forEach(([x, y], q) => q ? c.lineTo(x, y + dy) : c.moveTo(x, y + dy)); for (let q = dn.length - 1; q >= 0; q--) c.lineTo(dn[q][0], dn[q][1] + dy); c.closePath() };
    c.save(); trace(0); c.fillStyle = '#e3f5ef'; c.fill(); c.clip(); trace(-3.2); c.fillStyle = '#fff'; c.fill(); c.restore();
    trace(0); c.strokeStyle = '#7cc8b3'; c.lineWidth = 1.3; c.lineJoin = 'round'; c.stroke();
  }
}
function brush(x, dir, box) {
  const at = x / COL, h = pile.h; let vol = 0;
  for (let i = Math.max(0, Math.ceil(at - 5)); i < Math.min(h.length, at + 5); i++) { const take = h[i] * (1 - Math.abs(i - at) / 8); h[i] -= take; vol += take }
  if (vol < .6) return; pile.hot = performance.now();
  for (let k = 0; k < 7; k++) { const i = Math.round(at + dir * (5 + k)); if (i > 1 && i < h.length - 2) h[i] = Math.min(15, h[i] + vol * .5 / 7) }
  if (!calm.matches) for (let q = clamp(vol / 9 + Math.random(), 0, 3) | 0; q > 0 && bits.length < 200; q--) bits.push({ x: box.left + x + rand(-8, 8), y: box.top + TOP - rand(0, 9), vx: dir * rand(10, 110), vy: rand(-90, -15), r: rand(.9, 2.6), age: 0, life: rand(.6, 1.2) });
}

/* powder and confetti share one full-page canvas that only draws while something is flying */
const front = $('front'), fx = front.getContext('2d'); let bits = [], dirty = false;
function size() { const d = Math.min(devicePixelRatio || 1, 2); front.width = innerWidth * d; front.height = innerHeight * d; fx.setTransform(d, 0, 0, d, 0, 0) }
function drawBits(dt) {
  if (!bits.length && !dirty) return; fx.clearRect(0, 0, innerWidth, innerHeight); dirty = bits.length > 0;
  bits = bits.filter(b => (b.age += dt) < b.life); fx.lineWidth = 1; fx.strokeStyle = '#7cc8b3';
  for (const b of bits) {
    b.vx *= 1 - dt * 2.2; b.vy = Math.min(150, b.vy + 420 * dt); b.x += b.vx * dt; b.y += b.vy * dt; const k = Math.min(1, (b.life - b.age) * 3), r = b.r * k; if (r < .4) continue;
    if (b.c) { fx.save(); fx.translate(b.x, b.y); fx.rotate(b.a + b.age * 7); fx.fillStyle = b.c; fx.fillRect(-r, -r / 2, r * 2, r); fx.restore() }
    else { fx.fillStyle = '#fff'; fx.beginPath(); fx.arc(b.x, b.y, r, 0, 6.3); fx.fill(); fx.stroke() }
  }
}

/* ---------- 3 hat ---------- */
const { hats: [hat], hop, hatStep } = EngazHat;
if (!calm.matches) hat.up = -260;
$('hat-hit').onclick = () => {
  hop(hat, 2.2); if (calm.matches) return; const b = hat.el.getBoundingClientRect();
  for (let i = 0; i < 26; i++) bits.push({ x: b.left + b.width * .35, y: b.top + 4, vx: rand(-60, 240), vy: rand(-160, -40), r: rand(1.8, 3.2), age: 0, life: rand(.9, 1.6), c: ['#f6b93b', '#029873', '#21CFA9', '#ffe08a'][i % 4], a: rand(0, 6) });
};
addEventListener('pointermove', e => {
  const dx = e.clientX - mouse.x, fresh = Math.abs(dx) > 400; mouse.x = e.clientX; mouse.y = e.clientY; if (fresh) return;
  const b = hat.el.getBoundingClientRect(), over = mouse.x > b.left && mouse.x < b.right && mouse.y > b.top && mouse.y < b.bottom;
  if (over && !hat.over) hop(hat, 1.6); if (over) hat.tvx += dx * 26; hat.over = over;
  const p = pile.cv.getBoundingClientRect(); if (!dx || mouse.y < p.top || mouse.y > p.bottom || mouse.x < p.left - 8 || mouse.x > p.right + 8) return;
  const n = Math.max(1, Math.ceil(Math.abs(dx) / 5)); for (let s = n - 1; s >= 0; s--) brush(mouse.x - p.left - dx * s / n, Math.sign(dx), p);
}, { passive: true });
addEventListener('pointerdown', e => { mouse.x = e.clientX; mouse.y = e.clientY });
root.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; hat.over = false });

function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.034, (now - last) / 1000 || .016); last = now; if (document.hidden) return;
  clock += dt; falls.forEach(f => f.step(dt)); pileStep(dt); drawBits(dt); if (!calm.matches) hatStep(hat, dt, clock);
}

/* ---------- 4 page ---------- */
$('toggle').onclick = () => { snowing = !snowing; pile.hot = 0; store.set('engaz-snow', snowing ? 'on' : 'off'); $('toggle').setAttribute('aria-pressed', snowing) };
$('close').onclick = () => { const b = $('banner'); b.classList.add('gone'); $('close').blur(); setTimeout(() => { b.hidden = true }, calm.matches ? 0 : 450) }; // PRODUCTION: remember this per person; here a page reload brings it back
$('refresh').onclick = () => { const b = $('refresh'); b.classList.remove('spin'); void b.offsetWidth; b.classList.add('spin'); $('updated').dataset.en = 'Last updated: just now'; paint() };
const small = matchMedia('(max-width:1023px)');
const drawer = open => { document.body.classList.toggle('open', open); (open ? $('fold') : $('burger')).focus() };
$('burger').onclick = () => drawer(true); $('scrim').onclick = () => drawer(false);
$('fold').onclick = () => { if (small.matches) return drawer(false); const mini = root.classList.toggle('mini'); $('fold').setAttribute('aria-expanded', !mini); paint() };
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (document.body.classList.contains('open')) drawer(false); document.querySelector('.who').open = false });
addEventListener('click', e => { if (e.target.closest('a[href="#"]')) e.preventDefault(); const w = document.querySelector('.who'); if (!w.contains(e.target)) w.open = false });
$('lang').onclick = () => { lang = lang === 'en' ? 'ar' : 'en'; store.set('engaz-lang', lang); paint() };

/* ---------- 5 Arabic: looked up by the English text, so the markup stays readable ---------- */
const AR = {
  'System': 'النظام', 'Dashboard': 'لوحة التحكم', 'Requests': 'الطلبات', 'Attendance Management': 'إدارة الحضور', 'Employees': 'الموظفون', 'Employee Management': 'إدارة الموظفين', 'Organization Chart': 'الهيكل التنظيمي', 'Company': 'الشركة', 'Policies': 'السياسات', 'Vacations & Holidays': 'الإجازات والعطلات', 'Announcements': 'الإعلانات', 'Recruitment': 'التوظيف', 'Reports': 'التقارير', 'Imports & Exports': 'الاستيراد والتصدير', 'System Preferences': 'إعدادات النظام',
  'Need Help?': 'مساعدة؟', 'Speak up!': 'تواصل معنا!', 'Need Help? Speak up!': 'مساعدة؟ تواصل معنا!', 'Created by': 'صُنع بواسطة', 'Engaz | Egypt': 'إنجاز | مصر', 'Administrator': 'المسؤول', 'Log out': 'تسجيل الخروج', 'Welcome back, Administrator': 'أهلاً بعودتك', 'Last updated: 4 hours ago': 'آخر تحديث: قبل 4 ساعات', 'Last updated: just now': 'آخر تحديث: الآن', 'Refresh': 'تحديث', 'Add Employee': 'إضافة موظف',
  'New Year 2027': 'عام 2027 الجديد', 'Forward together.': 'معًا إلى الأمام.', 'Working today': 'يعملون اليوم', '12 Out of Office': '12 خارج المكتب', 'Pending Requests': 'طلبات معلّقة', 'from 32 employees': 'من 32 موظفًا', 'Late Check-ins Today': 'المتأخرون اليوم', 'View': 'عرض', 'Payroll Review': 'مراجعة الرواتب', 'Cycle Ends in 3 Days': 'تنتهي الدورة خلال 3 أيام',
  'Your Time Off Balance': 'رصيد إجازاتك', 'Request Leave': 'طلب إجازة', 'Annual Vacations': 'إجازة سنوية', 'Casual Leave': 'إجازة عارضة', 'Excuse Hours': 'ساعات الاستئذان', 'Early Leave': 'انصراف مبكر', 'Late arrival': 'وصول متأخر', 'Maternity Leave': 'إجازة وضع', 'Hajj Leave': 'إجازة حج', 'Not Applicable': 'لا ينطبق', 'View All': 'عرض الكل', 'Add': 'إضافة', 'New': 'جديد', 'Department': 'القسم', 'Branch': 'الفرع', '28 Dec 2026 - 09:30 AM': '28 ديسمبر 2026 - 09:30 ص', 'Urgent system update required!': 'مطلوب تحديث عاجل للنظام!', 'Attention all personnel! A critical system update is scheduled for tonight at 12:00 AM PST.': 'إلى جميع الموظفين: سيتم إجراء تحديث مهم للنظام الليلة الساعة 12:00 صباحًا.',
  'Attendance Analytics': 'تحليلات الحضور', 'All Departments': 'كل الأقسام', 'Design': 'التصميم', 'Engineering': 'الهندسة', 'Week': 'أسبوع', 'Month': 'شهر', 'Year': 'سنة', 'On Time — 75%': 'في الموعد — 75%', 'Arriving Late — 12%': 'متأخر — 12%', 'Early Departure — 5%': 'انصراف مبكر — 5%', 'Rank': 'الترتيب', 'Employee Name': 'اسم الموظف', 'Behavior': 'السلوك', 'Times': 'المرات', 'Late Check-in': 'حضور متأخر', 'Absent': 'غائب', '3 times': '3 مرات', '2 times': 'مرتان', '1 time': 'مرة',
  'Recruitment Overview': 'نظرة على التوظيف', 'New Candidates Applied': 'مرشحون جدد', 'Active Job Posts': 'وظائف منشورة', '4 departments': '4 أقسام', 'Upcoming Interviews': 'المقابلات القادمة', 'Next: Tomorrow, 10:00 AM': 'التالية: غدًا 10:00 ص', 'Empty Vacancies': 'وظائف شاغرة', 'Out of Office Today': 'خارج المكتب اليوم', 'Sick': 'مرضية', 'Annual': 'سنوية', 'Casual': 'عارضة', 'Maternity': 'وضع', 'Upcoming Birthdays': 'أعياد الميلاد القادمة', 'Today': 'اليوم', 'January 14': '14 يناير', 'January 23': '23 يناير', 'February 12': '12 فبراير', 'February 23': '23 فبراير',
  'UI Designer': 'مصمم واجهات', 'DevOps Eng': 'مهندس DevOps', 'QA Engineer': 'مهندس جودة', 'HR Generalist': 'أخصائي موارد بشرية', 'Design prototype with made-up data.': 'نموذج تصميمي ببيانات غير حقيقية.',
  'Collapse menu': 'طي القائمة', 'Expand menu': 'توسيع القائمة', 'Open menu': 'فتح القائمة', 'Falling snow': 'تساقط الثلج', 'Notifications': 'الإشعارات', 'Hide this banner': 'إخفاء اللافتة'
};
const texts = [], labels = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (walk.nextNode()) { const n = walk.currentNode, k = n.data.trim(); if (AR[k] && !n.parentElement.closest('#updated')) texts.push([n, k]) }
document.querySelectorAll('[aria-label],[title]').forEach(e => ['aria-label', 'title'].forEach(a => { const v = e.getAttribute(a); if (AR[v] && e.id !== 'fold') labels.push([e, a, v]) }));
$('updated').dataset.en = $('updated').textContent;
function paint() {
  const tr = k => lang === 'ar' ? AR[k] : k; root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  texts.forEach(([n, k]) => { n.data = n.data.replace(n.data.trim(), tr(k)) }); labels.forEach(([e, a, k]) => e.setAttribute(a, tr(k)));
  $('updated').textContent = tr($('updated').dataset.en); $('fold').setAttribute('aria-label', tr(root.classList.contains('mini') ? 'Expand menu' : 'Collapse menu'));
  $('lang-code').textContent = lang.toUpperCase(); $('lang').setAttribute('aria-label', lang === 'en' ? 'Switch to Arabic' : 'التبديل إلى الإنجليزية'); $('toggle').setAttribute('aria-pressed', snowing);
  $('today').textContent = (lang === 'ar' ? 'دوام - ' : 'Work - ') + new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date());
}

addEventListener('resize', size); size(); paint(); requestAnimationFrame(frame);
}
