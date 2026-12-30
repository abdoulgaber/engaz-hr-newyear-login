/* Engaz party hat, shared by the login and the dashboard. Finds every [data-hat] group and draws it.
   Call hatStep(hat, dt, clock) each frame, and hop(hat, power) to make it jump. */
const EngazHat = (() => {
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* party hat: a vector drawing re-drawn every frame. x and y shift the tip; k says how strongly a point follows it */
const SHAPES = {
  party: { pom: [374, -52, 40], soft: .5,
    body: p => `M258 232Q${p(322, 90, .3)} ${p(374, -40, .5)}Q${p(426, 90, .3)} 490 232Q374 284 258 232Z`,
    light: p => `M258 232Q${p(322, 90, .3)} ${p(374, -40, .5)}Q${p(345, 90, .3)} 306 249Q280 243 258 232Z`,
    fold: p => stripe(p, .3, .43) + stripe(p, .6, .72),
    band: 'M250 226Q374 278 498 226Q506 244 496 254Q374 306 252 254Q242 244 250 226Z' }
};
function stripe(p, a, b) { // a band that wraps round the cone and bends with it
  const n = (...v) => p(...v).split(' ').map(Number), tip = n(374, -40, .5);
  const at = (t, x0, x1) => { const m = n(x1, 90, .3), q = 1 - t; return [0, 1].map(i => q * q * [x0, 232][i] + 2 * q * t * m[i] + t * t * tip[i]) };
  const L = t => at(t, 258, 322), R = t => at(t, 490, 426), mid = t => { const l = L(t), r = R(t); return [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2 + (r[0] - l[0]) * .22] };
  return `M${L(a)}Q${mid(a)} ${R(a)}L${R(b)}Q${mid(b)} ${L(b)}Z`;
}
const hats = [...document.querySelectorAll('[data-hat]')].map(el => {
  const s = SHAPES[el.dataset.hat], q = (tag, cls, d) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); n.setAttribute('class', cls); if (d) n.setAttribute('d', d); el.append(n); return n };
  const h = { el, s, x: 0, y: 0, tvx: 0, tvy: 0, up: 0, vu: 0, a: 0, va: 0, p: rand(0, 6), over: false };
  h.body = q('path', 'h-red'); if (s.light) h.light = q('path', 'h-light'); h.fold = q('path', 'h-fold'); h.rim = q('path', 'h-rim'); if (s.crease) q('path', 'h-rim', s.crease);
  q('path', 'h-fur', s.band); if (s.shade) { q('path', 'h-shade', s.shade); q('path', 'h-edge', s.band) }
  h.pom = q('circle', 'h-fur'); h.pom.setAttribute('r', s.pom[2]); if (s.shade) { h.pomShade = q('path', 'h-shade') }
  hatDraw(h); return h;
});
function hatDraw(h) {
  const { s } = h, p = (x, y, k) => `${(x + h.x * k).toFixed(1)} ${(y + h.y * k - Math.abs(h.x) * k * .12).toFixed(1)}`, [cx, cy, r] = s.pom, [X, Y] = p(cx, cy, s.soft).split(' ').map(Number);
  h.body.setAttribute('d', s.body(p)); h.rim.setAttribute('d', s.body(p)); h.fold.setAttribute('d', s.fold(p)); if (h.light) h.light.setAttribute('d', s.light(p));
  h.pom.setAttribute('cx', X); h.pom.setAttribute('cy', Y);
  if (h.pomShade) h.pomShade.setAttribute('d', `M${X + r * .66} ${Y - r * .75}A${r} ${r} 0 1 1 ${X - r * .9} ${Y + r * .43}A${r * .98} ${r * .98} 0 0 0 ${X + r * .66} ${Y - r * .75}Z`);
  h.el.style.transform = `translate(0,${h.up.toFixed(2)}px) rotate(${h.a.toFixed(2)}deg)`;
}
function hop(h, power) { if (calm.matches) return; const dir = -1; h.vu = -900 * power; h.va = -dir * 95 * power; h.tvx += dir * 420 * power; h.tvy -= 300 * power }
function hatStep(h, dt, clock) {
  dt /= 2; for (let n = 0; n < 2; n++) {
    const au = -h.up * 190 - h.vu * 10; h.vu += au * dt; h.up += h.vu * dt; if (h.up > 0) { h.up = 0; if (h.vu > 160) { h.tvy += h.vu * .8; h.vu *= -.34 } else h.vu = 0 } // lands back on the head with a small bounce
    h.va += (-h.a * 150 - h.va * 11) * dt; h.a += h.va * dt;
    h.tvx += (-h.x * 95 - h.tvx * 5.5 + Math.sin(clock * 1.1 + h.p) * 420) * dt; h.tvy += (-h.y * 150 - h.tvy * 8 - au * .12) * dt; // the soft tail lags behind
    h.x = clamp(h.x + h.tvx * dt, -75, 75); h.y = clamp(h.y + h.tvy * dt, -70, 40);
  }
  hatDraw(h);
}
return { hats, hop, hatStep };
})();
