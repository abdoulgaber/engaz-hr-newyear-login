/* Engaz Santa hats, shared by the login and the dashboard. Finds every [data-hat] group and draws it.
   Call hatStep(hat, dt, clock) each frame, and hop(hat, power) to make it jump. */
const EngazHat = (() => {
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)');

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
function hatStep(h, dt, clock) {
  dt /= 2; for (let n = 0; n < 2; n++) {
    const au = -h.up * 190 - h.vu * 10; h.vu += au * dt; h.up += h.vu * dt; if (h.up > 0) { h.up = 0; if (h.vu > 160) { h.tvy += h.vu * .8; h.vu *= -.34 } else h.vu = 0 } // lands back on the head with a small bounce
    h.va += (-h.a * 150 - h.va * 11) * dt; h.a += h.va * dt;
    h.tvx += (-h.x * 95 - h.tvx * 5.5 + Math.sin(clock * 1.1 + h.p) * 420) * dt; h.tvy += (-h.y * 150 - h.tvy * 8 - au * .12) * dt; // the soft tail lags behind
    h.x = clamp(h.x + h.tvx * dt, -75, 75); h.y = clamp(h.y + h.tvy * dt, -70, 40);
  }
  hatDraw(h);
}
const logoHat = hats.find(h => h.s === SHAPES.logo);
return { hats, logoHat, hop, hatStep };
})();
