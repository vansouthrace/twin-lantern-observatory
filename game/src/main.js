// main.js — Twin Lantern Observatory, a spot-the-difference game.
// Two framed pictures hang side by side in a lamplit observatory; find the
// eight differences in each of six hand-drawn scenes. Mouse or keyboard,
// hints, a magnifier lens, streak scoring, stars and saved progress.

import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import {
  setMuted, isMuted, playClick, playCorrect, playWrong, playHint, playWin, playSceneOpen,
} from './audio.js';

const W = 1280, H = 800;
const PANEL_Y = 118;
const PANEL_X = [36, 684];
const canvas = document.getElementById('game');
const g = canvas.getContext('2d');

const INK = '#f7ecd2';
const GOLD = '#e9b44c';
const GOLD_DARK = '#b9822e';
const PANEL_BG = '#2a1f57';
const CARD_BG = '#34276b';

const state = {
  screen: 'menu',           // 'menu' | 'play'
  level: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  hintIndex: -1,
  hintUntil: 0,
  elapsed: 0,
  paused: false,
  won: false,
  winStars: 0,
  magnifier: false,
  mouse: { x: -100, y: -100, inside: false },
  crosshair: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, active: false },
  wrongMarks: [],
  toast: '',
  toastUntil: 0,
  frozenTime: null,         // set by ?shot= modes for deterministic renders
  progress: loadProgress(),
};

let buttons = [];
let lastFrame = performance.now();

function loadProgress() {
  try {
    const raw = localStorage.getItem('twin-lantern-observatory');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.stars) && Array.isArray(parsed.best)) return parsed;
    }
  } catch (err) { /* storage unavailable: play without saving */ }
  return { stars: [0, 0, 0, 0, 0, 0], best: [0, 0, 0, 0, 0, 0] };
}

function saveProgress() {
  try {
    localStorage.setItem('twin-lantern-observatory', JSON.stringify(state.progress));
  } catch (err) { /* ignore */ }
}

function nowSeconds() {
  return state.frozenTime !== null ? state.frozenTime : performance.now() / 1000;
}

function scene() { return SCENES[state.level]; }
function remaining() { return scene().diffs.length - state.found.size; }

function startLevel(index) {
  state.level = index;
  state.screen = 'play';
  state.found = new Set();
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.hintIndex = -1;
  state.elapsed = 0;
  state.paused = false;
  state.won = false;
  state.wrongMarks = [];
  state.crosshair = { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, active: false };
  toast(scene().name + ' — find 8 differences');
  playSceneOpen();
}

function toast(text) {
  state.toast = text;
  state.toastUntil = nowSeconds() + 2.6;
}

function formatTime(seconds) {
  const s = Math.floor(seconds);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

// ------------------------------------------------------------- game logic
function tryMark(panel, localX, localY) {
  if (state.screen !== 'play' || state.paused || state.won) return;
  const diffs = scene().diffs;
  for (let i = 0; i < diffs.length; i++) {
    if (state.found.has(i)) continue;
    const d = diffs[i];
    const nearMain = Math.hypot(localX - d.x, localY - d.y) <= d.r;
    const nearAlt = d.x2 !== undefined &&
      Math.hypot(localX - d.x2, localY - d.y2) <= d.r;
    if (nearMain || nearAlt) {
      state.found.add(i);
      const gained = 100 + 25 * state.streak;
      state.score += gained;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      if (state.hintIndex === i) state.hintIndex = -1;
      playCorrect(state.streak);
      toast(d.label + '  +' + gained);
      if (remaining() === 0) winLevel();
      return;
    }
  }
  state.mistakes += 1;
  state.streak = 0;
  state.score = Math.max(0, state.score - 25);
  state.wrongMarks.push({ panel, x: localX, y: localY, until: nowSeconds() + 0.9 });
  playWrong();
  toast('Not there — the lanterns stay silent.  −25');
}

function useHint() {
  if (state.screen !== 'play' || state.paused || state.won) return;
  if (state.hintsLeft <= 0) { toast('No hints left in this scene'); playWrong(); return; }
  const open = scene().diffs.map((d, i) => i).filter((i) => !state.found.has(i));
  if (!open.length) return;
  state.hintIndex = open[Math.floor(Math.random() * open.length)];
  state.hintUntil = nowSeconds() + 3.2;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 50);
  playHint();
  toast('A lantern glows near something different…  −50');
}

function winLevel() {
  state.won = true;
  const flaws = state.mistakes + state.hintsUsed * 2;
  state.winStars = flaws <= 1 ? 3 : flaws <= 5 ? 2 : 1;
  state.score += 200;
  const p = state.progress;
  p.stars[state.level] = Math.max(p.stars[state.level] || 0, state.winStars);
  p.best[state.level] = Math.max(p.best[state.level] || 0, state.score);
  saveProgress();
  playWin();
}

// ---------------------------------------------------------------- drawing
function text(str, x, y, size, colour, align, weight, font) {
  g.fillStyle = colour || INK;
  g.font = (weight || '') + ' ' + size + 'px ' + (font || "Georgia, 'Times New Roman', serif");
  g.textAlign = align || 'left';
  g.textBaseline = 'middle';
  g.fillText(str, x, y);
}

function roundRect(x, y, w, h, r, fill, stroke) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); }
}

function drawBackdrop(t) {
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#241a52');
  grad.addColorStop(0.6, '#1d1547');
  grad.addColorStop(1, '#150f38');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) {
    const x = (i * 149 + 40) % W;
    const y = (i * 83 + 20) % H;
    const tw = 0.25 + 0.3 * (0.5 + 0.5 * Math.sin(t * 1.8 + i * 2.3));
    g.fillStyle = 'rgba(255,240,200,' + tw.toFixed(2) + ')';
    g.beginPath(); g.arc(x, y, i % 7 === 0 ? 1.9 : 1.1, 0, Math.PI * 2); g.fill();
  }
}

function drawHeader() {
  text('Twin Lantern Observatory', 40, 36, 34, INK, 'left', 'bold');
  text('spot the difference', 42, 68, 17, '#cbb7e8', 'left', 'italic');
  if (state.screen === 'play') {
    text('Scene ' + (state.level + 1) + ' of 6 · ' + scene().name,
      40, 94, 18, GOLD, 'left', 'bold');
    // the big remaining counter, readable at a glance
    roundRect(520, 16, 240, 78, 14, 'rgba(20,14,52,0.85)', GOLD_DARK);
    text(remaining() + ' left', 640, 44, 42, GOLD, 'center', 'bold');
    text(state.found.size + ' of 8 found', 640, 76, 17, INK, 'center');
    text('Time  ' + formatTime(state.elapsed), 800, 36, 22, INK, 'left', 'bold');
    text('Score  ' + state.score, 800, 68, 22, INK, 'left', 'bold');
    const streakLabel = state.streak >= 2 ? 'Streak ×' + state.streak : 'Streak —';
    text(streakLabel, 990, 36, 20, state.streak >= 2 ? '#ffb84d' : '#9d8fc4', 'left', 'bold');
    text('Mistakes  ' + state.mistakes, 990, 68, 18, '#cbb7e8', 'left');
    text(isMuted() ? 'Sound off (M)' : 'Sound on (M)', 1240, 36, 15, '#9d8fc4', 'right');
    // six scene dots: gold = solved, ring = current scene
    for (let i = 0; i < 6; i++) {
      const dx = 1128 + i * 22, dy = 70;
      circ2(dx, dy, 7, state.progress.stars[i] > 0 ? GOLD : 'rgba(140,125,190,0.45)');
      if (i === state.level) {
        g.strokeStyle = '#ffffff'; g.lineWidth = 2;
        g.beginPath(); g.arc(dx, dy, 10.5, 0, Math.PI * 2); g.stroke();
      }
    }
  } else {
    const totalStars = state.progress.stars.reduce((a, b) => a + b, 0);
    text('Six scenes · eight differences each · ' + totalStars + ' of 18 stars',
      1240, 40, 20, GOLD, 'right', 'bold');
    text('Choose a scene to begin the hunt', 1240, 70, 17, '#cbb7e8', 'right', 'italic');
  }
}

function drawScenePanel(px, variant, t) {
  // gilt frame with a cream mat
  roundRect(px - 10, PANEL_Y - 10, PANEL_W + 20, PANEL_H + 20, 12, '#8a653e');
  roundRect(px - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 9, '#e8dcc0');
  g.save();
  g.beginPath(); g.rect(px, PANEL_Y, PANEL_W, PANEL_H); g.clip();
  g.translate(px, PANEL_Y);
  scene().draw(g, variant, t);
  g.restore();
  g.font = "bold 15px Georgia, 'Times New Roman', serif";
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.strokeStyle = 'rgba(30,20,60,0.75)'; g.lineWidth = 3.4;
  g.strokeText(variant === 0 ? 'Picture A' : 'Picture B', px + 14, PANEL_Y + PANEL_H - 16);
  text(variant === 0 ? 'Picture A' : 'Picture B', px + 14, PANEL_Y + PANEL_H - 16,
    15, 'rgba(255,248,230,0.95)', 'left', 'bold');
}

function markerPositions(d) {
  const pts = [{ x: d.x, y: d.y }];
  if (d.x2 !== undefined) pts.push({ x: d.x2, y: d.y2 });
  return pts;
}

function drawMarkers(t) {
  for (const px of PANEL_X) {
    state.found.forEach((i) => {
      const d = scene().diffs[i];
      for (const p of markerPositions(d)) {
        const pulse = 1 + Math.sin(t * 3.4 + i) * 0.07;
        const r = Math.min(d.r, 34) * pulse;
        g.strokeStyle = GOLD; g.lineWidth = 4;
        g.beginPath(); g.arc(px + p.x, PANEL_Y + p.y, r, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = 'rgba(255,248,220,0.9)'; g.lineWidth = 1.8;
        g.beginPath(); g.arc(px + p.x, PANEL_Y + p.y, r + 4, 0, Math.PI * 2); g.stroke();
        // check badge at the ring's shoulder
        const bx = px + p.x + r * 0.72, by = PANEL_Y + p.y - r * 0.72;
        g.fillStyle = '#2e9e6b';
        g.beginPath(); g.arc(bx, by, 11, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.lineCap = 'round';
        g.beginPath();
        g.moveTo(bx - 5, by); g.lineTo(bx - 1.5, by + 4); g.lineTo(bx + 5.5, by - 4.5);
        g.stroke();
      }
    });
    if (state.hintIndex >= 0 && nowSeconds() < state.hintUntil) {
      const d = scene().diffs[state.hintIndex];
      for (let ring = 0; ring < 3; ring++) {
        const phase = ((t * 0.9 + ring / 3) % 1);
        g.strokeStyle = 'rgba(255,205,90,' + (0.95 - phase * 0.8).toFixed(2) + ')';
        g.lineWidth = 3.4;
        g.beginPath();
        g.arc(px + d.x, PANEL_Y + d.y, 14 + phase * 46, 0, Math.PI * 2);
        g.stroke();
      }
      text('hint', px + d.x, PANEL_Y + d.y - 52, 15, '#ffdc8a', 'center', 'bold italic');
    }
    for (const m of state.wrongMarks) {
      if (PANEL_X[m.panel] !== px) continue;
      const x = px + m.x, y = PANEL_Y + m.y;
      g.strokeStyle = 'rgba(231,76,60,0.95)'; g.lineWidth = 4.4; g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x - 12, y - 12); g.lineTo(x + 12, y + 12);
      g.moveTo(x + 12, y - 12); g.lineTo(x - 12, y + 12);
      g.stroke();
    }
  }
  if (state.crosshair.active && state.screen === 'play') {
    const px = PANEL_X[state.crosshair.panel];
    const x = px + state.crosshair.x, y = PANEL_Y + state.crosshair.y;
    g.strokeStyle = '#ffffff'; g.lineWidth = 2.2;
    g.beginPath(); g.arc(x, y, 17, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = GOLD;
    g.beginPath();
    g.moveTo(x - 26, y); g.lineTo(x - 8, y); g.moveTo(x + 8, y); g.lineTo(x + 26, y);
    g.moveTo(x, y - 26); g.lineTo(x, y - 8); g.moveTo(x, y + 8); g.lineTo(x, y + 26);
    g.stroke();
    circ2(x, y, 2.6, GOLD);
  }
}

function circ2(x, y, r, fill) {
  g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
}

function drawMagnifier(t) {
  if (!state.magnifier || !state.mouse.inside || state.screen !== 'play') return;
  const mx = state.mouse.x, my = state.mouse.y;
  for (let v = 0; v < 2; v++) {
    const px = PANEL_X[v];
    if (mx < px || mx > px + PANEL_W || my < PANEL_Y || my > PANEL_Y + PANEL_H) continue;
    const R = 96, zoom = 1.8;
    g.save();
    g.beginPath(); g.arc(mx, my, R, 0, Math.PI * 2); g.clip();
    g.translate(mx, my); g.scale(zoom, zoom); g.translate(-mx, -my);
    g.save();
    g.beginPath(); g.rect(px, PANEL_Y, PANEL_W, PANEL_H); g.clip();
    g.translate(px, PANEL_Y);
    scene().draw(g, v, t);
    g.restore();
    g.restore();
    g.strokeStyle = GOLD; g.lineWidth = 5;
    g.beginPath(); g.arc(mx, my, R, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#5b3a1e'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(mx + R * 0.7, my + R * 0.7); g.lineTo(mx + R * 1.12, my + R * 1.12);
    g.stroke();
    text('1.8×', mx, my - R - 14, 15, GOLD, 'center', 'bold');
  }
}

function addButton(x, y, w, h, label, action, opts) {
  const o = opts || {};
  const hovered = state.mouse.inside &&
    state.mouse.x >= x && state.mouse.x <= x + w &&
    state.mouse.y >= y && state.mouse.y <= y + h;
  roundRect(x, y, w, h, 10, hovered ? '#4a3790' : (o.fill || CARD_BG),
    hovered ? GOLD : (o.stroke || GOLD_DARK));
  if (hovered) canvas.style.cursor = 'pointer';
  text(label, x + w / 2, y + h / 2 + 1, o.size || 18, o.colour || INK, 'center', 'bold');
  buttons.push({ x, y, w, h, action });
}

function drawBottomBar() {
  roundRect(36, 598, 1208, 178, 14, 'rgba(26,19,64,0.92)', 'rgba(233,180,76,0.45)');
  text('Found so far', 60, 622, 19, GOLD, 'left', 'bold');
  const diffs = scene().diffs;
  for (let i = 0; i < diffs.length; i++) {
    const col = i < 4 ? 0 : 1;
    const row = i % 4;
    const x = 60 + col * 330, y = 652 + row * 30;
    if (state.found.has(i)) {
      text('✓', x, y, 18, '#57d992', 'left', 'bold');
      text(diffs[i].label, x + 26, y, 16.5, INK, 'left');
    } else {
      text('·', x + 4, y, 20, '#6f5fa8', 'left', 'bold');
      text('still hidden…', x + 26, y, 16.5, '#8d7fc0', 'left', 'italic');
    }
  }
  const bx = 742;
  addButton(bx, 618, 216, 46, 'Hint (H) · ' + state.hintsLeft + ' left', useHint,
    { fill: state.hintsLeft > 0 ? '#6b4d16' : '#3a3266' });
  addButton(bx + 230, 618, 216, 46,
    state.magnifier ? 'Lens on (Z)' : 'Lens off (Z)',
    () => { state.magnifier = !state.magnifier; playClick(); });
  addButton(bx, 676, 140, 44, state.paused ? 'Resume (P)' : 'Pause (P)',
    () => { state.paused = !state.paused; playClick(); });
  addButton(bx + 154, 676, 140, 44, 'Restart (R)',
    () => { startLevel(state.level); playClick(); });
  addButton(bx + 308, 676, 138, 44, 'Menu (Esc)',
    () => { state.screen = 'menu'; playClick(); });
  text('Click either picture where it differs from its twin.',
    bx, 742, 15.5, '#cbb7e8', 'left', 'italic');
  text('Keys: arrows/WASD aim · Tab switch picture · Enter mark · 1–6 scenes',
    bx, 764, 14.5, '#9d8fc4', 'left');
}

function drawToast() {
  if (!state.toast || nowSeconds() > state.toastUntil) return;
  g.font = "bold 19px Georgia, 'Times New Roman', serif";
  const w = g.measureText(state.toast).width + 44;
  roundRect(W / 2 - w / 2, 552, w, 40, 20, 'rgba(18,12,46,0.92)', GOLD_DARK);
  text(state.toast, W / 2, 573, 19, '#ffe9b8', 'center', 'bold');
}

function starRow(cx, y, earned, size) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * (size * 2.3);
    g.fillStyle = i < earned ? GOLD : 'rgba(160,145,200,0.4)';
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5;
      const r = k % 2 ? size * 0.45 : size;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath(); g.fill();
  }
}

function drawMenu(t) {
  text('Pick a pair of pictures. Eight differences hide in each pair —',
    W / 2, 116, 21, INK, 'center');
  text('click either picture to mark one. Fewer mistakes, more stars.',
    W / 2, 146, 21, INK, 'center');
  for (let i = 0; i < 6; i++) {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 66 + col * 398, y = 176 + row * 282, w = 372, h = 258;
    roundRect(x, y, w, h, 16, CARD_BG, GOLD_DARK);
    // live miniature of the scene itself
    g.save();
    g.beginPath();
    g.rect(x + 16, y + 16, w - 32, 158);
    g.clip();
    g.translate(x + 16, y + 16);
    g.scale((w - 32) / PANEL_W, 158 / PANEL_H);
    SCENES[i].draw(g, 0, t);
    g.restore();
    roundRect(x + 16, y + 16, w - 32, 158, 8, null, 'rgba(233,180,76,0.6)');
    text((i + 1) + '. ' + SCENES[i].name, x + w / 2, y + 196, 20, INK, 'center', 'bold');
    starRow(x + w / 2 - 52, y + 228, state.progress.stars[i] || 0, 13);
    const best = state.progress.best[i] || 0;
    text(best ? 'best ' + best : 'not solved yet', x + w / 2 + 66, y + 228, 16,
      '#cbb7e8', 'center', 'italic');
    buttons.push({ x, y, w, h, action: () => { startLevel(i); playClick(); } });
  }
  text('Keyboard: 1–6 choose a scene · M sound · H hint · Z lens · P pause',
    W / 2, 768, 16, '#9d8fc4', 'center');
}

function drawWinCard() {
  g.fillStyle = 'rgba(12,8,36,0.62)';
  g.fillRect(0, 0, W, H);
  const allDone = state.progress.stars.every((s) => s > 0);
  const x = W / 2 - 300, y = 196, w = 600, h = 392;
  roundRect(x, y, w, h, 20, '#2e2266', GOLD);
  text(allDone && state.level === 5 ? 'The Observatory is Complete!' : 'Scene Complete!',
    W / 2, y + 52, 36, GOLD, 'center', 'bold');
  text(scene().name + ' — all 8 differences found', W / 2, y + 92, 19, INK, 'center', 'italic');
  starRow(W / 2, y + 140, state.winStars, 30);
  const totalStars = state.progress.stars.reduce((a, b) => a + b, 0);
  text('Score ' + state.score + '   ·   Time ' + formatTime(state.elapsed) +
    '   ·   Mistakes ' + state.mistakes, W / 2, y + 192, 20, INK, 'center', 'bold');
  text('Best streak ×' + state.bestStreak + '   ·   Hints used ' + state.hintsUsed +
    '   ·   Total stars ' + totalStars + '/18', W / 2, y + 226, 17, '#cbb7e8', 'center');
  if (state.level < 5) {
    addButton(W / 2 - 262, y + 262, 250, 54, 'Next Scene →',
      () => { startLevel(state.level + 1); playClick(); },
      { fill: '#6b4d16', size: 21 });
  } else {
    addButton(W / 2 - 262, y + 262, 250, 54, 'Play Again',
      () => { startLevel(0); playClick(); }, { fill: '#6b4d16', size: 21 });
  }
  addButton(W / 2 + 12, y + 262, 250, 54, 'Replay Scene',
    () => { startLevel(state.level); playClick(); }, { size: 21 });
  addButton(W / 2 - 125, y + 328, 250, 48, 'Scene Menu',
    () => { state.screen = 'menu'; state.won = false; playClick(); });
}

function drawPause() {
  g.fillStyle = 'rgba(12,8,36,0.6)';
  g.fillRect(0, 0, W, H);
  roundRect(W / 2 - 220, 286, 440, 220, 18, '#2e2266', GOLD);
  text('Paused', W / 2, 340, 38, GOLD, 'center', 'bold');
  text('The lanterns wait, patiently.', W / 2, 382, 18, INK, 'center', 'italic');
  addButton(W / 2 - 110, 412, 220, 52, 'Resume (P)',
    () => { state.paused = false; playClick(); }, { fill: '#6b4d16', size: 20 });
}

function draw(t) {
  buttons = [];
  canvas.style.cursor = state.screen === 'menu' ? 'pointer' : 'crosshair';
  drawBackdrop(t);
  drawHeader();
  if (state.screen === 'menu') {
    drawMenu(t);
    return;
  }
  drawScenePanel(PANEL_X[0], 0, t);
  drawScenePanel(PANEL_X[1], 1, t);
  drawMarkers(t);
  drawMagnifier(t);
  drawBottomBar();
  drawToast();
  if (state.paused) drawPause();
  if (state.won) drawWinCard();
}

// ------------------------------------------------------------------ input
function canvasPoint(event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - r.left) * W / r.width,
    y: (event.clientY - r.top) * H / r.height,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  state.mouse = { x: p.x, y: p.y, inside: true };
});
canvas.addEventListener('mouseleave', () => { state.mouse.inside = false; });

canvas.addEventListener('click', (event) => {
  canvas.focus();
  const p = canvasPoint(event);
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      b.action();
      return;
    }
  }
  if (state.screen !== 'play') return;
  for (let v = 0; v < 2; v++) {
    const px = PANEL_X[v];
    if (p.x >= px && p.x <= px + PANEL_W && p.y >= PANEL_Y && p.y <= PANEL_Y + PANEL_H) {
      state.crosshair.active = false;
      tryMark(v, p.x - px, p.y - PANEL_Y);
      return;
    }
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'tab') {
    event.preventDefault();
    state.crosshair.panel = 1 - state.crosshair.panel;
    state.crosshair.active = true;
    return;
  }
  if (key >= '1' && key <= '6') { startLevel(Number(key) - 1); playClick(); return; }
  if (key === 'm') { setMuted(!isMuted()); toast(isMuted() ? 'Sound off' : 'Sound on'); return; }
  if (state.screen !== 'play') return;
  const step = event.shiftKey ? 26 : 11;
  const moves = {
    arrowleft: [-step, 0], a: [-step, 0],
    arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step],
    arrowdown: [0, step], s: [0, step],
  };
  if (moves[key]) {
    event.preventDefault();
    state.crosshair.active = true;
    state.crosshair.x = Math.max(8, Math.min(PANEL_W - 8, state.crosshair.x + moves[key][0]));
    state.crosshair.y = Math.max(8, Math.min(PANEL_H - 8, state.crosshair.y + moves[key][1]));
  } else if (key === 'enter' || key === ' ') {
    event.preventDefault();
    if (state.won) {
      startLevel(state.level < 5 ? state.level + 1 : 0);
    } else {
      state.crosshair.active = true;
      tryMark(state.crosshair.panel, state.crosshair.x, state.crosshair.y);
    }
  } else if (key === 'h') useHint();
  else if (key === 'z') { state.magnifier = !state.magnifier; playClick(); }
  else if (key === 'p') { state.paused = !state.paused; playClick(); }
  else if (key === 'r') { startLevel(state.level); playClick(); }
  else if (key === 'escape') { state.screen = 'menu'; state.won = false; playClick(); }
});

// ------------------------------------------------------- screenshot modes
// ?shot=cover|harbor|market|win renders a fixed mid-game moment so the
// entry screenshots are deterministic real renders of this same code.
function applyShotMode() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (!shot) return;
  state.frozenTime = 2.4;
  const presets = {
    cover: { level: 0, found: [2, 4, 5], elapsed: 74, score: 375, streak: 3 },
    harbor: { level: 1, found: [0, 3], elapsed: 51, score: 225, streak: 2 },
    market: { level: 2, found: [2, 4, 6, 7], elapsed: 96, score: 550, streak: 4, hint: true },
    win: { level: 0, found: [0, 1, 2, 3, 4, 5, 6, 7], elapsed: 132, score: 1175, streak: 8, won: true },
    greenhouse: { level: 3, found: [1, 5], elapsed: 63, score: 225, streak: 2 },
    library: { level: 4, found: [2, 6], elapsed: 88, score: 225, streak: 2 },
    snow: { level: 5, found: [3, 5], elapsed: 71, score: 225, streak: 2 },
  };
  if (shot === 'menu') return;
  const preset = presets[shot];
  if (!preset) return;
  startLevel(preset.level);
  state.found = new Set(preset.found);
  state.elapsed = preset.elapsed;
  state.score = preset.score;
  state.streak = preset.streak;
  state.bestStreak = preset.streak;
  state.toast = '';
  if (preset.hint) {
    state.hintIndex = 0;
    state.hintUntil = state.frozenTime + 60;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
  }
  if (preset.won) {
    state.won = true;
    state.winStars = 3;
    state.progress.stars[0] = 3;
  }
}

// ------------------------------------------------------------------- loop
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastFrame) / 1000);
  lastFrame = nowMs;
  if (state.screen === 'play' && !state.paused && !state.won &&
      state.frozenTime === null) {
    state.elapsed += dt;
  }
  state.wrongMarks = state.wrongMarks.filter((m) => nowSeconds() < m.until);
  draw(nowSeconds());
  requestAnimationFrame(frame);
}

applyShotMode();
canvas.focus();
requestAnimationFrame(frame);
