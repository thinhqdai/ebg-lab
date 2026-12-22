/* Ecosystem picture on the home page: moving seaweed, boat, fish and fragmenting plastic.
   Coordinates are in the picture's own 1400 x 700 units. The background photo and the SVG labels are separate. */
(() => {
  const cv = document.querySelector('.eco canvas'); if (!cv) return;
  const c = cv.getContext('2d'), W = 1400, H = 700, SEA = 340, TAU = Math.PI * 2, SPEED = 1.6;
  let big = 1; /* >1 on phones: wider movement and larger animals */
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let seed = 7; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };
  const surf = (x, t) => SEA + big * (3.6 * Math.sin(x / 52 - t * 1.05) + 1.6 * Math.sin(x / 21 - t * 1.7 + 1) + .9 * Math.sin(x / 90 + t * .6));

  /* ---- seaweed: each blade bends more towards its tip */
  const weeds = [];
  const clump = (x, y, h, n, col, w = 7, a = 1) => { for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) - .5 : 0;
    weeds.push({ x: x + k * w * n * .55, y: y + rnd(-1, 2), h: h * (1 - Math.abs(k) * .55) * rnd(.88, 1.06), w: w * rnd(.85, 1.1), lean: k * h * .42, ph: x * .013 + i * .7, sp: rnd(.75, 1), col: col[i % col.length], a }); } };
  const G = ['#4fa069', '#35854f', '#6cb765'], O = ['#bd9238', '#a07a2c', '#cda648'], F = ['#3f93a6', '#4da0b0'];
  clump(668, 539, 74, 4, F, 4, .55); clump(900, 535, 70, 4, F, 4, .55); clump(1165, 539, 72, 4, F, 4, .55); clump(1330, 541, 79, 5, F, 4, .55);
  clump(592, 545, 74, 4, O, 6); clump(630, 545, 110, 5, G); clump(716, 547, 84, 4, G, 6); clump(768, 545, 101, 5, G); clump(908, 543, 96, 5, G); clump(962, 541, 120, 5, G, 8); clump(1112, 546, 86, 5, O, 7);
  clump(1172, 547, 108, 5, G); clump(1224, 549, 91, 4, O); clump(1288, 550, 130, 6, G, 8); clump(1340, 548, 89, 4, O, 6); clump(1378, 547, 113, 5, G);
  const weed = (b, t) => { const N = 14, L = [], R = [], M = [];
    for (let i = 0; i <= N; i++) { const s = i / N, q = Math.pow(s, 1.7);
      const sway = (Math.sin(t * 1.25 * b.sp + b.ph - s * 2.2) * .29 + Math.sin(t * .5 + b.ph * 2) * .1) * b.h * q * big;
      const x = b.x + b.lean * q + sway + Math.sin(s * 5 + b.ph) * 1.6 * s, y = b.y - b.h * s * (1 - .06 * q), w = b.w * .5 * Math.sin(Math.PI * Math.min(1, .2 + s * .8)) ** .7;
      L.push([x - w, y]); R.unshift([x + w, y]); M.push([x, y]); }
    c.globalAlpha = b.a; c.fillStyle = b.col; c.beginPath(); [...L, ...R].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = .8; c.beginPath(); M.slice(0, -2).forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); c.globalAlpha = 1; };

  /* ---- fish: swim in flat loops, most of them around the breaking plastic */
  const fish = [[930, 1225, 432, 32, 23, .062, '#f0a044', '#a5622a', 0], [975, 1190, 462, 20, 18, .078, '#f8fbf9', '#4f7886', 2.2], [1005, 1275, 408, 30, 20, .056, '#ec8468', '#96513f', 4], [915, 1130, 446, 26, 16, .085, '#f6faf8', '#4f7886', 5.3],
    [1205, 1370, 396, 12, 22, .070, '#f0a852', '#a8672c', 1], [590, 690, 494, 8, 18, .085, '#f0a852', '#a8672c', 0]];
  const swim = ([x0, x1, y, ry, r0, v, col, edge, ph], t) => { const r = r0 * big, a = t * v * TAU * .6 + ph, x = (x0 + x1) / 2 + (x1 - x0) / 2 * Math.sin(a), d = Math.cos(a), f = Math.max(-1, Math.min(1, d * 4)), beat = Math.sin(t * 5.2 + ph) * (.35 + .65 * Math.abs(d));
    c.save(); c.translate(x, y - ry * d + 2 * Math.sin(t * .8 + ph)); c.scale(Math.abs(f) < .16 ? .16 * (f < 0 ? -1 : 1) : f, 1); c.fillStyle = col;
    c.beginPath(); c.moveTo(-r * .85, 0); c.lineTo(-r * 1.6, -r * .5 + beat * r * .42); c.quadraticCurveTo(-r * 1.3, beat * r * .15, -r * 1.55, r * .5 + beat * r * .42); c.closePath(); c.strokeStyle = edge; c.lineWidth = 1.3; c.stroke(); c.fill();
    c.beginPath(); c.moveTo(-r * .3, -r * .38); c.quadraticCurveTo(r * .1, -r * .78, r * .42, -r * .34); c.closePath(); c.stroke(); c.fill();
    c.beginPath(); c.moveTo(r * 1.15, 0); c.bezierCurveTo(r * .6, -r * .62, -r * .4, -r * .5, -r, 0); c.bezierCurveTo(-r * .4, r * .5, r * .6, r * .58, r * 1.15, 0); c.stroke(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(r, .1 * r); c.bezierCurveTo(r * .5, r * .5, -r * .4, r * .42, -r * .9, .04 * r); c.bezierCurveTo(-r * .3, r * .16, r * .4, r * .18, r, r * .1); c.fill();
    c.strokeStyle = edge; c.lineWidth = 1; c.beginPath(); c.arc(r * .45, 0, r * .36, -1, 1); c.stroke();
    c.fillStyle = '#3c4f55'; c.beginPath(); c.arc(r * .82, -r * .1, r * .075 + .3, 0, TAU); c.fill(); c.restore(); };

  /* ---- crabs: scuttle sideways, stop, wave a claw */
  const crab = (x0, x1, y, k, ph, t) => { const u = t * .17 + ph, tri = Math.asin(Math.sin(u)) / (Math.PI / 2), g = Math.sin(u * 5), x = (x0 + x1) / 2 + (x1 - x0) / 2 * (tri + .07 * g), go = .35 + .65 * Math.abs(Math.cos(u * 2.5)), st = t * 7;
    c.save(); c.translate(x, y); c.scale(k * big ** .5, k * big ** .5); c.fillStyle = 'rgba(90,75,50,.22)'; c.beginPath(); c.ellipse(0, 13, 27, 3.6, 0, 0, TAU); c.fill();
    c.lineCap = 'round'; c.lineJoin = 'round'; const E = '#8f4636', B = '#e06a4c', lift = Math.abs(Math.sin(st)) * 1.1 * go; c.translate(0, -lift);
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const w = Math.sin(st + i * 2.1 + (d > 0 ? 1.6 : 0)) * go, kx = d * (18 + i * 1.6), ky = -4 + i * 4 - Math.max(0, w) * 3, fx = d * (25 - i * 3) + w * 3.4, fy = 12 + lift - Math.max(0, w) * 3.5;
      for (const [col, lw] of [[E, 4], [B, 2.4]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(d * 10, 2 + i * 1.5); c.lineTo(kx, ky); c.lineTo(fx, fy); c.stroke(); } }
    for (const d of [-1, 1]) { const w = Math.sin(t * 1.9 + ph + d) * 3.2, cx = d * 21, cy = -16 + w, o = .28 + .24 * Math.sin(t * 3.1 + d + ph);
      for (const [col, lw] of [[E, 5.4], [B, 3.6]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(d * 11, -2); c.lineTo(d * 20, -4); c.lineTo(cx, cy + 3); c.stroke(); }
      c.fillStyle = B; c.strokeStyle = E; c.lineWidth = 1; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy - 2, 6.6, -Math.PI / 2 - d * .35 + o, -Math.PI / 2 - d * .35 - o + TAU); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = B; c.strokeStyle = E; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-15, -3); c.quadraticCurveTo(-10, -10, 0, -10); c.quadraticCurveTo(10, -10, 15, -3); c.quadraticCurveTo(11, 8, 0, 8.5); c.quadraticCurveTo(-11, 8, -15, -3); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(-9, -5.5); c.quadraticCurveTo(0, -9, 9, -5.5); c.stroke();
    for (const d of [-1, 1]) { c.strokeStyle = E; c.lineWidth = 1.5; c.beginPath(); c.moveTo(d * 4, -9); c.lineTo(d * 4.6, -13.5); c.stroke(); c.fillStyle = '#33383a'; c.beginPath(); c.arc(d * 4.6, -14, 1.8, 0, TAU); c.fill(); }
    c.restore(); };

  /* ---- sea surface: opaque waves over open water, a thin veil in front of the trees */
  const wave = (x0, x1, t, dy = 0) => { c.beginPath(); for (let x = x0; x <= x1; x += 6) c.lineTo(x, surf(x, t) + dy); };
  const sea = t => { const g = c.createLinearGradient(0, 333, 0, 368); g.addColorStop(0, '#bdecf2'); g.addColorStop(.5, '#a4e1eb'); g.addColorStop(.62, 'rgba(155,221,232,.95)'); g.addColorStop(1, 'rgba(142,214,228,0)');
    const f = c.createLinearGradient(470, 0, 600, 0); f.addColorStop(0, 'rgba(164,225,235,.42)'); f.addColorStop(1, 'rgba(164,225,235,1)');
    c.fillStyle = g; wave(600, 1404, t); c.lineTo(1404, 370); c.lineTo(600, 370); c.fill();
    c.fillStyle = f; wave(-2, 604, t); c.lineTo(600, 351); c.lineTo(-2, 351); c.fill();
    for (const [dy, a, w] of [[7, .28, 1.6], [13, .16, 1.4]]) { c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = w; c.beginPath(); for (let x = -2; x <= 1404; x += 6) c.lineTo(x, surf(x * 1.07 + dy * 9, t * .8) + dy); c.stroke(); }
    c.strokeStyle = 'rgba(248,252,250,.92)'; c.lineWidth = 2; wave(-2, 1404, t); c.stroke(); };

  /* ---- research boat with a water sampler */
  const boat = t => { const K = 1.3, x = 800 + 34 * Math.sin(t * .24), y = surf(x, t) + 1.5 * big * Math.sin(t * 1.1), roll = .05 * big * Math.sin(t * .95 + .5);
    const sx = x + 57 * K, len = 96, sw = Math.sin(t * .8) * .12, ex = sx + Math.sin(sw) * len, ey = y - 4 + Math.cos(sw) * len;
    c.strokeStyle = '#5d7480'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(sx, y - 8); c.quadraticCurveTo(sx + 2, y + 34, ex, ey); c.stroke();
    c.save(); c.translate(ex, ey); c.rotate(-sw * 1.5); c.fillStyle = '#e9eff0'; c.strokeStyle = '#6f8791'; c.beginPath(); c.roundRect(-4.5, 2, 9, 19, 2); c.fill(); c.stroke(); c.fillStyle = '#7f98a2'; c.fillRect(-3, -1, 6, 3); c.fillStyle = '#a9ccd3'; c.fillRect(-3, 10, 6, 9); c.restore();
    c.save(); c.translate(x, y); c.rotate(roll); c.scale(K, K);
    c.fillStyle = '#f5f6f3'; c.strokeStyle = '#5f747e'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(-32, -13); c.lineTo(-28, -33); c.lineTo(8, -33); c.lineTo(12, -13); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#7fb0c2'; c.beginPath(); c.roundRect(-25, -29, 12, 9, 1.5); c.roundRect(-9, -29, 13, 9, 1.5); c.fill();
    c.fillStyle = '#e8613f'; c.fillRect(-31, -36, 42, 3.4);
    c.strokeStyle = '#7d8e96'; c.beginPath(); c.moveTo(-12, -36); c.lineTo(-12, -52); c.moveTo(30, -12); c.lineTo(30, -46); c.moveTo(50, -13); c.lineTo(50, -24); c.lineTo(58, -24); c.lineTo(58, -8); c.stroke();
    c.fillStyle = '#e8613f'; c.beginPath(); c.moveTo(30, -46); for (let i = 0; i <= 8; i++) c.lineTo(30 + i * 2.6, -46 + i * .55 + Math.sin(t * 4 - i * .7) * i * .22); for (let i = 8; i >= 0; i--) c.lineTo(30 + i * 2.6, -34 - i * .55 + Math.sin(t * 4 - i * .7) * i * .22); c.closePath(); c.fill();
    c.fillStyle = '#1f679c'; c.beginPath(); c.moveTo(-64, -17); c.quadraticCurveTo(0, -10, 64, -14); c.lineTo(54, 5); c.quadraticCurveTo(0, 9, -48, 5); c.closePath(); c.fill();
    c.fillStyle = '#f0f3f1'; c.beginPath(); c.moveTo(-64, -17); c.quadraticCurveTo(0, -10, 64, -14); c.lineTo(62.5, -10.5); c.quadraticCurveTo(0, -6.5, -61, -13); c.closePath(); c.fill(); c.restore();
    /* water in front of the hull */
    c.fillStyle = 'rgba(146,216,229,.62)'; c.beginPath(); c.moveTo(x - 94, surf(x - 94, t)); for (let i = -94; i <= 94; i += 4) c.lineTo(x + i, surf(x + i, t)); for (let i = 94; i >= -94; i -= 4) c.lineTo(x + i, surf(x + i, t) + 13 * (1 - (i / 94) ** 2)); c.closePath(); c.fill(); };

  /* ---- eDNA under the boat: simple right-handed two-strand model that bends with the waves */
  const dna = t => { const L = 150, R = 14.7, n = 120, g = 2.45, X = i => -L / 2 + L * i / n, ph = i => TAU * 3 * i / n + .5 - t * .35;
    const bend = x => big * (6 * Math.sin(x / 34 - t * 1.05) + 2.4 * Math.sin(x / 17 - t * 1.6 + 1)), slope = x => (bend(x + 1) - bend(x - 1)) / 2;
    const at = (i, h) => { const x = X(i), a = Math.atan(slope(x)); return [x - h * Math.sin(a), bend(x) + h * Math.cos(a)]; };
    const strand = (o, near, col, w, al) => { c.strokeStyle = col; c.lineWidth = w; c.globalAlpha = al; c.beginPath(); let pen = false;
      for (let i = 0; i <= n; i++) { const a = ph(i) + o; if (Math.sin(a) >= -.03 === near) { const p = at(i, R * Math.cos(a)); pen ? c.lineTo(...p) : c.moveTo(...p); pen = true; } else pen = false; } c.stroke(); c.globalAlpha = 1; };
    const S = [[0, '#3f7fae'], [g, '#e08a5c']];
    c.save(); c.translate(725 + 7 * big * Math.sin(t * .5), 408 + 4 * big * Math.sin(t * 1.05 - 1)); c.rotate(.157 + .06 * Math.sin(t * .7)); c.lineCap = 'round'; c.lineJoin = 'round';
    S.forEach(([o, col]) => strand(o, false, col, 3.4, .62));
    for (let k = 0; k <= 30; k++) { const i = n * k / 30, y1 = R * Math.cos(ph(i)), y2 = R * Math.cos(ph(i) + g); if (Math.abs(y1 - y2) < R * .35) continue;
      const m = at(i, (y1 + y2) / 2); c.lineWidth = 2.1; for (const [y, col] of [[y1, '#b9d9e8'], [y2, '#f6cfb4']]) { c.strokeStyle = col; c.beginPath(); c.moveTo(...at(i, y)); c.lineTo(...m); c.stroke(); } }
    S.forEach(([o, col]) => strand(o, true, col, 3.4, 1)); c.restore(); };

  /* ---- plastic: intact at one end, breaking into cells at the other, which shed drifting fragments */
  const bottle = new Path2D('M-46 -5.5 L-39 -5.5 L-39 -7 L-36 -7 L-36 -5 C-28 -6 -26 -13 -17 -13 L-8 -13 Q-5 -11 -2 -13 L10 -13 Q13 -11 16 -13 L38 -13 Q44 -12 44 -6 L44 6 Q44 12 38 13 L16 13 Q13 11 10 13 L-2 13 Q-5 11 -8 13 L-17 13 C-26 13 -28 6 -36 5 L-36 7 L-39 7 L-39 5.5 L-46 5.5 Z');
  const bag = new Path2D('M-34 -10 C-42 -24 -30 -31 -24 -21 L-21 -15 Q-12 -12 -3 -15 L0 -21 C6 -31 18 -24 10 -10 C17 2 20 18 13 32 Q0 37 -12 33 Q-24 37 -37 31 C-43 16 -41 2 -34 -10 Z M-30 -12 L-25 -14 L-28 -20 C-31 -23 -34 -19 -30 -12 Z M6 -12 L1 -14 L4 -20 C7 -23 10 -19 6 -12 Z');
  const items = [
    { x: 1000, y: 359, rot: .5, path: bottle, box: [-47, -14, 45, 14], e: (x, y) => (x + 14) / 56, col: [112, 176, 204], cells: [] },
    { x: 1100, y: 361, rot: -.1, path: bag, box: [-44, -32, 22, 38], e: (x, y) => (y + 10 + x * .25) / 46, col: [244, 246, 242], cells: [] }];
  const off = document.createElement('canvas').getContext('2d');
  items.forEach(o => { const [a, b, d, e] = o.box, s = 3.6; for (let y = b; y < e; y += s) for (let x = a; x < d; x += s) { if (!off.isPointInPath(o.path, x + s / 2, y + s / 2, 'evenodd')) continue;
      const k = o.e(x, y); o.cells.push({ x: x + s / 2, y: y + s / 2, k, r: rnd(), h: rnd(-16, 14), p: [0, 1, 2, 3].map(i => [(i % 3 ? 1 : -1) * s * rnd(.42, .62), (i < 2 ? -1 : 1) * s * rnd(.42, .62)]) }); }
    o.edge = o.cells.filter(q => q.k > .3 && q.k < 1.05); });
  const COL = ['#f4f9f8', '#8cc4d8', '#e08a70', '#ebc569', '#f4f9f8'];
  const bits = []; for (let i = 0; i < 240; i++) bits.push({ o: i % 5 < 3 ? 0 : 1, off: rnd(0, 17), life: rnd(10, 16), i: rnd(), dx: rnd(-150, 185), dy: rnd(34, 158), s: rnd(1.9, 4.6), ph: rnd(0, TAU), sp: rnd(-1, 1), n: 3 + (rnd(0, 3) | 0), far: rnd() });
  const Z = 1.2;
  const place = (o, t, x, y) => { const r = o.rot + .09 * Math.sin(t * .7 + o.x), C = Math.cos(r), S = Math.sin(r); return [o.x + 4 * Math.sin(t * .4 + o.x) + Z * (x * C - y * S), o.y + surf(o.x, t) - SEA + 1.5 * Math.sin(t * .9 + o.x) + Z * (x * S + y * C), r]; };
  const plastic = (o, t) => { const [x, y, r] = place(o, t, 0, 0), [R, Gc, B] = o.col; c.save(); c.translate(x, y); c.rotate(r); c.scale(Z, Z);
    for (const q of o.cells) { const gone = Math.max(0, (q.k - .12) / .95) + .05 * Math.sin(t * .5 + q.r * 40); if (q.r < gone) continue; const j = Math.max(0, q.k - .3) * 5, l = q.h * Math.min(1, Math.max(0, q.k + .25));
      c.fillStyle = `rgba(${R + l | 0},${Gc + l | 0},${B + l | 0},${q.k < .15 ? .9 : .84})`; c.beginPath(); const g = q.k < .15 ? 1.25 : 1; const u = q.x + j * Math.sin(t * .6 + q.r * 20), w = q.y + j * Math.cos(t * .5 + q.r * 31); q.p.forEach((p, i) => i ? c.lineTo(u + p[0] * g, w + p[1] * g) : c.moveTo(u + p[0] * g, w + p[1] * g)); c.fill(); }
    c.save(); c.beginPath(); if (o === items[0]) c.rect(-60, -30, 50, 60); else c.rect(-60, -50, 90, 48); c.clip(); c.strokeStyle = 'rgba(45,84,102,.85)'; c.lineWidth = 1.2; c.stroke(o.path);
    if (o === items[0]) { c.fillStyle = '#3f7ba0'; c.beginPath(); c.roundRect(-47, -6.5, 8, 13, 1.5); c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-22, -8); c.lineTo(-9, -9); c.stroke(); }
    else { c.strokeStyle = 'rgba(120,145,150,.35)'; c.beginPath(); c.moveTo(-26, -9); c.lineTo(-29, 12); c.moveTo(-12, -9); c.lineTo(-13, 12); c.moveTo(1, -9); c.lineTo(4, 12); c.stroke(); }
    c.restore(); c.restore();
    /* water line across the item */
    c.strokeStyle = 'rgba(244,250,247,.85)'; c.lineWidth = 1.8; c.beginPath(); for (let i = -62; i <= 62; i += 4) c.lineTo(o.x + i, surf(o.x + i, t)); c.stroke(); };
  const bit = (b, t) => { const o = items[b.o], u = ((t + b.off) / b.life) % 1, q = o.edge[(b.i * o.edge.length) | 0], [x, y] = place(o, t, q.x, q.y), g = 1 - (1 - u) ** 1.6;
    const px = x + b.dx * g * (b.far > .75 ? 1.45 : 1) + 5 * Math.sin(t * .5 + b.ph) * u, py = Math.min(y + b.dy * u ** 1.15 + 3 * Math.sin(t * .7 + b.ph * 2) * u, 562), s = b.s * (1 - .45 * u) * big;
    c.globalAlpha = Math.min(1, u * 9, (1 - u) * 4) * .92; c.fillStyle = b.o ? COL[b.ph * 9 % 5 | 0] : COL[(b.ph * 7 % 2 | 0)]; c.save(); c.translate(px, py); c.rotate(b.ph + b.sp * t * .5); c.beginPath(); for (let i = 0; i < b.n; i++) { const a = i / b.n * TAU, m = s * (i % 2 ? .75 : 1.15); i ? c.lineTo(m * Math.cos(a), m * Math.sin(a)) : c.moveTo(m, 0); } c.closePath(); c.fill(); c.strokeStyle = 'rgba(45,84,102,.55)'; c.lineWidth = .6; c.stroke(); c.restore(); c.globalAlpha = 1; };

  const draw = t => { const k = cv.width / W; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H); c.lineJoin = 'round'; c.lineCap = 'butt';
    sea(t);
    weeds.forEach(b => weed(b, t)); fish.forEach(f => swim(f, t));
    dna(t); boat(t); items.forEach(o => plastic(o, t)); bits.forEach(b => bit(b, t)); crab(395, 500, 570, 1.12, 0, t); crab(985, 1112, 566, .95, 2.4, t); };
  const size = () => { big = cv.clientWidth < 600 ? 1.3 : 1; const w = Math.min(2100, Math.round(cv.clientWidth * Math.min(2, devicePixelRatio || 1))); if (w && w !== cv.width) { cv.width = w; cv.height = Math.round(w * H / W); } };
  let on = false, raf = 0, T = 20, last = 0;
  const loop = n => { raf = 0; if (!on || still.matches) return; if (n - last > 15) { T += Math.min(.1, (n - last) / 1000) * SPEED; last = n; draw(T); } raf = requestAnimationFrame(loop); };
  const go = () => { if (!raf && on && !still.matches) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  window.ecoFrame = t => { size(); draw(t); };
  new ResizeObserver(() => { size(); draw(T); }).observe(cv);
  new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting; go(); }).observe(cv);
  still.addEventListener('change', go); size(); draw(T);
})();
