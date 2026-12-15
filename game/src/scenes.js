// Komodo Twin Gardens — the three twin pictures.
// Every scene is drawn twice from the same code: side "L" is the original,
// side "R" flips exactly the seven listed differences. A difference entry
// carries the panel-space centre a player must tap (either picture counts).

export const PANEL_W = 560;
export const PANEL_H = 470;

export const LEVELS = [
  {
    id: 'harbor',
    name: 'Level 1 · Dawn Harbor, Flores',
    time: 180,
    diffs: [
      { id: 'bird', x: 438, y: 74, r: 34, label: 'a gull vanished' },
      { id: 'sail', x: 168, y: 268, r: 44, label: 'the big sail changed colour' },
      { id: 'flag', x: 400, y: 264, r: 34, label: 'the little boat lost its flag' },
      { id: 'coconut', x: 78, y: 150, r: 36, label: 'a coconut went missing' },
      { id: 'window', x: 511, y: 246, r: 34, label: 'a window went dark' },
      { id: 'lantern', x: 300, y: 330, r: 36, label: 'a pier lantern lit up' },
      { id: 'flower', x: 112, y: 428, r: 38, label: 'the hibiscus turned violet' },
    ],
  },
  {
    id: 'temple',
    name: 'Level 2 · Jungle Temple',
    time: 180,
    diffs: [
      { id: 'torch', x: 128, y: 300, r: 38, label: 'a torch caught fire' },
      { id: 'butterfly', x: 452, y: 128, r: 36, label: 'the butterfly changed wings' },
      { id: 'eye', x: 280, y: 196, r: 36, label: 'the guardian opened an eye' },
      { id: 'banana', x: 486, y: 262, r: 38, label: 'the bananas ripened' },
      { id: 'leaf', x: 74, y: 110, r: 40, label: 'a great leaf fell' },
      { id: 'frog', x: 356, y: 414, r: 38, label: 'a frog hopped away' },
      { id: 'gem', x: 280, y: 318, r: 36, label: 'the shrine gem turned ruby' },
    ],
  },
  {
    id: 'market',
    name: 'Level 3 · Night Market',
    time: 200,
    diffs: [
      { id: 'star', x: 96, y: 66, r: 34, label: 'a bright star blinked out' },
      { id: 'lamp', x: 280, y: 124, r: 38, label: 'the middle lantern turned teal' },
      { id: 'cat', x: 470, y: 396, r: 42, label: 'the market cat slipped away' },
      { id: 'mango', x: 150, y: 352, r: 40, label: 'a mango rolled off the crate' },
      { id: 'sign', x: 392, y: 214, r: 38, label: 'the stall sign swapped its moon' },
      { id: 'balloon', x: 64, y: 196, r: 38, label: 'a balloon floated off' },
      { id: 'awning', x: 280, y: 272, r: 52, label: 'an awning stripe changed' },
    ],
  },
];

// ---- tiny drawing helpers (panel space) -----------------------------------
function circ(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fill();
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function rrect(c, x, y, w, h, r, fill) {
  c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function grad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
function palm(c, x, y, s, lean, coconuts) {
  c.strokeStyle = '#7a5230'; c.lineWidth = 9 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * 0.4, y - 70 * s, x + lean, y - 128 * s); c.stroke();
  const tx = x + lean, ty = y - 128 * s;
  c.strokeStyle = '#2e8b57'; c.lineWidth = 6 * s;
  for (const a of [-2.7, -2.1, -1.5, -0.9, -0.3, 0.25]) {
    c.beginPath(); c.moveTo(tx, ty);
    c.quadraticCurveTo(tx + Math.cos(a) * 52 * s, ty + Math.sin(a) * 40 * s - 14 * s,
      tx + Math.cos(a) * 84 * s, ty + Math.sin(a) * 62 * s + 16 * s);
    c.stroke();
  }
  for (let i = 0; i < coconuts; i++) circ(c, tx - 10 * s + i * 15 * s, ty + 10 * s, 8 * s, '#5d8a3c');
}
function bird(c, x, y, s, col = '#33475b') {
  c.strokeStyle = col; c.lineWidth = 3.4 * s; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 13 * s, y, 13 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
  c.beginPath(); c.arc(x + 13 * s, y, 13 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
}
function flower(c, x, y, s, petal) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ell(c, x + Math.cos(a) * 13 * s, y + Math.sin(a) * 13 * s, 13 * s, 8 * s, petal, a);
  }
  circ(c, x, y, 6 * s, '#ffd94d');
  line(c, x, y, x + 16 * s, y - 10 * s, '#e8a13a', 3 * s);
  circ(c, x + 17 * s, y - 11 * s, 3.4 * s, '#e8a13a');
}
function lantern(c, x, y, s, body, lit) {
  if (lit) { const g = c.createRadialGradient(x, y, 2, x, y, 44 * s); g.addColorStop(0, 'rgba(255,214,120,0.85)'); g.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 44 * s, 0, Math.PI * 2); c.fill(); }
  ell(c, x, y, 17 * s, 21 * s, body);
  c.strokeStyle = 'rgba(90,40,20,0.45)'; c.lineWidth = 2;
  for (const dx of [-10, 0, 10]) { c.beginPath(); c.ellipse(x, y, Math.abs(dx) * s + 3, 21 * s, 0, 0, Math.PI * 2); c.stroke(); }
  rect(c, x - 8 * s, y - 25 * s, 16 * s, 6 * s, '#8a5a2b');
  rect(c, x - 8 * s, y + 19 * s, 16 * s, 6 * s, '#8a5a2b');
  line(c, x, y + 25 * s, x, y + 38 * s, '#c0392b', 3 * s);
}

// ---- Level 1: Dawn Harbor --------------------------------------------------
function drawHarbor(c, R, t) {
  rect(c, 0, 0, PANEL_W, PANEL_H, grad(c, 0, 470, [[0, '#ffe3b3'], [0.45, '#ffb98a'], [0.62, '#7fc8bc'], [1, '#2e7d8c']]));
  // sun + rays
  const sx = 452, sy = 92;
  c.save(); c.translate(sx, sy); c.rotate(t * 0.02);
  c.fillStyle = 'rgba(255,190,90,0.5)';
  for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); tri(c, 44, -7, 74, 0, 44, 7, 'rgba(255,190,90,0.5)'); }
  c.restore();
  circ(c, sx, sy, 40, '#ffcf5c'); circ(c, sx, sy, 32, '#ffe29a');
  // clouds
  for (const [x, y, s] of [[110, 70, 1], [300, 48, 0.8], [500, 150, 0.7]]) {
    ell(c, x, y, 46 * s, 17 * s, 'rgba(255,246,230,0.92)');
    ell(c, x - 28 * s, y + 6 * s, 30 * s, 13 * s, 'rgba(255,246,230,0.92)');
    ell(c, x + 30 * s, y + 6 * s, 32 * s, 14 * s, 'rgba(255,246,230,0.92)');
  }
  // volcano island
  tri(c, 196, 292, 330, 150, 470, 292, '#5b7a6e');
  tri(c, 292, 196, 330, 150, 368, 196, '#e8e2d4');
  tri(c, 196, 292, 330, 150, 340, 292, 'rgba(0,0,0,0.10)');
  ell(c, 330, 128, 16, 9, 'rgba(255,255,255,0.75)');
  ell(c, 348, 112, 22, 11, 'rgba(255,255,255,0.6)');
  // birds (diff: one gull on the right picture is gone)
  bird(c, 150, 118, 1); bird(c, 205, 92, 0.8);
  if (!R) bird(c, 438, 74, 1.05);
  bird(c, 492, 196, 0.7);
  // sea sparkle
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = 24 + ((i * 83) % 520), y = 306 + ((i * 37) % 118);
    const w = 12 + ((i * 13) % 18);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke();
  }
  rect(c, 0, 288, PANEL_W, 6, 'rgba(255,240,210,0.8)');
  // big boat (diff: sail colour)
  const bob = Math.sin(t * 1.4) * 3;
  line(c, 168, 208 + bob, 168, 318 + bob, '#6b4423', 6);
  tri(c, 176, 216 + bob, 176, 306 + bob, 238, 306 + bob, R ? '#3a86c8' : '#e4572e');
  tri(c, 160, 226 + bob, 160, 306 + bob, 108, 306 + bob, '#f6ead2');
  tri(c, 96, 316 + bob, 252, 316 + bob, 226, 344 + bob, '#8a5a2b');
  rect(c, 96, 310 + bob, 156, 9, '#a9713a');
  circ(c, 150, 330 + bob, 6, '#ffd94d'); circ(c, 186, 330 + bob, 6, '#ffd94d');
  // little boat (diff: flag)
  const bob2 = Math.sin(t * 1.7 + 2) * 2.5;
  line(c, 392, 262 + bob2, 392, 332 + bob2, '#6b4423', 5);
  tri(c, 398, 270 + bob2, 398, 324 + bob2, 440, 324 + bob2, '#f2c14e');
  if (!R) tri(c, 392, 256 + bob2, 392, 272 + bob2, 416, 264 + bob2, '#c0392b');
  tri(c, 348, 334 + bob2, 448, 334 + bob2, 428, 356 + bob2, '#5d7a8c');
  // pier + lantern (diff: lit)
  rect(c, 238, 368, 220, 12, '#8a5a2b');
  for (const x of [258, 318, 378, 432]) rect(c, x, 380, 10, 44, '#6b4423');
  for (let i = 0; i < 7; i++) line(c, 248 + i * 32, 368, 248 + i * 32, 380, 'rgba(0,0,0,0.25)', 2);
  line(c, 300, 368, 300, 318, '#4a3220', 5);
  lantern(c, 300, 330, 0.62, R ? '#ffb84d' : '#9aa5a1', R);
  line(c, 420, 368, 420, 326, '#4a3220', 5);
  lantern(c, 420, 338, 0.55, '#ffb84d', true);
  // shore houses (diff: window)
  rect(c, 0, 400, PANEL_W, 70, '#e9d8ae');
  rect(c, 452, 226, 74, 62, '#f6ead2');
  tri(c, 442, 228, 489, 192, 536, 228, '#b5533c');
  rect(c, 478, 252, 22, 36, '#7a4a2b');
  rrect(c, 460, 238, 17, 17, 3, '#ffd94d');
  rrect(c, 503, 238, 17, 17, 3, R ? '#5b6b73' : '#ffd94d');
  rect(c, 18, 262, 58, 48, '#fdf3dd');
  tri(c, 10, 264, 47, 234, 84, 264, '#2e8b7a');
  rrect(c, 36, 278, 16, 16, 3, '#ffd94d');
  // palms (diff: coconut count on the tall palm)
  palm(c, 52, 330, 1.25, 34, R ? 2 : 3);
  palm(c, 530, 392, 0.95, -30, 3);
  palm(c, 96, 402, 0.7, 20, 2);
  // foreground garden (diff: hibiscus colour)
  for (const [x, y, s] of [[40, 440, 1], [196, 448, 0.9], [330, 442, 1], [470, 450, 0.9], [532, 428, 0.8]]) {
    ell(c, x, y + 14, 34 * s, 13 * s, '#3f9e63');
    flower(c, x - 14 * s, y, 0.62 * s, '#ff8fab');
    flower(c, x + 16 * s, y + 4, 0.55 * s, '#ffd166');
  }
  flower(c, 112, 428, 1.15, R ? '#9b5de5' : '#ef476f');
  ell(c, 112, 452, 40, 13, '#2e8b57');
  // komodo mascot on the sand
  drawKomodo(c, 250, 428, 0.9, '#5d8a4c');
}

function drawKomodo(c, x, y, s, body) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = body; c.lineWidth = 11; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-38, 6); c.quadraticCurveTo(-78, 2, -96, -14); c.stroke();
  ell(c, 0, 0, 46, 19, body);
  ell(c, 48, -8, 24, 13, body);
  circ(c, 58, -13, 4, '#20301c'); circ(c, 59, -14, 1.6, '#fff');
  line(c, 70, -4, 86, -2, '#e4572e', 3); line(c, 86, -2, 92, -7, '#e4572e', 2.4); line(c, 86, -2, 93, 3, '#e4572e', 2.4);
  for (const dx of [-28, 26]) { line(c, dx, 14, dx - 4, 30, body, 10); line(c, dx - 4, 30, dx + 8, 30, body, 6); }
  c.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 5; i++) circ(c, -30 + i * 15, -10 + (i % 2) * 5, 4, 'rgba(255,255,255,0.35)');
  c.restore();
}

// ---- Level 2: Jungle Temple -------------------------------------------------
function drawTemple(c, R, t) {
  rect(c, 0, 0, PANEL_W, PANEL_H, grad(c, 0, 470, [[0, '#cdeac0'], [0.5, '#8fce8f'], [1, '#3d7a4e']]));
  circ(c, 84, 70, 30, '#fff3b0'); circ(c, 84, 70, 23, '#ffedb0');
  // distant canopy
  for (const [x, y, r] of [[40, 150, 66], [150, 120, 56], [420, 116, 62], [528, 152, 70], [280, 96, 50]]) {
    circ(c, x, y, r, '#5da86b');
  }
  for (const [x, y, r] of [[90, 138, 44], [470, 132, 48], [330, 108, 36]]) circ(c, x, y, r, '#79c47f');
  // temple tiers
  const stone = '#b8a888', stoneD = '#9a8a6c';
  rect(c, 150, 356, 260, 66, stoneD);
  rect(c, 176, 292, 208, 66, stone);
  rect(c, 204, 234, 152, 60, stoneD);
  rect(c, 230, 182, 100, 54, stone);
  tri(c, 222, 184, 280, 128, 338, 184, stoneD);
  circ(c, 280, 122, 10, '#8a7a5c');
  for (let i = 0; i < 5; i++) rect(c, 166 + i * 48, 368, 34, 8, 'rgba(0,0,0,0.14)');
  for (let i = 0; i < 4; i++) rect(c, 192 + i * 48, 304, 32, 8, 'rgba(0,0,0,0.14)');
  // doorway + guardian face (diff: eye, gem)
  rrect(c, 254, 372, 52, 50, 20, '#4a3b28');
  ell(c, 280, 206, 30, 24, '#cbb98f');
  circ(c, 268, 200, 5, '#3a2f20');
  circ(c, 292, 200, 5, R ? '#e4572e' : '#3a2f20');
  if (R) circ(c, 292, 200, 2, '#fff');
  c.strokeStyle = '#3a2f20'; c.lineWidth = 3;
  c.beginPath(); c.arc(280, 212, 11, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  // shrine gem
  c.save(); c.translate(280, 318); c.rotate(Math.PI / 4);
  rect(c, -13, -13, 26, 26, R ? '#d90452' : '#00b4a2');
  rect(c, -13, -13, 13, 13, 'rgba(255,255,255,0.4)');
  c.restore();
  circ(c, 280, 318, 30, 'rgba(255,255,255,0.10)');
  // steps + path
  for (let i = 0; i < 3; i++) rect(c, 238 - i * 16, 422 + i * 14, 84 + i * 32, 12, i % 2 ? stone : stoneD);
  // torches (diff: left torch lit on R)
  for (const [x, lit] of [[128, R], [432, true]]) {
    line(c, x, 356, x, 308, '#6b4423', 7);
    tri(c, x - 13, 310, x + 13, 310, x, 330, '#8a5a2b');
    if (lit) {
      const fl = Math.sin(t * 9 + x) * 3;
      ell(c, x, 292, 12, 20 + fl, '#ff9f1c');
      ell(c, x, 298, 7, 12 + fl * 0.6, '#ffd94d');
      const g = c.createRadialGradient(x, 292, 2, x, 292, 52);
      g.addColorStop(0, 'rgba(255,180,80,0.5)'); g.addColorStop(1, 'rgba(255,180,80,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, 292, 52, 0, Math.PI * 2); c.fill();
    } else {
      ell(c, x, 300, 9, 10, '#5b4a36');
    }
  }
  // big leaf top-left (diff: missing on R)
  if (!R) {
    c.save(); c.translate(74, 110); c.rotate(-0.5);
    ell(c, 0, 0, 58, 24, '#2e8b57');
    line(c, -54, 0, 54, 0, '#1f6b41', 4);
    c.restore();
  }
  ell(c, 500, 84, 52, 20, '#2e8b57');
  line(c, 452, 92, 548, 76, '#1f6b41', 4);
  // banana bunch (diff: green -> ripe)
  line(c, 486, 196, 486, 232, '#5d8a3c', 5);
  for (let i = 0; i < 5; i++) {
    const a = -0.7 + i * 0.35;
    ell(c, 486 + Math.sin(a) * 26, 262 + Math.cos(a) * 8, 9, 24, R ? '#ffd94d' : '#8fce62', a);
  }
  ell(c, 486, 196, 66, 26, '#3f9e63');
  // butterfly (diff: wing colour)
  const bx = 452 + Math.sin(t * 1.6) * 8, by = 128 + Math.cos(t * 2.2) * 6;
  const flap = 0.55 + Math.abs(Math.sin(t * 7)) * 0.45;
  const wing = R ? '#9b5de5' : '#ff8fab';
  ell(c, bx - 15 * flap, by - 6, 16 * flap, 11, wing, -0.5);
  ell(c, bx + 15 * flap, by - 6, 16 * flap, 11, wing, 0.5);
  ell(c, bx - 12 * flap, by + 9, 12 * flap, 8, wing, 0.5);
  ell(c, bx + 12 * flap, by + 9, 12 * flap, 8, wing, -0.5);
  ell(c, bx, by, 4, 14, '#3a2f20');
  // pond + frog (diff: frog gone on R)
  ell(c, 356, 432, 104, 30, '#7fd1c0');
  ell(c, 356, 428, 92, 24, '#a8e6d5');
  ell(c, 300, 424, 26, 9, '#3f9e63'); ell(c, 420, 436, 30, 10, '#3f9e63');
  flower(c, 420, 430, 0.55, '#ff8fab');
  if (!R) {
    ell(c, 356, 414, 20, 14, '#57b24a');
    circ(c, 346, 402, 7, '#57b24a'); circ(c, 366, 402, 7, '#57b24a');
    circ(c, 346, 401, 3.4, '#20301c'); circ(c, 366, 401, 3.4, '#20301c');
    ell(c, 356, 420, 11, 7, '#d8f3b0');
  }
  // jungle floor dressing
  for (const [x, y, s] of [[52, 430, 1], [130, 448, 0.9], [486, 440, 1], [540, 404, 0.8]]) {
    ell(c, x, y + 12, 36 * s, 13 * s, '#2f7a45');
    flower(c, x - 12 * s, y, 0.6 * s, '#ffd166');
    flower(c, x + 16 * s, y + 3, 0.5 * s, '#ff8fab');
  }
  palm(c, 36, 392, 0.85, 26, 2);
  drawKomodo(c, 120, 398, 0.8, '#4c7a3f');
  bird(c, 196, 66, 0.85, '#2f5d3a'); bird(c, 356, 52, 0.7, '#2f5d3a');
}

// ---- Level 3: Night Market --------------------------------------------------
function drawMarket(c, R, t) {
  rect(c, 0, 0, PANEL_W, PANEL_H, grad(c, 0, 470, [[0, '#1d2a5e'], [0.55, '#3b3f7a'], [0.78, '#6b4a7a'], [1, '#3a2c4a']]));
  // stars (diff: one bright star)
  for (let i = 0; i < 46; i++) {
    const x = 14 + ((i * 97) % 536), y = 12 + ((i * 53) % 170);
    circ(c, x, y, 1.4 + (i % 3) * 0.7, 'rgba(255,244,200,0.85)');
  }
  if (!R) {
    circ(c, 96, 66, 5, '#fff6c9');
    line(c, 96, 50, 96, 82, 'rgba(255,246,201,0.8)', 3);
    line(c, 80, 66, 112, 66, 'rgba(255,246,201,0.8)', 3);
  }
  // moon
  circ(c, 486, 72, 30, '#f7ead1');
  circ(c, 472, 64, 26, '#232f66');
  circ(c, 498, 84, 5, 'rgba(200,180,140,0.7)');
  // rooftops silhouette
  rect(c, 0, 196, 150, 120, '#2c2a52'); tri(c, -8, 198, 75, 152, 158, 198, '#232046');
  rect(c, 408, 186, 152, 130, '#2c2a52'); tri(c, 400, 188, 484, 140, 568, 188, '#232046');
  for (const [x, y] of [[36, 232], [92, 252], [446, 226], [508, 248]]) rrect(c, x, y, 18, 22, 3, '#ffd94d');
  // lantern strings (diff: middle lantern colour)
  c.strokeStyle = 'rgba(20,16,40,0.8)'; c.lineWidth = 3;
  for (const sag of [64, 96]) {
    c.beginPath(); c.moveTo(-6, sag - 34); c.quadraticCurveTo(280, sag + 44, 566, sag - 34); c.stroke();
  }
  const cols = ['#ef476f', '#ffd166', '#06d6a0', '#ff8fab', '#f78c6b'];
  for (let i = 0; i < 7; i++) {
    const x = 46 + i * 78;
    const y = 64 + Math.sin((i / 6) * Math.PI) * 34;
    const isMid = i === 3;
    lantern(c, x, y + 26, 0.78, isMid && R ? '#12b5a5' : cols[i % cols.length], true);
  }
  for (let i = 0; i < 6; i++) {
    const x = 84 + i * 80;
    const y = 96 + Math.sin((i / 5) * Math.PI) * 30;
    lantern(c, x, y + 22, 0.58, cols[(i + 2) % cols.length], true);
  }
  // balloons (diff: one gone)
  if (!R) {
    ell(c, 64, 196, 24, 30, '#ef476f');
    ell(c, 56, 184, 8, 12, 'rgba(255,255,255,0.45)');
    tri(c, 58, 226, 70, 226, 64, 236, '#c22a52');
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(64, 236); c.quadraticCurveTo(56, 262, 66, 288); c.stroke();
  }
  ell(c, 112, 222, 20, 26, '#ffd166');
  ell(c, 105, 212, 7, 10, 'rgba(255,255,255,0.45)');
  tri(c, 107, 248, 117, 248, 112, 257, '#d9a441');
  // stalls
  stall(c, 36, 300, 196, '#c0392b', '#f6ead2', false);
  stall(c, 328, 300, 196, '#2e8b7a', '#f6ead2', false);
  // centre stall with awning (diff: one stripe)
  stall(c, 182, 322, 196, R ? '#7a4a9e' : '#e4572e', '#f6ead2', true, R);
  // sign on right stall (diff: moon -> sun)
  rrect(c, 364, 192, 56, 44, 8, '#f6ead2');
  c.strokeStyle = '#8a5a2b'; c.lineWidth = 4; c.beginPath(); c.roundRect(364, 192, 56, 44, 8); c.stroke();
  if (R) {
    circ(c, 392, 214, 13, '#ff9f1c');
    c.strokeStyle = '#ff9f1c'; c.lineWidth = 3.4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(c, 392 + Math.cos(a) * 17, 214 + Math.sin(a) * 17, 392 + Math.cos(a) * 22, 214 + Math.sin(a) * 22, '#ff9f1c', 3.4);
    }
  } else {
    circ(c, 392, 214, 14, '#3b3f7a');
    circ(c, 385, 208, 12, '#f6ead2');
    circ(c, 406, 202, 3.4, '#ffd94d');
  }
  // crates of fruit (diff: mango count)
  crate(c, 66, 388, '#ff9f1c', 6);
  crate(c, 120, 388, R ? '#ffb84d' : '#ff9f1c', R ? 3 : 4, true);
  crate(c, 392, 396, '#ef476f', 5);
  // ground + rug
  rect(c, 0, 428, PANEL_W, 42, '#2e2440');
  ell(c, 280, 450, 190, 16, '#7a3b5e');
  ell(c, 280, 450, 150, 11, '#9e4a6b');
  // cat (diff: gone on R)
  if (!R) {
    const x = 470, y = 396;
    ell(c, x, y, 26, 16, '#f2a65a');
    circ(c, x + 24, y - 12, 14, '#f2a65a');
    tri(c, x + 14, y - 22, x + 20, y - 34, x + 24, y - 20, '#f2a65a');
    tri(c, x + 26, y - 22, x + 34, y - 32, x + 36, y - 18, '#f2a65a');
    circ(c, x + 28, y - 13, 2.6, '#20301c');
    c.strokeStyle = '#f2a65a'; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 24, y); c.quadraticCurveTo(x - 44, y - 16, x - 38, y - 34); c.stroke();
    c.strokeStyle = 'rgba(160,90,30,0.8)'; c.lineWidth = 4;
    for (const dx of [-12, 0, 12]) line(c, x + dx, y - 14, x + dx, y - 4, 'rgba(160,90,30,0.8)', 4);
  }
  drawKomodo(c, 258, 420, 0.72, '#6b8a5a');
}

function stall(c, x, y, w, stripe, cloth, centre = false, altStripe = false) {
  // counter
  rect(c, x, y + 58, w, 58, '#7a4a2b');
  rect(c, x, y + 58, w, 10, '#96603a');
  for (let i = 0; i < 4; i++) line(c, x + 14 + i * (w / 4), y + 68, x + 14 + i * (w / 4), y + 112, 'rgba(0,0,0,0.22)', 3);
  // goods on counter
  const goods = ['#ffd166', '#ef476f', '#06d6a0', '#ff8fab', '#f78c6b'];
  for (let i = 0; i < 5; i++) {
    circ(c, x + 26 + i * ((w - 52) / 4), y + 46, 13, goods[i]);
    circ(c, x + 22 + i * ((w - 52) / 4), y + 41, 4, 'rgba(255,255,255,0.5)');
  }
  // posts
  rect(c, x + 6, y - 34, 8, 96, '#5d3a20');
  rect(c, x + w - 14, y - 34, 8, 96, '#5d3a20');
  // striped awning (scalloped)
  const aw = w + 24, ax = x - 12, ay = y - 62;
  for (let i = 0; i < 8; i++) {
    const col = i % 2 === 0 ? stripe : cloth;
    const sx = ax + (aw / 8) * i;
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(sx, ay + 26); c.lineTo(sx + aw / 8, ay + 26);
    c.lineTo(sx + aw / 8 - 6, ay); c.lineTo(sx + 6, ay);
    c.closePath(); c.fill();
    ell(c, sx + aw / 16, ay + 27, aw / 16, 8, col);
  }
  if (centre && altStripe) { /* stripe colour already swapped via `stripe` */ }
}

function crate(c, x, y, fruit, n, mango = false) {
  for (let i = 0; i < n; i++) {
    const fx = x + 12 + (i % 3) * 20, fy = y - 8 - Math.floor(i / 3) * 17;
    if (mango) ell(c, fx, fy, 11, 14, fruit, 0.4);
    else circ(c, fx, fy, 11, fruit);
    ell(c, fx + 4, fy - 11, 6, 3.4, '#3f9e63', -0.6);
  }
  rect(c, x, y, 66, 34, '#96603a');
  for (let i = 0; i < 3; i++) line(c, x, y + 11 + i * 11, x + 66, y + 11 + i * 11, 'rgba(0,0,0,0.28)', 3);
  rect(c, x, y, 66, 6, '#b07a48');
}

const PAINTERS = { harbor: drawHarbor, temple: drawTemple, market: drawMarket };

export function drawScene(c, level, side, t) {
  c.save();
  c.beginPath(); c.rect(0, 0, PANEL_W, PANEL_H); c.clip();
  PAINTERS[level.id](c, side === 'R', t);
  c.restore();
}
