// Komodo Twin Gardens — spot the difference across three Flores postcards.
// Tap either picture where they differ. Seven differences per garden,
// three gardens, a clock, a combo meter and three hints for the whole trip.
import { LEVELS, PANEL_W, PANEL_H, drawScene } from './scenes.js';
import { sfx } from './audio.js';

const W = 1280, H = 720;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot'); // start | play | temple | market | end (screenshots)

const PANELS = [
  { side: 'L', x: 36, y: 158 },
  { side: 'R', x: 684, y: 158 },
];
const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

const game = {
  mode: 'menu', // menu | play | clear | win | lose
  paused: false,
  level: 0,
  found: new Set(),
  score: 0,
  combo: 0,
  comboT: 0,
  mistakes: 0,
  hints: 3,
  timeLeft: LEVELS[0].time,
  hintPulse: null, // {id, until}
  marks: [], // wrong-tap X marks {panel, x, y, until}
  floaters: [], // {x, y, text, col, until, born}
  particles: [],
  message: '',
  messageUntil: 0,
  reticle: null, // keyboard cursor {panel, x, y}
  shakeUntil: 0,
  startedAt: 0,
  totalTime: 0,
};

function level() { return LEVELS[game.level]; }
function remaining() { return level().diffs.length - game.found.size; }

function startGame() {
  game.score = 0; game.mistakes = 0; game.hints = 3; game.totalTime = 0;
  startLevel(0);
}
function startLevel(i) {
  game.level = i;
  game.found = new Set();
  game.combo = 0; game.comboT = 0;
  game.timeLeft = LEVELS[i].time;
  game.hintPulse = null; game.marks = []; game.floaters = []; game.particles = [];
  game.paused = false;
  game.mode = 'play';
  say(`${LEVELS[i].name} — find ${LEVELS[i].diffs.length} differences!`, 2.6);
}
function say(text, secs = 2) {
  game.message = text;
  game.messageUntil = performance.now() / 1000 + secs;
}

function panelAt(mx, my) {
  for (let i = 0; i < 2; i++) {
    const p = PANELS[i];
    if (mx >= p.x && mx < p.x + PANEL_W && my >= p.y && my < p.y + PANEL_H) {
      return { index: i, x: mx - p.x, y: my - p.y };
    }
  }
  return null;
}

function burst(px, py) {
  const cols = ['#ffd94d', '#ef476f', '#06d6a0', '#4cc9f0', '#ff8fab'];
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 190;
    game.particles.push({
      x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70,
      life: 0.85, born: performance.now() / 1000,
      col: cols[i % cols.length], r: 3 + Math.random() * 4,
    });
  }
}

function tap(panelIndex, x, y) {
  if (game.mode !== 'play' || game.paused) return;
  const now = performance.now() / 1000;
  const hit = level().diffs.find((d) =>
    !game.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 10);
  const p = PANELS[panelIndex];
  if (hit) {
    game.found.add(hit.id);
    game.combo += 1; game.comboT = 6;
    const pts = 150 + (game.combo - 1) * 40;
    game.score += pts;
    sfx.found(game.combo);
    burst(p.x + hit.x, p.y + hit.y);
    const other = PANELS[1 - panelIndex];
    burst(other.x + hit.x, other.y + hit.y);
    game.floaters.push({ x: p.x + hit.x, y: p.y + hit.y - 34, text: `+${pts}`, col: '#ffe29a', born: now, until: now + 1.25 });
    say(`Found it — ${hit.label}. ${remaining()} to go.`, 2.2);
    if (game.hintPulse && game.hintPulse.id === hit.id) game.hintPulse = null;
    if (remaining() === 0) levelCleared();
  } else {
    const already = level().diffs.some((d) => game.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 10);
    if (already) { say('That one is already circled.', 1.4); return; }
    game.mistakes += 1;
    game.combo = 0;
    game.score = Math.max(0, game.score - 25);
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.shakeUntil = now + 0.32;
    game.marks.push({ panel: panelIndex, x, y, until: now + 0.9 });
    game.floaters.push({ x: p.x + x, y: p.y + y - 26, text: '-25 · -5s', col: '#ff9d9d', born: now, until: now + 1.1 });
    sfx.wrong();
    say('No difference there — the twins match at that spot.', 1.8);
    if (game.timeLeft <= 0) gameOver();
  }
}

function levelCleared() {
  const bonus = Math.round(game.timeLeft) * 5;
  game.score += bonus;
  if (game.level >= LEVELS.length - 1) {
    game.mode = 'win';
    sfx.win();
  } else {
    game.mode = 'clear';
    sfx.clear();
  }
  game.clearBonus = bonus;
}

function gameOver() {
  game.mode = 'lose';
  sfx.lose();
}

function useHint() {
  if (game.mode !== 'play' || game.paused) return;
  const left = level().diffs.filter((d) => !game.found.has(d.id));
  if (!left.length) return;
  if (game.hints <= 0) { say('No hints left — trust your eyes, gardener.', 2); sfx.wrong(); return; }
  game.hints -= 1;
  game.score = Math.max(0, game.score - 50);
  const d = left[Math.floor(Math.random() * left.length)];
  game.hintPulse = { id: d.id, until: performance.now() / 1000 + 3.2 };
  sfx.hint();
  say('A hint glimmers on both pictures… (-50)', 2.2);
}

// ---- buttons ---------------------------------------------------------------
const BUTTONS = [
  { id: 'hint', x: 872, y: 22, w: 118, h: 46, label: () => `💡 Hint ×${game.hints}` },
  { id: 'pause', x: 1002, y: 22, w: 118, h: 46, label: () => (game.paused ? '▶ Resume' : '⏸ Pause') },
  { id: 'mute', x: 1132, y: 22, w: 118, h: 46, label: () => (sfx.muted ? '🔇 Sound' : '🔊 Sound') },
];
function pressButton(id) {
  sfx.unlock();
  if (id === 'hint') useHint();
  else if (id === 'pause' && game.mode === 'play') { game.paused = !game.paused; sfx.click(); }
  else if (id === 'mute') { sfx.toggleMute(); if (!sfx.muted) sfx.click(); }
}

function toCanvas(ev) {
  const r = canvas.getBoundingClientRect();
  const cx = (ev.touches ? ev.touches[0].clientX : ev.clientX);
  const cy = (ev.touches ? ev.touches[0].clientY : ev.clientY);
  return { x: ((cx - r.left) / r.width) * W, y: ((cy - r.top) / r.height) * H };
}

canvas.addEventListener('pointerdown', (ev) => {
  sfx.unlock();
  const { x, y } = toCanvas(ev);
  for (const b of BUTTONS) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { pressButton(b.id); return; }
  }
  if (game.mode === 'menu') { startGame(); sfx.click(); return; }
  if (game.mode === 'clear') { startLevel(game.level + 1); sfx.click(); return; }
  if (game.mode === 'win' || game.mode === 'lose') { startGame(); sfx.click(); return; }
  const hit = panelAt(x, y);
  if (hit) tap(hit.index, hit.x, hit.y);
});

window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'm') { pressButton('mute'); return; }
  if (k === 'h') { pressButton('hint'); return; }
  if (k === 'p' || k === 'escape') { pressButton('pause'); return; }
  if (k === 'r' && (game.mode === 'win' || game.mode === 'lose' || game.mode === 'play')) { startGame(); return; }
  if (k === 'enter' || k === ' ') {
    ev.preventDefault();
    sfx.unlock();
    if (game.mode === 'menu') startGame();
    else if (game.mode === 'clear') startLevel(game.level + 1);
    else if (game.mode === 'win' || game.mode === 'lose') startGame();
    else if (game.reticle) tap(game.reticle.panel, game.reticle.x, game.reticle.y);
    return;
  }
  const step = ev.shiftKey ? 42 : 16;
  if (!game.reticle) game.reticle = { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2 };
  const r = game.reticle;
  if (k === 'arrowleft') { r.x -= step; if (r.x < 0 && r.panel === 1) { r.panel = 0; r.x += PANEL_W; } }
  else if (k === 'arrowright') { r.x += step; if (r.x > PANEL_W && r.panel === 0) { r.panel = 1; r.x -= PANEL_W; } }
  else if (k === 'arrowup') r.y -= step;
  else if (k === 'arrowdown') r.y += step;
  else return;
  ev.preventDefault();
  r.x = Math.max(6, Math.min(PANEL_W - 6, r.x));
  r.y = Math.max(6, Math.min(PANEL_H - 6, r.y));
});

// ---- rendering --------------------------------------------------------------
function rrect(x, y, w, h, r, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
function text(str, x, y, size, col, align = 'left', weight = 700) {
  ctx.fillStyle = col;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawBackground(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#17352c'); g.addColorStop(0.6, '#1d4436'); g.addColorStop(1, '#12261f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // soft garden blobs
  for (let i = 0; i < 14; i++) {
    const x = (i * 197) % W, y = (i * 131) % H;
    ctx.fillStyle = 'rgba(120,220,170,0.05)';
    ctx.beginPath(); ctx.arc(x, y, 60 + (i % 4) * 26, 0, Math.PI * 2); ctx.fill();
  }
}

function drawHUD(now) {
  text('🦎 Komodo Twin Gardens', 36, 34, 30, '#ffe9b8');
  text('spot the difference', 38, 62, 16, '#9fd8bb', 'left', 600);
  // level + counter pill
  rrect(430, 18, 420, 58, 16, 'rgba(10,30,24,0.72)');
  text(level().name, 640, 36, 19, '#ffffff', 'center');
  const left = remaining();
  text(`Found ${game.found.size} / ${level().diffs.length}   ·   ${left} still hiding`, 640, 61, 17,
    left <= 2 && game.mode === 'play' ? '#ffd94d' : '#bfe9d2', 'center', 600);
  for (const b of BUTTONS) {
    rrect(b.x, b.y, b.w, b.h, 13, 'rgba(255,233,184,0.14)');
    ctx.strokeStyle = 'rgba(255,233,184,0.45)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 13); ctx.stroke();
    text(b.label(), b.x + b.w / 2, b.y + b.h / 2 + 1, 17, '#ffe9b8', 'center');
  }
  // status strip
  rrect(36, 88, 1208, 52, 14, 'rgba(10,30,24,0.55)');
  const urgent = game.mode === 'play' && game.timeLeft <= 30;
  text(`⏱ ${fmtTime(game.timeLeft)}`, 64, 114, 26, urgent ? '#ff9d9d' : '#ffffff');
  text(`⭐ Score ${game.score}`, 250, 114, 22, '#ffe29a');
  if (game.combo >= 2) {
    text(`🔥 Combo ×${game.combo}`, 470, 114, 22, '#ffb84d');
    rrect(470, 130, 150, 6, 3, 'rgba(255,255,255,0.18)');
    rrect(470, 130, 150 * Math.max(0, game.comboT / 6), 6, 3, '#ffb84d');
  }
  text(`✗ Mistakes ${game.mistakes}`, 700, 114, 20, '#c9d8d2', 'left', 600);
  // progress pips
  level().diffs.forEach((d, i) => {
    const x = 960 + i * 38, y = 114;
    ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2);
    ctx.fillStyle = game.found.has(d.id) ? '#06d6a0' : 'rgba(255,255,255,0.16)';
    ctx.fill();
    text(game.found.has(d.id) ? '✓' : '?', x, y + 1, 15, game.found.has(d.id) ? '#07332a' : '#9fb8ad', 'center');
  });
}

function drawPanels(t, now) {
  const shake = now < game.shakeUntil ? Math.sin(now * 90) * 4 : 0;
  PANELS.forEach((p, pi) => {
    ctx.save();
    ctx.translate(shake, 0);
    // frame
    rrect(p.x - 8, p.y - 8, PANEL_W + 16, PANEL_H + 16, 20, '#f6ead2');
    rrect(p.x - 8, p.y - 8, PANEL_W + 16, PANEL_H + 16, 20, 'rgba(0,0,0,0)');
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(p.x - 8, p.y - 8, PANEL_W + 16, PANEL_H + 16, 20); ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.roundRect(p.x, p.y, PANEL_W, PANEL_H, 13); ctx.clip();
    ctx.translate(p.x, p.y);
    drawScene(ctx, level(), p.side, t);
    ctx.restore();
    // found rings on both pictures
    for (const d of level().diffs) {
      if (!game.found.has(d.id)) continue;
      const pulse = 1 + Math.sin(now * 4 + d.x) * 0.04;
      ctx.strokeStyle = '#06d6a0'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(p.x + d.x, p.y + d.y, (d.r - 2) * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x + d.x, p.y + d.y, (d.r - 2) * pulse + 4, 0, Math.PI * 2); ctx.stroke();
      const bx = p.x + d.x + (d.r - 2) * 0.72, by = p.y + d.y - (d.r - 2) * 0.72;
      ctx.fillStyle = '#06d6a0'; ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2); ctx.fill();
      text('✓', bx, by + 1, 15, '#ffffff', 'center');
    }
    // hint glimmer
    if (game.hintPulse && now < game.hintPulse.until) {
      const d = level().diffs.find((x) => x.id === game.hintPulse.id);
      if (d) {
        const a = 0.45 + Math.sin(now * 8) * 0.35;
        ctx.strokeStyle = `rgba(255,217,77,${a})`; ctx.lineWidth = 5;
        ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.arc(p.x + d.x, p.y + d.y, d.r + 14 + Math.sin(now * 8) * 5, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    // wrong marks
    for (const m of game.marks) {
      if (m.panel !== pi || now > m.until) continue;
      const x = p.x + m.x, y = p.y + m.y, s = 17;
      ctx.strokeStyle = '#ff5d5d'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s);
      ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s);
      ctx.stroke();
    }
    // keyboard reticle
    if (game.reticle && game.reticle.panel === pi && game.mode === 'play') {
      const x = p.x + game.reticle.x, y = p.y + game.reticle.y;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#17352c'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y, 27, 0, Math.PI * 2); ctx.stroke();
      line2(x - 34, y, x - 14, y); line2(x + 14, y, x + 34, y);
      line2(x, y - 34, x, y - 14); line2(x, y + 14, x, y + 34);
      ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  });
  // VS badge between pictures
  ctx.fillStyle = '#ef476f';
  ctx.beginPath(); ctx.arc(640, 393, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffe9b8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(640, 393, 27, 0, Math.PI * 2); ctx.stroke();
  text('VS', 640, 394, 20, '#ffffff', 'center');
}
function line2(x1, y1, x2, y2) {
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

function drawFooter(now) {
  if (now < game.messageUntil && game.message) {
    rrect(240, 646, 800, 44, 22, 'rgba(10,30,24,0.82)');
    text(game.message, 640, 668, 19, '#ffe9b8', 'center', 600);
  } else {
    text('Click / tap either picture where they differ · H hint · P pause · M sound · arrows + Enter also work',
      640, 668, 17, '#9fd8bb', 'center', 600);
  }
  text('Wrong tap: -25 pts and -5 seconds', 640, 696, 14, 'rgba(200,230,215,0.65)', 'center', 500);
}

function overlay(title, lines, cta, col = '#ffe9b8') {
  ctx.fillStyle = 'rgba(8,24,19,0.78)';
  ctx.fillRect(0, 0, W, H);
  rrect(340, 168, 600, 384, 26, '#fdf6e3');
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(340, 168, 600, 384, 26); ctx.stroke();
  text(title, 640, 238, 44, '#17352c', 'center');
  lines.forEach((ln, i) => text(ln, 640, 300 + i * 36, 21, '#3c5a4c', 'center', 600));
  rrect(490, 462, 300, 58, 29, '#06d6a0');
  text(cta, 640, 492, 23, '#07332a', 'center');
  void col;
}

function drawMenu(t) {
  // twin preview behind the card
  PANELS.forEach((p) => {
    ctx.save();
    ctx.beginPath(); ctx.roundRect(p.x, p.y, PANEL_W, PANEL_H, 13); ctx.clip();
    ctx.translate(p.x, p.y);
    drawScene(ctx, LEVELS[0], p.side, t);
    ctx.restore();
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(p.x, p.y, PANEL_W, PANEL_H, 13); ctx.stroke();
  });
  overlay('🦎 Komodo Twin Gardens', [
    'Three Flores postcards, each painted twice —',
    'but the twins are never quite identical.',
    'Find 7 differences in every garden before',
    'the clock runs out. Tap either picture!',
    'Combos pay extra · 3 hints for the whole trip',
  ], '▶  Start spotting');
}

function draw(nowMs) {
  const now = nowMs / 1000;
  const t = SHOT ? 2.4 : now;
  drawBackground(t);
  if (game.mode === 'menu') {
    text('🦎 Komodo Twin Gardens', 640, 62, 40, '#ffe9b8', 'center');
    text('spot the difference · three gardens · seven secrets each', 640, 102, 19, '#9fd8bb', 'center', 600);
    drawMenu(t);
    return;
  }
  drawHUD(now);
  drawPanels(t, now);
  // particles
  for (const pt of game.particles) {
    const age = now - pt.born;
    if (age > pt.life) continue;
    const x = pt.x + pt.vx * age, y = pt.y + pt.vy * age + 260 * age * age;
    ctx.globalAlpha = 1 - age / pt.life;
    ctx.fillStyle = pt.col;
    ctx.beginPath(); ctx.arc(x, y, pt.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // floaters
  for (const f of game.floaters) {
    if (now > f.until) continue;
    const age = now - f.born;
    ctx.globalAlpha = Math.max(0, 1 - age / (f.until - f.born));
    text(f.text, f.x, f.y - age * 46, 26, f.col, 'center');
  }
  ctx.globalAlpha = 1;
  drawFooter(now);
  if (game.paused && game.mode === 'play') {
    overlay('⏸ Paused', ['The twins are holding still for you.', `Score ${game.score} · ${remaining()} differences hiding`], '▶  Resume (P)');
  } else if (game.mode === 'clear') {
    overlay('🌺 Garden complete!', [
      `${level().name.split('·')[1].trim()} — all 7 found!`,
      `Time bonus +${game.clearBonus || 0} · Score ${game.score}`,
      `Next: ${LEVELS[game.level + 1].name}`,
    ], '▶  Next garden');
  } else if (game.mode === 'win') {
    overlay('🏆 Master Spotter!', [
      'Every twin secret in all three gardens found.',
      `Final score ${game.score} · Mistakes ${game.mistakes}`,
      `Hints left ${game.hints} · Time in gardens ${fmtTime(game.totalTime)}`,
      'The komodo bows to your sharp eyes. 🦎',
    ], '↻  Play again');
  } else if (game.mode === 'lose') {
    overlay('🌙 The light faded…', [
      `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden in`,
      `${level().name}.`,
      `Score ${game.score} · Mistakes ${game.mistakes}`,
    ], '↻  Try again');
  }
}

// ---- main loop ---------------------------------------------------------------
let last = performance.now();
let lastTickSecond = -1;
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  if (!SHOT && game.mode === 'play' && !game.paused) {
    game.timeLeft -= dt;
    game.totalTime += dt;
    if (game.comboT > 0) { game.comboT -= dt; if (game.comboT <= 0) game.combo = 0; }
    const sec = Math.ceil(game.timeLeft);
    if (sec <= 10 && sec !== lastTickSecond && sec > 0) { lastTickSecond = sec; sfx.tick(); }
    if (game.timeLeft <= 0) { game.timeLeft = 0; gameOver(); }
  }
  const now = nowMs / 1000;
  game.marks = game.marks.filter((m) => now <= m.until);
  game.floaters = game.floaters.filter((f) => now <= f.until);
  game.particles = game.particles.filter((p) => now - p.born <= p.life);
  draw(nowMs);
  requestAnimationFrame(frame);
}

// ---- screenshot poses (real renders of the real game state) -----------------
if (SHOT === 'play' || SHOT === 'temple' || SHOT === 'market') {
  const idx = SHOT === 'play' ? 0 : SHOT === 'temple' ? 1 : 2;
  startGame();
  startLevel(idx);
  game.score = 1240 + idx * 900;
  game.combo = 3; game.comboT = 4.2;
  game.hints = 2; game.mistakes = 1;
  game.timeLeft = idx === 2 ? 137 : 112;
  const pre = idx === 0 ? ['sail', 'lantern', 'flower'] : idx === 1 ? ['gem', 'torch'] : ['lamp', 'sign', 'cat'];
  for (const id of pre) game.found.add(id);
  say(`Found it — ${remaining()} differences still hiding. Tap either picture!`, 9999);
} else if (SHOT === 'end') {
  startGame();
  startLevel(2);
  for (const d of LEVELS[2].diffs) game.found.add(d.id);
  game.score = 4860; game.mistakes = 2; game.hints = 1; game.totalTime = 312;
  game.mode = 'win';
} else if (SHOT === 'start') {
  game.mode = 'menu';
}
requestAnimationFrame(frame);
