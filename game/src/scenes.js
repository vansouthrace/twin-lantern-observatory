// scenes.js — six hand-drawn vector scenes for Twin Lantern Observatory.
// Each scene draws into a 560x460 panel. variant 0 is the left picture,
// variant 1 the right picture; the eight planted differences per scene are
// the only places the two variants diverge. Animations use the same clock
// for both panels, so motion can never fake a difference.

export const PANEL_W = 560;
export const PANEL_H = 460;

function rect(g, x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); }
function circ(g, x, y, r, fill) {
  g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
}
function ell(g, x, y, rx, ry, fill) {
  g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
}
function tri(g, x1, y1, x2, y2, x3, y3, fill) {
  g.fillStyle = fill; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.lineTo(x3, y3); g.closePath(); g.fill();
}
function line(g, x1, y1, x2, y2, stroke, width) {
  g.strokeStyle = stroke; g.lineWidth = width || 2; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
}
function skyGrad(g, top, mid, low) {
  const gr = g.createLinearGradient(0, 0, 0, PANEL_H);
  gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, low);
  g.fillStyle = gr; g.fillRect(0, 0, PANEL_W, PANEL_H);
}
function glow(g, x, y, r, colour) {
  const gr = g.createRadialGradient(x, y, 2, x, y, r);
  gr.addColorStop(0, colour); gr.addColorStop(1, 'rgba(255,190,80,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
}
// A paper lantern hanging from (x, y); sway is shared by both panels.
function lantern(g, x, y, s, body, t, phase) {
  const sway = Math.sin(t * 1.6 + (phase || 0)) * 2.2;
  line(g, x, y - 16 * s, x + sway, y, 'rgba(40,26,60,0.8)', 1.6);
  glow(g, x + sway, y + 10 * s, 30 * s, 'rgba(255,196,92,0.5)');
  ell(g, x + sway, y + 10 * s, 11 * s, 13 * s, body);
  ell(g, x + sway, y + 10 * s, 6 * s, 12 * s, 'rgba(255,240,200,0.55)');
  rect(g, x + sway - 5 * s, y - 4 * s, 10 * s, 3.4 * s, '#5b3a1e');
  rect(g, x + sway - 5 * s, y + 22 * s, 10 * s, 3.4 * s, '#5b3a1e');
  line(g, x + sway, y + 25 * s, x + sway, y + 34 * s, '#c0392b', 2);
}
function pine(g, x, y, s, dark, light) {
  rect(g, x - 3 * s, y - 14 * s, 6 * s, 16 * s, '#4a3220');
  tri(g, x - 24 * s, y - 12 * s, x + 24 * s, y - 12 * s, x, y - 52 * s, dark);
  tri(g, x - 19 * s, y - 38 * s, x + 19 * s, y - 38 * s, x, y - 74 * s, light);
  tri(g, x - 13 * s, y - 62 * s, x + 13 * s, y - 62 * s, x, y - 94 * s, dark);
}
function stars(g, count, seed, t) {
  for (let i = 0; i < count; i++) {
    const x = ((i * 173 + seed * 61) % 540) + 10;
    const y = ((i * 97 + seed * 37) % 210) + 12;
    const tw = 0.55 + 0.45 * Math.sin(t * 2.4 + i * 1.7);
    circ(g, x, y, (i % 5 === 0 ? 2.1 : 1.3), 'rgba(255,246,214,' + tw.toFixed(2) + ')');
  }
}
function litWindow(g, x, y, w, h, fill) {
  rect(g, x - 2, y - 2, w + 4, h + 4, '#3a2a4d');
  rect(g, x, y, w, h, fill);
  line(g, x + w / 2, y, x + w / 2, y + h, '#3a2a4d', 2);
  line(g, x, y + h / 2, x + w, y + h / 2, '#3a2a4d', 2);
}

// ---------------------------------------------------------------- scene 1
function observatoryHill(g, v, t) {
  skyGrad(g, '#1d1850', '#4b2a72', '#c96f4a');
  stars(g, 70, 3, t);
  if (v === 0) { // bright guide star, left only
    glow(g, 92, 58, 26, 'rgba(255,240,190,0.8)');
    circ(g, 92, 58, 4.5, '#fff3c4');
    line(g, 92, 40, 92, 76, 'rgba(255,243,196,0.8)', 2);
    line(g, 74, 58, 110, 58, 'rgba(255,243,196,0.8)', 2);
  }
  if (v === 0) { // comet, left only
    line(g, 300, 96, 362, 52, 'rgba(190,225,255,0.75)', 3);
    line(g, 306, 104, 362, 56, 'rgba(190,225,255,0.4)', 2);
    circ(g, 366, 50, 5, '#eaf6ff');
  }
  // moon: crescent on the left, full on the right
  glow(g, 478, 72, 52, 'rgba(255,236,180,0.55)');
  circ(g, 478, 72, 27, '#f7e7b8');
  if (v === 0) circ(g, 464, 62, 23, '#33235f');
  circ(g, 488, 82, 4, 'rgba(210,190,140,0.7)');
  circ(g, 470, 88, 3, 'rgba(210,190,140,0.6)');
  // rolling hills
  ell(g, 90, 470, 330, 150, '#2c2154');
  ell(g, 500, 485, 330, 165, '#241a47');
  ell(g, 280, 520, 420, 170, '#1c143c');
  // observatory tower and dome
  rect(g, 150, 252, 128, 150, '#e8dcc0');
  rect(g, 150, 252, 128, 16, '#c9b48c');
  for (let i = 0; i < 5; i++) rect(g, 158 + i * 24, 282, 3, 110, 'rgba(120,96,64,0.35)');
  g.fillStyle = '#7a4a8c'; g.beginPath();
  g.arc(214, 254, 74, Math.PI, 0); g.closePath(); g.fill();
  g.fillStyle = '#9668ab'; g.beginPath();
  g.arc(214, 254, 74, Math.PI, Math.PI * 1.45); g.lineTo(214, 254); g.closePath(); g.fill();
  rect(g, 206, 168, 16, 20, '#5b3a6e');
  circ(g, 214, 164, 7, '#e9b44c');
  // dome slit + telescope: aimed high left, lowered right
  const aim = v === 0 ? -0.72 : -0.34;
  g.save(); g.translate(238, 214); g.rotate(aim);
  rect(g, -8, -9, 96, 18, '#d9c9a3');
  rect(g, 74, -12, 18, 24, '#8c5a2b');
  rect(g, -20, -6, 14, 12, '#5b3a1e');
  g.restore();
  circ(g, 238, 214, 11, '#4a3220');
  // door and windows (one window changes colour)
  g.fillStyle = '#5b3a1e'; g.beginPath();
  g.arc(214, 366, 17, Math.PI, 0); g.rect(197, 366, 34, 36); g.fill();
  circ(g, 224, 386, 3, '#e9b44c');
  litWindow(g, 168, 292, 22, 30, v === 0 ? '#ffc95e' : '#57c8b4');
  litWindow(g, 240, 292, 22, 30, '#ffc95e');
  litWindow(g, 203, 322, 22, 26, '#ffd98a');
  // winding path with lantern posts (one lantern missing on the right)
  g.fillStyle = '#8a6f4d'; g.beginPath();
  g.moveTo(200, 460); g.quadraticCurveTo(250, 410, 214, 402);
  g.quadraticCurveTo(300, 420, 340, 460); g.closePath(); g.fill();
  const posts = [[300, 408], [356, 424], [420, 438]];
  posts.forEach(function (p, i) {
    rect(g, p[0] - 2, p[1] - 34, 4, 36, '#3a2a1c');
    if (!(v === 1 && i === 1)) lantern(g, p[0], p[1] - 44, 0.8, '#e4572e', t, i * 1.3);
  });
  // pines (an extra pine stands on the right)
  pine(g, 84, 420, 1.15, '#173d33', '#1f5245');
  pine(g, 128, 438, 0.9, '#173d33', '#1f5245');
  pine(g, 452, 428, 1.0, '#173d33', '#1f5245');
  if (v === 1) pine(g, 508, 414, 0.85, '#173d33', '#1f5245');
  pine(g, 36, 446, 0.8, '#123128', '#1a463a');
  // picket fence (one board missing on the right)
  for (let i = 0; i < 9; i++) {
    if (v === 1 && i === 4) continue;
    const x = 52 + i * 17, y = 414 + Math.sin(i) * 2;
    rect(g, x, y, 9, 30, '#a98a5f');
    tri(g, x, y, x + 9, y, x + 4.5, y - 7, '#a98a5f');
  }
  line(g, 48, 428, 200, 428, '#8a6f4d', 4);
  // fireflies, identical on both panels
  for (let i = 0; i < 9; i++) {
    const x = 60 + ((i * 67) % 440) + Math.sin(t * 0.9 + i * 2.1) * 7;
    const y = 360 + ((i * 41) % 80) + Math.cos(t * 1.1 + i) * 5;
    circ(g, x, y, 2.2, 'rgba(255,230,150,0.85)');
  }
}

// ---------------------------------------------------------------- scene 2
function harborDawn(g, v, t) {
  skyGrad(g, '#7fb2d9', '#f2c48d', '#f7e3bb');
  // sun: larger on the right
  const sunR = v === 0 ? 30 : 40;
  glow(g, 120, 108, 90, 'rgba(255,214,140,0.75)');
  circ(g, 120, 108, sunR, '#ffd166');
  circ(g, 120, 108, sunR - 8, '#ffe29a');
  // clouds drifting in sync
  const drift = (t * 6) % 640 - 40;
  [[drift, 62], [drift + 260, 44], [drift + 470, 78]].forEach(function (c) {
    const x = ((c[0] % 640) + 640) % 640 - 40;
    ell(g, x, c[1], 44, 15, 'rgba(255,250,240,0.9)');
    ell(g, x + 30, c[1] + 5, 34, 12, 'rgba(255,250,240,0.85)');
    ell(g, x - 32, c[1] + 6, 30, 11, 'rgba(255,250,240,0.8)');
  });
  // gulls (one missing on the right)
  const gulls = [[250, 84], [300, 64], [352, 96], [420, 58]];
  gulls.forEach(function (p, i) {
    if (v === 1 && i === 2) return;
    const flap = Math.sin(t * 5 + i * 1.4) * 4;
    g.strokeStyle = '#3d4a5c'; g.lineWidth = 2.4; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(p[0] - 13, p[1] + flap); g.quadraticCurveTo(p[0] - 4, p[1] - 6, p[0], p[1]);
    g.quadraticCurveTo(p[0] + 4, p[1] - 6, p[0] + 13, p[1] + flap);
    g.stroke();
  });
  // sea
  const sea = g.createLinearGradient(0, 252, 0, 460);
  sea.addColorStop(0, '#3e7ca8'); sea.addColorStop(1, '#1f4e73');
  g.fillStyle = sea; g.fillRect(0, 252, PANEL_W, 208);
  for (let i = 0; i < 26; i++) {
    const y = 268 + (i % 9) * 21;
    const x = ((i * 89 + Math.sin(t * 1.3 + i) * 9) % 540) + 8;
    line(g, x, y, x + 26 + (i % 4) * 8, y, 'rgba(255,255,255,0.35)', 2.4);
  }
  // sun glitter path
  for (let i = 0; i < 12; i++) {
    const y = 262 + i * 16, w = 16 + i * 5;
    line(g, 120 - w / 2 + Math.sin(t * 2 + i * 1.8) * 6, y,
      120 + w / 2 + Math.sin(t * 2 + i * 1.8) * 6, y, 'rgba(255,205,110,0.55)', 3);
  }
  // distant headland + lighthouse (stripe colour changes)
  ell(g, 540, 268, 150, 42, '#5c7a68');
  rect(g, 478, 128, 34, 118, '#f4ead8');
  rect(g, 478, 152, 34, 20, v === 0 ? '#c0392b' : '#2471a3');
  rect(g, 478, 196, 34, 20, v === 0 ? '#c0392b' : '#2471a3');
  rect(g, 472, 116, 46, 14, '#37424f');
  litWindow(g, 487, 96, 16, 18, '#ffe9a8');
  tri(g, 470, 96, 520, 96, 495, 74, '#37424f');
  glow(g, 495, 105, 34, 'rgba(255,233,168,0.65)');
  // boats
  function boat(x, y, s, hull, sail, flag) {
    const bob = Math.sin(t * 1.5 + x * 0.05) * 2.4;
    g.save(); g.translate(x, y + bob); g.scale(s, s);
    line(g, 0, -66, 0, 4, '#5b3a1e', 3.4);
    tri(g, 3, -62, 3, -8, 40, -8, sail);
    tri(g, -3, -56, -3, -8, -30, -8, '#f7efdc');
    if (flag) tri(g, 0, -66, 20, -60, 0, -54, '#e4572e');
    g.fillStyle = hull; g.beginPath();
    g.moveTo(-46, 0); g.lineTo(46, 0); g.lineTo(32, 20); g.lineTo(-32, 20);
    g.closePath(); g.fill();
    rect(g, -46, -5, 92, 6, '#e8dcc0');
    g.restore();
  }
  boat(150, 318, 1.05, '#8c4a2f', v === 0 ? '#f2f0e4' : '#f4b942', v === 0);
  boat(322, 344, 0.8, '#2e6f73', '#f7efdc', true);
  boat(430, 300, 0.58, '#5b4a8c', '#efe6f7', true);
  // buoy: moved on the right
  const bx = v === 0 ? 250 : 292;
  const bobY = Math.sin(t * 2 + 1) * 3;
  tri(g, bx - 13, 404 + bobY, bx + 13, 404 + bobY, bx, 372 + bobY, '#e4572e');
  rect(g, bx - 13, 392 + bobY, 26, 7, '#f7efdc');
  circ(g, bx, 368 + bobY, 5, '#ffd166');
  // pier with crates (one crate missing on the right) and lamp
  rect(g, 0, 404, 210, 14, '#7a5a38');
  for (let i = 0; i < 6; i++) rect(g, 12 + i * 36, 404, 8, 46, '#5f452a');
  for (let i = 0; i < 7; i++) line(g, i * 32, 404, i * 32 + 20, 404, '#93744a', 3);
  rect(g, 34, 372, 34, 32, '#b08954'); rect(g, 34, 372, 34, 6, '#8a6a3e');
  rect(g, 72, 380, 28, 24, '#a37c46'); rect(g, 72, 380, 28, 5, '#7d5f34');
  if (v === 0) { rect(g, 44, 342, 28, 28, '#c09a63'); rect(g, 44, 342, 28, 5, '#93744a'); }
  rect(g, 176, 348, 5, 58, '#37424f');
  lantern(g, 178, 336, 0.85, '#f4b942', t, 0.7);
  // harbour houses, one window lit only on the right
  rect(g, 392, 402, 52, 44, '#e8dcc0'); tri(g, 386, 402, 450, 402, 418, 378, '#a84a3a');
  litWindow(g, 404, 416, 14, 16, '#ffd98a');
  litWindow(g, 424, 416, 14, 16, v === 1 ? '#ffd98a' : '#5c6b7a');
  rect(g, 452, 410, 44, 36, '#dcc7a8'); tri(g, 447, 410, 501, 410, 474, 390, '#7a4a8c');
  litWindow(g, 466, 420, 13, 15, '#ffd98a');
}

// ---------------------------------------------------------------- scene 3
function lanternMarket(g, v, t) {
  skyGrad(g, '#a8d4e6', '#d9ecdf', '#f7e8c8');
  circ(g, 500, 56, 26, '#ffd166'); glow(g, 500, 56, 64, 'rgba(255,214,140,0.7)');
  ell(g, 110, 60, 52, 16, 'rgba(255,255,255,0.9)');
  ell(g, 300, 42, 40, 13, 'rgba(255,255,255,0.85)');
  // rooftops behind the stalls
  rect(g, 0, 150, 150, 120, '#e3cfae'); tri(g, -8, 152, 158, 152, 75, 104, '#b05a44');
  rect(g, 400, 140, 160, 130, '#dcc7a8'); tri(g, 392, 142, 568, 142, 480, 92, '#8c5a7a');
  litWindow(g, 44, 186, 24, 30, '#7fb2d9'); litWindow(g, 92, 186, 24, 30, '#7fb2d9');
  litWindow(g, 446, 178, 24, 30, '#7fb2d9'); litWindow(g, 494, 178, 24, 30, '#7fb2d9');
  // ground
  rect(g, 0, 372, PANEL_W, 88, '#d9b98a');
  for (let i = 0; i < 12; i++) ell(g, 26 + i * 47, 402 + (i % 3) * 20, 20, 6, 'rgba(160,120,76,0.4)');
  // strings of lanterns (one lantern missing on the right string)
  function stringRow(y, sag, colours, skip) {
    g.strokeStyle = 'rgba(70,48,80,0.75)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-6, y);
    g.quadraticCurveTo(280, y + sag, 566, y - 8); g.stroke();
    for (let i = 0; i < 8; i++) {
      if (skip === i) continue;
      const u = (i + 0.5) / 8;
      const x = -6 + u * 572;
      const yy = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * (y + sag) + u * u * (y - 8);
      lantern(g, x, yy + 4, 0.92, colours[i % colours.length], t, i * 0.9 + y);
    }
  }
  stringRow(96, 56, ['#e4572e', '#f4b942', '#2e9e8b', '#c95d9e'], -1);
  stringRow(158, 44, ['#f4b942', '#c95d9e', '#e4572e', '#4a7ec2'], v === 1 ? 5 : -1);
  // bunting between stalls (extra pennants on the right)
  const pennants = v === 0 ? 7 : 10;
  for (let i = 0; i < pennants; i++) {
    const x = 196 + i * (168 / pennants);
    const y = 226 + Math.sin((i / pennants) * Math.PI) * 14;
    tri(g, x, y, x + 15, y + 2, x + 7, y + 20,
      ['#e4572e', '#f4b942', '#2e9e8b', '#c95d9e'][i % 4]);
  }
  line(g, 192, 224, 372, 224, 'rgba(70,48,80,0.6)', 2);
  // left stall: striped awning (colour changes), fruit piles
  function stall(x, awnA, awnB) {
    rect(g, x, 300, 168, 74, '#a87c50');
    rect(g, x, 300, 168, 12, '#8a653e');
    rect(g, x + 8, 238, 7, 66, '#6e4f2e'); rect(g, x + 153, 238, 7, 66, '#6e4f2e');
    for (let i = 0; i < 7; i++) {
      g.fillStyle = i % 2 ? awnA : awnB;
      g.beginPath();
      g.moveTo(x - 8 + i * 26, 240); g.lineTo(x + 18 + i * 26, 240);
      g.lineTo(x + 12 + i * 26, 206); g.lineTo(x - 2 + i * 26, 206);
      g.closePath(); g.fill();
    }
    for (let i = 0; i < 7; i++) circ(g, x + 5 + i * 26, 242, 8, i % 2 ? awnA : awnB);
  }
  stall(28, v === 0 ? '#c0392b' : '#2471a3', '#f7efdc');
  stall(364, '#2e7d6b', '#f7efdc');
  // fruit: oranges left stall (one pile turns green on the right)
  function fruitPile(x, y, colour) {
    const pts = [[0, 0], [17, 0], [34, 0], [8, -14], [25, -14], [17, -27]];
    pts.forEach(function (p) {
      circ(g, x + p[0], y + p[1], 9.5, colour);
      circ(g, x + p[0] - 3, y + p[1] - 3, 3, 'rgba(255,255,255,0.45)');
    });
  }
  fruitPile(48, 292, '#e8853d');
  fruitPile(112, 292, v === 0 ? '#d64550' : '#7fb069');
  fruitPile(386, 292, '#8e5aa8');
  fruitPile(452, 292, '#f4b942');
  // hanging sign: sun symbol left, moon symbol right
  rect(g, 252, 252, 56, 44, '#5b3a1e');
  rect(g, 257, 257, 46, 34, '#f2e3c2');
  if (v === 0) {
    circ(g, 280, 274, 10, '#e8a13d');
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      line(g, 280 + Math.cos(a) * 13, 274 + Math.sin(a) * 13,
        280 + Math.cos(a) * 18, 274 + Math.sin(a) * 18, '#e8a13d', 2.6);
    }
  } else {
    circ(g, 280, 274, 12, '#4a5a9e');
    circ(g, 274, 269, 10, '#f2e3c2');
  }
  line(g, 262, 252, 262, 232, '#5b3a1e', 3); line(g, 298, 252, 298, 232, '#5b3a1e', 3);
  // jars on the middle table (one jar colour changes)
  rect(g, 232, 330, 96, 10, '#8a653e');
  rect(g, 240, 340, 8, 34, '#6e4f2e'); rect(g, 312, 340, 8, 34, '#6e4f2e');
  [[248, '#c95d9e'], [276, v === 0 ? '#2e9e8b' : '#e4572e'], [304, '#4a7ec2']]
    .forEach(function (j) {
      g.fillStyle = j[1]; g.beginPath();
      g.moveTo(j[0] - 10, 330); g.quadraticCurveTo(j[0] - 13, 306, j[0] - 5, 300);
      g.lineTo(j[0] + 5, 300); g.quadraticCurveTo(j[0] + 13, 306, j[0] + 10, 330);
      g.closePath(); g.fill();
      rect(g, j[0] - 6, 295, 12, 6, '#5b3a1e');
    });
  // barrels: one moved on the right
  function barrel(x, y) {
    g.fillStyle = '#9a6f42'; g.beginPath();
    g.moveTo(x - 17, y); g.quadraticCurveTo(x - 21, y - 24, x - 15, y - 46);
    g.lineTo(x + 15, y - 46); g.quadraticCurveTo(x + 21, y - 24, x + 17, y);
    g.closePath(); g.fill();
    line(g, x - 19, y - 12, x + 19, y - 12, '#5f452a', 4);
    line(g, x - 19, y - 34, x + 19, y - 34, '#5f452a', 4);
  }
  barrel(66, 446);
  barrel(v === 0 ? 492 : 448, 446);
  // market cat, present only on the left
  if (v === 0) {
    const cx = 322, cy = 430;
    ell(g, cx, cy, 20, 13, '#4a4258');
    circ(g, cx + 18, cy - 12, 11, '#4a4258');
    tri(g, cx + 10, cy - 20, cx + 15, cy - 30, cx + 19, cy - 19, '#4a4258');
    tri(g, cx + 20, cy - 20, cx + 27, cy - 29, cx + 29, cy - 17, '#4a4258');
    circ(g, cx + 15, cy - 13, 2, '#ffd166'); circ(g, cx + 22, cy - 13, 2, '#ffd166');
    g.strokeStyle = '#4a4258'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - 18, cy - 2);
    g.quadraticCurveTo(cx - 34, cy - 16 + Math.sin(t * 2.2) * 4, cx - 30, cy - 30);
    g.stroke();
  }
}

// ---------------------------------------------------------------- scene 4
function glassGreenhouse(g, v, t) {
  skyGrad(g, '#bfe3d0', '#e6f2d8', '#f7ecc8');
  circ(g, 74, 62, 24, '#ffd166'); glow(g, 74, 62, 70, 'rgba(255,220,150,0.7)');
  // glass roof panes
  g.strokeStyle = 'rgba(90,130,120,0.55)'; g.lineWidth = 3;
  for (let i = 0; i <= 7; i++) line(g, i * 80, 0, 280 + (i - 3.5) * 46, 128, 'rgba(90,130,120,0.5)', 3);
  line(g, 0, 128, PANEL_W, 128, 'rgba(90,130,120,0.65)', 4);
  for (let i = 0; i <= 7; i++) line(g, i * 80, 128, i * 80, 460, 'rgba(90,130,120,0.35)', 3);
  // distant garden through the glass
  ell(g, 90, 330, 190, 90, 'rgba(120,180,130,0.55)');
  ell(g, 480, 340, 200, 95, 'rgba(100,165,120,0.5)');
  rect(g, 0, 392, PANEL_W, 68, '#c9a878');
  for (let i = 0; i < 8; i++) line(g, i * 80, 392, i * 80 - 30, 460, 'rgba(140,105,66,0.6)', 3);
  // hanging plants (one missing on the right)
  function hanging(x, y, s) {
    line(g, x, 128, x, y, '#6e4f2e', 2.4);
    tri(g, x - 20 * s, y, x + 20 * s, y, x + 13 * s, y + 24 * s, '#b05a44');
    tri(g, x - 20 * s, y, x - 13 * s, y + 24 * s, x, y, '#9a4a38');
    for (let i = -2; i <= 2; i++) {
      const sway = Math.sin(t * 1.4 + x + i) * 3;
      ell(g, x + i * 11 * s + sway, y + 30 * s + Math.abs(i) * 4, 8 * s, 13 * s,
        i % 2 ? '#2e7d5b' : '#3f9e70');
    }
    circ(g, x, y - 6 * s, 12 * s, '#3f9e70');
    circ(g, x - 13 * s, y - 2 * s, 9 * s, '#2e7d5b');
    circ(g, x + 13 * s, y - 2 * s, 9 * s, '#57b47e');
  }
  hanging(92, 196, 1);
  hanging(280, 176, 1.15);
  if (v === 0) hanging(468, 196, 1);
  // tall palm left, fern right (fern taller on the right)
  function palm(x, y, s) {
    g.strokeStyle = '#7a5a38'; g.lineWidth = 9 * s; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8 * s, y - 70 * s, x + 20 * s, y - 128 * s); g.stroke();
    for (let i = 0; i < 7; i++) {
      const a = -2.7 + i * 0.42;
      const sway = Math.sin(t * 1.2 + i) * 3;
      g.strokeStyle = i % 2 ? '#2e7d5b' : '#3f9e70'; g.lineWidth = 5 * s;
      g.beginPath(); g.moveTo(x + 20 * s, y - 128 * s);
      g.quadraticCurveTo(x + 20 * s + Math.cos(a) * 52 * s,
        y - 128 * s + Math.sin(a) * 40 * s - 14 * s,
        x + 20 * s + Math.cos(a) * 84 * s + sway,
        y - 128 * s + Math.sin(a) * 62 * s + 22 * s);
      g.stroke();
    }
    tri(g, x - 26 * s, y, x + 26 * s, y, x + 18 * s, y + 40 * s, '#a84a3a');
    tri(g, x - 26 * s, y, x - 18 * s, y + 40 * s, x, y, '#8c3a2e');
  }
  palm(84, 404, 1);
  palm(476, 404, v === 0 ? 0.78 : 1.02);
  // flower bench: pots in a row (one pot missing on the right,
  // and the middle flowers change colour)
  rect(g, 150, 356, 260, 12, '#8a653e');
  rect(g, 162, 368, 10, 40, '#6e4f2e'); rect(g, 388, 368, 10, 40, '#6e4f2e');
  function flowerPot(x, colour) {
    tri(g, x - 17, 356, x + 17, 356, x + 12, 326, '#b05a44');
    tri(g, x - 17, 356, x - 12, 326, x, 356, '#9a4a38');
    for (let i = -1; i <= 1; i++) {
      line(g, x, 328, x + i * 13, 300 - Math.abs(i) * -4, '#2e7d5b', 3);
      for (let p = 0; p < 5; p++) {
        const a = p * Math.PI * 2 / 5 + t * 0.15;
        circ(g, x + i * 13 + Math.cos(a) * 7, 296 + Math.cos(i) * 2 + Math.sin(a) * 7, 6, colour);
      }
      circ(g, x + i * 13, 296 + Math.cos(i) * 2, 4.4, '#ffd166');
    }
    ell(g, x - 12, 322, 9, 5, '#3f9e70'); ell(g, x + 12, 322, 9, 5, '#2e7d5b');
  }
  flowerPot(188, '#c95d9e');
  flowerPot(252, v === 0 ? '#e4572e' : '#4a7ec2');
  if (v === 0) flowerPot(316, '#f4b942');
  flowerPot(380, '#8e5aa8');
  // watering can: moved on the right
  const canX = v === 0 ? 196 : 352;
  g.fillStyle = '#2e8b8b'; g.beginPath();
  g.moveTo(canX - 24, 444); g.lineTo(canX + 24, 444); g.lineTo(canX + 18, 408);
  g.lineTo(canX - 18, 408); g.closePath(); g.fill();
  line(g, canX + 18, 420, canX + 48, 398, '#2e8b8b', 8);
  circ(g, canX + 52, 396, 8, '#247070');
  g.strokeStyle = '#247070'; g.lineWidth = 5;
  g.beginPath(); g.arc(canX - 6, 410, 18, Math.PI, 0); g.stroke();
  for (let i = 0; i < 4; i++) {
    const dy = ((t * 46 + i * 13) % 34);
    circ(g, canX + 54 + i * 3, 404 + dy, 2.2, 'rgba(90,170,220,0.8)');
  }
  // butterfly, left only, fluttering in sync position
  if (v === 0) {
    const bx = 356 + Math.sin(t * 0.9) * 16, by = 212 + Math.cos(t * 1.7) * 10;
    const flap = 0.45 + Math.abs(Math.sin(t * 9)) * 0.55;
    ell(g, bx - 13 * flap, by - 6, 14 * flap, 9, '#c95d9e');
    ell(g, bx + 13 * flap, by - 6, 14 * flap, 9, '#e08ab8');
    ell(g, bx - 10 * flap, by + 7, 10 * flap, 7, '#8e5aa8');
    ell(g, bx + 10 * flap, by + 7, 10 * flap, 7, '#a87ac2');
    ell(g, bx, by, 3.4, 12, '#3a2a4d');
  }
  // mushrooms by the palm (an extra one on the right)
  function mushroom(x, y, s) {
    rect(g, x - 4 * s, y - 12 * s, 8 * s, 12 * s, '#f2e3c2');
    g.fillStyle = '#c0392b'; g.beginPath();
    g.arc(x, y - 12 * s, 14 * s, Math.PI, 0); g.closePath(); g.fill();
    circ(g, x - 6 * s, y - 18 * s, 2.6 * s, '#fff3e0');
    circ(g, x + 5 * s, y - 22 * s, 2.2 * s, '#fff3e0');
  }
  mushroom(142, 452, 1);
  if (v === 1) mushroom(172, 454, 0.75);
  // seedling tray with sprout count changing
  rect(g, 428, 428, 104, 18, '#6e4f2e');
  const sprouts = v === 0 ? 5 : 3;
  for (let i = 0; i < sprouts; i++) {
    const x = 444 + i * 20;
    line(g, x, 428, x, 412, '#2e7d5b', 3);
    ell(g, x - 7, 408, 8, 4.6, '#57b47e');
    ell(g, x + 7, 408, 8, 4.6, '#3f9e70');
  }
  // bee circling the bench flowers (both panels, same path)
  const beeX = 280 + Math.cos(t * 1.9) * 92, beeY = 262 + Math.sin(t * 2.6) * 22;
  ell(g, beeX, beeY, 9, 7, '#f4b942');
  line(g, beeX - 3, beeY - 6, beeX - 3, beeY + 6, '#3a2a1c', 3.4);
  line(g, beeX + 3, beeY - 6, beeX + 3, beeY + 6, '#3a2a1c', 3.4);
  ell(g, beeX - 2, beeY - 10, 8, 4, 'rgba(255,255,255,0.75)');
}

// ---------------------------------------------------------------- scene 5
function librarySmallHours(g, v, t) {
  skyGrad(g, '#2c2154', '#3d2a63', '#54386e');
  rect(g, 0, 384, PANEL_W, 76, '#4a3220');
  for (let i = 0; i < 9; i++) line(g, i * 70, 384, i * 70 - 24, 460, 'rgba(30,18,10,0.55)', 3);
  ell(g, 280, 428, 190, 30, '#7a3049');
  ell(g, 280, 428, 160, 23, '#8c3a56');
  ell(g, 280, 428, 120, 16, '#7a3049');
  // arched window with moon and stars
  g.fillStyle = '#191238'; g.beginPath();
  g.arc(486, 128, 46, Math.PI, 0); g.rect(440, 128, 92, 150); g.fill();
  g.strokeStyle = '#8a6a3e'; g.lineWidth = 7; g.beginPath();
  g.arc(486, 128, 46, Math.PI, 0); g.lineTo(532, 278); g.lineTo(440, 278);
  g.closePath(); g.stroke();
  stars(g, 16, 9, t);
  circ(g, 500, 116, 17, '#f7e7b8');
  circ(g, 492, 110, 14, '#191238');
  line(g, 486, 84, 486, 278, '#8a6a3e', 4);
  line(g, 440, 190, 532, 190, '#8a6a3e', 4);
  // bookshelves: three rows of spines (one spine colour, one leaning book)
  const spineCols = ['#a84a3a', '#2e6f73', '#c9a227', '#5b4a8c', '#3f7d4e', '#b06a8c', '#4a6fa5'];
  function shelfRow(x, y, count, seed) {
    rect(g, x - 8, y + 62, count * 21 + 18, 9, '#5f452a');
    for (let i = 0; i < count; i++) {
      const h = 48 + ((i * 13 + seed * 7) % 14);
      let col = spineCols[(i + seed) % spineCols.length];
      if (v === 1 && seed === 2 && i === 6) col = '#e8e3d5';
      const lean = (v === 1 && seed === 5 && i === count - 1) ? 0.16 : 0;
      g.save(); g.translate(x + i * 21 + 9, y + 62); g.rotate(lean);
      rect(g, -8, -h, 16, h, col);
      rect(g, -8, -h + 7, 16, 3, 'rgba(255,240,200,0.65)');
      rect(g, -8, -12, 16, 3, 'rgba(255,240,200,0.5)');
      g.restore();
    }
  }
  rect(g, 24, 52, 300, 252, '#3d2a18');
  shelfRow(40, 66, 13, 2);
  shelfRow(40, 148, 13, 5);
  shelfRow(40, 230, 13, 8);
  // rolling ladder: shifted right on the right panel
  const ladX = v === 0 ? 296 : 336;
  line(g, ladX, 66, ladX - 34, 392, '#8a653e', 7);
  line(g, ladX + 34, 66, ladX, 392, '#8a653e', 7);
  for (let i = 0; i < 8; i++) {
    const u = i / 7;
    line(g, ladX - 34 * u, 92 + u * 282, ladX + 34 - 34 * u, 92 + u * 282, '#a87c50', 5);
  }
  circ(g, ladX - 34, 398, 9, '#37424f'); circ(g, ladX, 398, 9, '#37424f');
  // fireplace with animated flames (an extra log on the right)
  rect(g, 356, 292, 118, 96, '#6e4a3a');
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++)
    rect(g, 360 + c * 29 + (r % 2) * 12, 296 + r * 23, 24, 18, 'rgba(255,220,190,0.12)');
  rect(g, 348, 282, 134, 13, '#8a653e');
  g.fillStyle = '#241612'; g.beginPath();
  g.arc(415, 348, 34, Math.PI, 0); g.rect(381, 348, 68, 40); g.fill();
  const flick = Math.sin(t * 7) * 4 + Math.sin(t * 11.3) * 2.4;
  tri(g, 392, 384, 438, 384, 415, 330 + flick, '#e4572e');
  tri(g, 400, 384, 430, 384, 415, 344 + flick, '#f4a942');
  tri(g, 407, 384, 423, 384, 415, 358 + flick * 0.6, '#ffe29a');
  rect(g, 394, 380, 44, 9, '#4a2c18');
  if (v === 1) { g.save(); g.translate(415, 374); g.rotate(0.5); rect(g, -22, -4, 44, 8, '#5f3a20'); g.restore(); }
  glow(g, 415, 362, 62, 'rgba(255,150,60,0.4)');
  // mantel candles (one missing on the right)
  function candle(x, y) {
    rect(g, x - 4, y - 22, 8, 22, '#f2e3c2');
    ell(g, x, y - 29, 4, 7, '#ffb84d');
    glow(g, x, y - 29, 20, 'rgba(255,190,90,0.55)');
  }
  candle(372, 282);
  if (v === 0) candle(458, 282);
  // wall clock: hands tell a different hour
  circ(g, 372, 108, 34, '#f2e3c2');
  g.strokeStyle = '#8a653e'; g.lineWidth = 6;
  g.beginPath(); g.arc(372, 108, 34, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    circ(g, 372 + Math.cos(a) * 27, 108 + Math.sin(a) * 27, 2, '#5b3a1e');
  }
  const hourA = (v === 0 ? 11 : 3) * Math.PI / 6 - Math.PI / 2;
  line(g, 372, 108, 372 + Math.cos(hourA) * 17, 108 + Math.sin(hourA) * 17, '#3a2a1c', 4.4);
  line(g, 372, 108, 372 + 6, 108 - 25, '#3a2a1c', 3);
  circ(g, 372, 108, 3.6, '#a84a3a');
  // armchair and reading lamp (shade colour changes)
  ell(g, 150, 398, 62, 20, '#5b3049');
  g.fillStyle = '#7a3a56'; g.beginPath();
  g.arc(150, 348, 52, Math.PI, 0); g.rect(98, 348, 104, 52); g.fill();
  ell(g, 104, 384, 18, 26, '#8c4664'); ell(g, 196, 384, 18, 26, '#8c4664');
  rect(g, 116, 376, 68, 26, '#a85577');
  rect(g, 128, 340, 44, 40, '#c9a227');
  rect(g, 134, 346, 32, 28, '#d9b84a');
  line(g, 252, 404, 252, 322, '#37424f', 5);
  ell(g, 252, 408, 22, 6, '#37424f');
  tri(g, 224, 324, 280, 324, 264, 286, v === 0 ? '#e8a13d' : '#2e9e8b');
  tri(g, 224, 324, 252, 324, 252, 286, 'rgba(255,255,255,0.22)');
  glow(g, 252, 322, 52, 'rgba(255,205,110,0.5)');
  // globe on a stand: continents shift on the right
  line(g, 64, 404, 64, 366, '#8a653e', 6);
  ell(g, 64, 408, 24, 6, '#6e4f2e');
  circ(g, 64, 332, 33, '#4a7ec2');
  const shift = v === 0 ? 0 : 15;
  ell(g, 48 + shift, 320, 14, 10, '#57b47e');
  ell(g, 76 + shift * 0.6, 344, 12, 9, '#3f9e70');
  ell(g, 58 + shift, 352, 9, 7, '#57b47e');
  g.strokeStyle = 'rgba(240,230,200,0.7)'; g.lineWidth = 2.4;
  g.beginPath(); g.arc(64, 332, 37, 0.5, 2.4); g.stroke();
  // sleeping cat on the rug (both panels)
  const breathe = Math.sin(t * 1.6) * 1.4;
  ell(g, 330, 436, 30, 13 + breathe, '#d98a4a');
  circ(g, 358, 430, 12, '#d98a4a');
  tri(g, 350, 421, 353, 412, 358, 420, '#d98a4a');
  tri(g, 360, 420, 366, 412, 368, 421, '#d98a4a');
  line(g, 352, 431, 358, 431, '#7a4a20', 2);
  g.strokeStyle = '#d98a4a'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(302, 440); g.quadraticCurveTo(282, 428, 288, 416); g.stroke();
  // open book left on the chair arm
  tri(g, 196, 372, 220, 364, 220, 380, '#f7efdc');
  tri(g, 220, 364, 244, 372, 244, 388, '#efe2c4');
}

// ---------------------------------------------------------------- scene 6
function snowVillage(g, v, t) {
  skyGrad(g, '#232a5e', '#4a4a8c', '#8c7ab0');
  stars(g, 46, 5, t);
  glow(g, 66, 64, 48, 'rgba(255,240,200,0.5)');
  circ(g, 66, 64, 24, '#f7e7b8');
  circ(g, 58, 58, 20, '#2c3168');
  // falling snow, identical flakes on both panels
  for (let i = 0; i < 70; i++) {
    const x = ((i * 83 + Math.sin(t * 0.8 + i) * 12) % 560 + 560) % 560;
    const y = ((i * 61 + t * (26 + (i % 5) * 7)) % 470 + 470) % 470;
    circ(g, x, y, 1.6 + (i % 3) * 0.8, 'rgba(255,255,255,0.85)');
  }
  ell(g, 80, 500, 340, 130, '#e8eef7');
  ell(g, 500, 510, 340, 140, '#dfe8f4');
  rect(g, 0, 408, PANEL_W, 52, '#eef3fa');
  // houses with snowy roofs and lit windows
  function house(x, y, w, h, wall, roof) {
    rect(g, x, y, w, h, wall);
    tri(g, x - 10, y + 4, x + w + 10, y + 4, x + w / 2, y - 46, roof);
    tri(g, x - 10, y + 4, x + w + 10, y + 4, x + w / 2, y - 46, 'rgba(255,255,255,0.0)');
    g.fillStyle = '#ffffff'; g.beginPath();
    g.moveTo(x - 10, y + 4); g.lineTo(x + w / 2, y - 46); g.lineTo(x + w + 10, y + 4);
    g.lineTo(x + w - 4, y + 4); g.lineTo(x + w / 2, y - 34); g.lineTo(x + 4, y + 4);
    g.closePath(); g.fill();
  }
  house(36, 292, 118, 116, '#a84a3a', '#6e3428');
  litWindow(g, 56, 318, 24, 30, '#ffd98a');
  litWindow(g, 102, 318, 24, 30, '#ffd98a');
  rect(g, 80, 362, 28, 46, '#5b3a1e'); circ(g, 101, 386, 3, '#e9b44c');
  // chimney smoke: three puffs left, five right
  rect(g, 122, 238, 20, 34, '#7a4a3a');
  const puffs = v === 0 ? 3 : 5;
  for (let i = 0; i < puffs; i++) {
    const u = ((t * 0.24 + i / puffs) % 1);
    circ(g, 132 + u * 26 + Math.sin(t + i) * 3, 232 - u * 62, 7 + u * 13,
      'rgba(240,240,248,' + (0.75 - u * 0.55).toFixed(2) + ')');
  }
  house(404, 300, 112, 108, '#4a6fa5', '#33475e');
  litWindow(g, 424, 324, 24, 30, v === 0 ? '#ffd98a' : '#5c6b7a');
  litWindow(g, 468, 324, 24, 30, '#ffd98a');
  rect(g, 446, 364, 28, 44, '#3a2a4d');
  // church tower in the middle distance, clock hands differ
  rect(g, 252, 216, 56, 192, '#d9cbb2');
  tri(g, 242, 218, 318, 218, 280, 138, '#4a4a72');
  tri(g, 258, 182, 302, 182, 280, 138, '#ffffff');
  circ(g, 280, 132, 6, '#e9b44c');
  circ(g, 280, 256, 22, '#f7efdc');
  g.strokeStyle = '#8a653e'; g.lineWidth = 4;
  g.beginPath(); g.arc(280, 256, 22, 0, Math.PI * 2); g.stroke();
  const chA = (v === 0 ? 6 : 9) * Math.PI / 6 - Math.PI / 2;
  line(g, 280, 256, 280 + Math.cos(chA) * 12, 256 + Math.sin(chA) * 12, '#3a2a1c', 3.6);
  line(g, 280, 256, 280, 240, '#3a2a1c', 2.6);
  g.fillStyle = '#5b3a1e'; g.beginPath();
  g.arc(280, 372, 16, Math.PI, 0); g.rect(264, 372, 32, 36); g.fill();
  litWindow(g, 268, 300, 24, 34, '#ffd98a');
  // big decorated pine (star missing on the right)
  pine(g, 196, 430, 1.5, '#173d33', '#1f5245');
  const baubles = ['#e4572e', '#f4b942', '#c95d9e', '#4a7ec2', '#e4572e', '#f4b942'];
  baubles.forEach(function (c, i) {
    const bx = 196 + Math.sin(i * 2.4) * (16 + i * 4);
    const by = 330 + i * 15;
    circ(g, bx, by, 5, c);
    circ(g, bx - 1.6, by - 1.6, 1.7, 'rgba(255,255,255,0.8)');
  });
  if (v === 0) {
    glow(g, 196, 282, 26, 'rgba(255,220,130,0.8)');
    g.fillStyle = '#ffd166'; g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const r = i % 2 ? 6 : 14;
      const px = 196 + Math.cos(a) * r, py = 282 + Math.sin(a) * r;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath(); g.fill();
  }
  pine(g, 356, 438, 1.05, '#173d33', '#1f5245');
  pine(g, 528, 446, 0.9, '#123128', '#1a463a');
  // string lights between houses (one bulb colour changes)
  g.strokeStyle = 'rgba(40,30,60,0.7)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(154, 300); g.quadraticCurveTo(280, 348, 404, 306); g.stroke();
  for (let i = 0; i < 9; i++) {
    const u = (i + 0.5) / 9;
    const x = (1 - u) * (1 - u) * 154 + 2 * (1 - u) * u * 280 + u * u * 404;
    const y = (1 - u) * (1 - u) * 300 + 2 * (1 - u) * u * 348 + u * u * 306;
    let col = ['#e4572e', '#f4b942', '#2e9e8b', '#c95d9e'][i % 4];
    if (v === 1 && i === 4) col = '#ffffff';
    const tw = 0.75 + 0.25 * Math.sin(t * 3 + i * 1.9);
    glow(g, x, y + 8, 15 * tw, 'rgba(255,210,130,0.55)');
    circ(g, x, y + 8, 4.6, col);
  }
  // snowman: scarf colour changes, carrot longer on the right
  const sx = 104, sy = 444;
  circ(g, sx, sy - 18, 30, '#ffffff');
  circ(g, sx, sy - 58, 21, '#ffffff');
  circ(g, sx, sy - 88, 15, '#ffffff');
  circ(g, sx - 5, sy - 92, 2.4, '#2c2c3c'); circ(g, sx + 5, sy - 92, 2.4, '#2c2c3c');
  tri(g, sx, sy - 88, sx + (v === 0 ? 20 : 32), sy - 84, sx, sy - 82, '#e8853d');
  rect(g, sx - 14, sy - 76, 28, 9, v === 0 ? '#c0392b' : '#2471a3');
  rect(g, sx + 6, sy - 68, 9, 24, v === 0 ? '#c0392b' : '#2471a3');
  circ(g, sx, sy - 62, 3, '#2c2c3c'); circ(g, sx, sy - 50, 3, '#2c2c3c');
  line(g, sx - 18, sy - 62, sx - 44, sy - 84, '#5b3a1e', 4);
  line(g, sx + 18, sy - 62, sx + 42, sy - 78, '#5b3a1e', 4);
  rect(g, sx - 13, sy - 108, 26, 7, '#2c2c3c');
  rect(g, sx - 9, sy - 128, 18, 21, '#2c2c3c');
  // red sled: moved on the right
  const sledX = v === 0 ? 448 : 392;
  g.strokeStyle = '#8c3a2e'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(sledX - 42, 448); g.lineTo(sledX + 34, 448);
  g.quadraticCurveTo(sledX + 52, 448, sledX + 50, 434); g.stroke();
  for (let i = 0; i < 4; i++) rect(g, sledX - 38 + i * 20, 428, 15, 7, '#c0392b');
  line(g, sledX - 30, 435, sledX - 30, 448, '#8c3a2e', 4);
  line(g, sledX + 24, 435, sledX + 24, 448, '#8c3a2e', 4);
  // icicles under the left roof (fewer on the right)
  const icicles = v === 0 ? 6 : 3;
  for (let i = 0; i < icicles; i++) {
    const x = 48 + i * 19;
    tri(g, x, 298, x + 8, 298, x + 4, 318 + (i % 3) * 7, 'rgba(210,235,250,0.92)');
  }
  // footprints in the snow (both panels)
  for (let i = 0; i < 6; i++) {
    ell(g, 210 + i * 26, 442 - (i % 2) * 8, 7, 3.6, 'rgba(170,190,215,0.8)');
  }
}

export const SCENES = [
  {
    id: 'observatory', name: 'Observatory Hill at Dusk', draw: observatoryHill,
    diffs: [
      { x: 92, y: 58, r: 30, label: 'The guide star has vanished' },
      { x: 362, y: 56, r: 34, label: 'The comet is gone' },
      { x: 478, y: 72, r: 34, label: 'The moon is full now' },
      { x: 300, y: 168, r: 42, label: 'The telescope aims lower' },
      { x: 179, y: 307, r: 26, label: 'A window turned teal' },
      { x: 356, y: 380, r: 30, label: 'A path lantern is missing' },
      { x: 508, y: 360, r: 40, label: 'An extra pine appeared' },
      { x: 120, y: 428, r: 26, label: 'A fence board is missing' },
    ],
  },
  {
    id: 'harbor', name: 'Harbor at Dawn', draw: harborDawn,
    diffs: [
      { x: 120, y: 108, r: 46, label: 'The sun grew larger' },
      { x: 352, y: 96, r: 28, label: 'A gull flew away' },
      { x: 495, y: 174, r: 36, label: 'The lighthouse stripes changed' },
      { x: 150, y: 268, r: 44, label: 'The big sail turned gold' },
      { x: 160, y: 252, r: 26, label: 'The boat flag is missing' },
      { x: 271, y: 390, r: 34, label: 'The buoy drifted right' },
      { x: 58, y: 356, r: 30, label: 'A crate is missing' },
      { x: 431, y: 424, r: 24, label: 'A house window lit up' },
    ],
  },
  {
    id: 'market', name: 'Lantern Market at Noon', draw: lanternMarket,
    diffs: [
      { x: 405, y: 196, r: 30, label: 'A string lantern is missing' },
      { x: 280, y: 238, r: 40, label: 'More bunting pennants' },
      { x: 112, y: 224, r: 48, label: 'The awning turned blue' },
      { x: 129, y: 278, r: 34, label: 'The apples turned green' },
      { x: 280, y: 274, r: 30, label: 'The sign shows a moon' },
      { x: 276, y: 314, r: 26, label: 'A jar changed colour' },
      { x: 470, y: 422, r: 36, label: 'A barrel moved left' },
      { x: 322, y: 424, r: 38, label: 'The market cat is gone' },
    ],
  },
  {
    id: 'greenhouse', name: 'The Glass Greenhouse', draw: glassGreenhouse,
    diffs: [
      { x: 468, y: 222, r: 40, label: 'A hanging plant is missing' },
      { x: 476, y: 318, r: 48, label: 'The fern grew taller' },
      { x: 252, y: 302, r: 36, label: 'The flowers turned blue' },
      { x: 316, y: 310, r: 34, label: 'A flower pot is missing' },
      { x: 196, y: 424, x2: 352, y2: 424, r: 40, label: 'The watering can moved' },
      { x: 356, y: 212, r: 36, label: 'The butterfly flew away' },
      { x: 157, y: 440, r: 30, label: 'An extra mushroom grew' },
      { x: 480, y: 416, r: 36, label: 'Fewer seedlings sprouted' },
    ],
  },
  {
    id: 'library', name: 'Library of Small Hours', draw: librarySmallHours,
    diffs: [
      { x: 175, y: 100, r: 30, label: 'A book spine turned pale' },
      { x: 302, y: 182, r: 34, label: 'A book leans now' },
      { x: 316, y: 230, r: 44, label: 'The ladder rolled right' },
      { x: 415, y: 376, r: 34, label: 'An extra log on the fire' },
      { x: 458, y: 262, r: 28, label: 'A mantel candle is missing' },
      { x: 372, y: 108, r: 38, label: 'The clock tells another hour' },
      { x: 252, y: 306, r: 34, label: 'The lamp shade turned teal' },
      { x: 64, y: 332, r: 38, label: 'The globe has turned' },
    ],
  },
  {
    id: 'snow', name: 'Snow Village Evening', draw: snowVillage,
    diffs: [
      { x: 142, y: 196, r: 40, label: 'More chimney smoke puffs' },
      { x: 436, y: 339, r: 28, label: 'A house window went dark' },
      { x: 280, y: 256, r: 30, label: 'The church clock changed' },
      { x: 196, y: 282, r: 30, label: 'The pine star is missing' },
      { x: 280, y: 334, r: 28, label: 'A string bulb turned white' },
      { x: 104, y: 382, r: 42, label: 'The scarf turned blue' },
      { x: 420, y: 438, r: 44, label: 'The sled moved left' },
      { x: 86, y: 308, r: 36, label: 'Fewer icicles hang' },
    ],
  },
];
