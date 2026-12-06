// Painted pictures for The Lighthouse Keeper's Last Night (second telling).
// Every scene is drawn from canvas paths — layered gradients, silhouettes,
// lamplight — so the game ships no image files. The scene area is 960 x 500;
// the dialogue bar and inventory strip are the engine's job.
//
// A painter gets (c, s, t): the 2d context, the game state, and seconds since
// the page loaded. Rain is deterministic (the streaks only slide with t),
// and lightning is a fixed pulse of t, so a screenshot is a stable render.

export const W = 960;
export const H = 500;

// Small drawing toolkit, kept on one object so painters stay short.
const T = {
  vgrad(c, x0, y0, x1, y1, stops) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    for (const [at, col] of stops) g.addColorStop(at, col);
    return g;
  },
  rglow(c, x, y, r, col) {
    const g = c.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  },
  box(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); },
  disc(c, x, y, rx, ry, col) {
    c.fillStyle = col;
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
  },
  shape(c, pts, col) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i += 1) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath(); c.fill();
  },
  // Deterministic rain: streak i always starts at the same x and only slides.
  rain(c, t, n, x0 = 0, x1 = W) {
    c.strokeStyle = 'rgba(190,215,240,0.32)';
    c.lineWidth = 1.3;
    c.beginPath();
    for (let i = 0; i < n; i += 1) {
      const x = x0 + ((i * 167.7) % (x1 - x0));
      const y = ((i * 91.3 + t * 560) % 520) - 20;
      c.moveTo(x, y);
      c.lineTo(x - 5, y + 15);
    }
    c.stroke();
  },
  // Lightning: a slow, fixed pulse. At the screenshot time (t = 1.25) it is
  // dark, so staged renders never catch a flash mid-frame.
  flash(t) {
    const v = Math.sin(t * 0.55);
    return v > 0 ? v ** 40 : 0;
  },
  planks(c, x, y, w, h, base, seam) {
    T.box(c, x, y, w, h, base);
    c.strokeStyle = seam;
    c.lineWidth = 2;
    for (let px = x + 36; px < x + w; px += 36) {
      c.beginPath(); c.moveTo(px, y); c.lineTo(px, y + h); c.stroke();
    }
  },
};

// ------------------------------------------------------------ item icons ---
// Inventory icons, each drawn in a 44 x 44 box, in the engine's strip.
export function drawIcon(c, id, x, y) {
  c.save();
  c.translate(x, y);
  c.lineWidth = 3;
  if (id === 'key') {
    c.strokeStyle = '#d9a441';
    c.beginPath(); c.arc(12, 26, 9, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(18, 20); c.lineTo(36, 4); c.stroke();
    c.beginPath(); c.moveTo(29, 11); c.lineTo(34, 15); c.moveTo(33, 8); c.lineTo(38, 12); c.stroke();
  } else if (id === 'matches') {
    T.box(c, 8, 12, 30, 20, '#b8433a');
    T.box(c, 8, 12, 30, 6, '#e8dcc0');
    for (const mx of [14, 22, 30]) { T.box(c, mx, 6, 4, 8, '#caa06a'); T.disc(c, mx + 2, 4, 3, 3, '#e2574c'); }
  } else if (id === 'fish') {
    T.shape(c, [[40, 22], [20, 12], [8, 22], [20, 32]], '#9fb6bd');
    T.shape(c, [[40, 22], [45, 13], [45, 31]], '#7d969e');
    T.disc(c, 15, 20, 2.4, 2.4, '#203038');
  } else if (id === 'rope') {
    c.strokeStyle = '#a97e4f';
    c.beginPath(); c.ellipse(20, 26, 13, 8, 0.4, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.ellipse(21, 24, 8, 5, 0.4, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(30, 18); c.quadraticCurveTo(40, 10, 36, 4); c.stroke();
  } else if (id === 'oilcan' || id === 'oilfull') {
    T.shape(c, [[12, 14], [28, 14], [32, 40], [8, 40]], id === 'oilfull' ? '#3f7d5a' : '#7a8894');
    T.shape(c, [[16, 14], [22, 6], [26, 14]], '#54626e');
    c.strokeStyle = '#54626e';
    c.beginPath(); c.moveTo(28, 20); c.quadraticCurveTo(40, 24, 32, 32); c.stroke();
    if (id === 'oilfull') T.disc(c, 20, 28, 4, 6, '#d9a441');
  } else if (id === 'wick') {
    T.box(c, 12, 18, 20, 18, '#e8e2d2');
    c.strokeStyle = '#8a8272';
    c.beginPath(); c.moveTo(15, 24); c.lineTo(29, 24); c.moveTo(15, 30); c.lineTo(29, 30); c.stroke();
    c.strokeStyle = '#5a5348';
    c.beginPath(); c.moveTo(22, 18); c.quadraticCurveTo(24, 10, 20, 5); c.stroke();
  }
  c.restore();
}

// ------------------------------------------------------------------ scenes -
function paintCottage(c, s, t) {
  T.box(c, 0, 0, W, H, T.vgrad(c, 0, 0, 0, H, [[0, '#41301f'], [1, '#271a10']]));
  T.planks(c, 0, 44, W, 356, '#52402a', '#40301d');
  T.box(c, 0, 400, W, 100, T.vgrad(c, 0, 400, 0, H, [[0, '#5d4226'], [1, '#412c18']]));
  // Storm window on the LEFT, rain outside, a pale moon.
  T.box(c, 64, 76, 170, 180, T.vgrad(c, 64, 76, 64, 256, [[0, '#1d3a5c'], [1, '#0e1e33']]));
  c.save();
  c.beginPath(); c.rect(64, 76, 170, 180); c.clip();
  T.rain(c, t, 22, 64, 234);
  c.restore();
  T.disc(c, 196, 116, 15, 15, '#e8eef2');
  c.strokeStyle = '#2e2015'; c.lineWidth = 10; c.strokeRect(64, 76, 170, 180);
  c.beginPath(); c.moveTo(149, 76); c.lineTo(149, 256); c.stroke();
  // Pantry hook with the dried fish, left of centre.
  T.box(c, 300, 118, 8, 58, '#3d2a17');
  if (!s.taken.fish) { c.save(); c.translate(278, 176); drawIcon(c, 'fish', 0, 0); c.restore(); }
  c.fillStyle = '#e8dcc0'; c.font = '13px Georgia, serif'; c.fillText('pantry', 282, 110);
  // Grandad's table, centre, with the key and the matchbox.
  T.box(c, 372, 330, 268, 16, '#7a5a36');
  T.box(c, 386, 346, 14, 74, '#5d4426'); T.box(c, 612, 346, 14, 74, '#5d4426');
  if (!s.taken.key) { c.save(); c.translate(414, 290); c.scale(0.9, 0.9); drawIcon(c, 'key', 0, 0); c.restore(); }
  if (!s.taken.matches) { c.save(); c.translate(534, 294); c.scale(0.9, 0.9); drawIcon(c, 'matches', 0, 0); c.restore(); }
  // Hearth on the RIGHT, fire low.
  T.box(c, 690, 210, 180, 190, '#6e4a3a');
  T.box(c, 718, 258, 124, 142, '#241612');
  T.rglow(c, 780, 360, 95, 'rgba(255,140,50,0.4)');
  T.shape(c, [[752, 398], [780, 320], [808, 398]], '#e86a2a');
  T.shape(c, [[766, 398], [781, 348], [796, 398]], '#f5b93f');
  T.box(c, 682, 196, 196, 16, '#54382c');
  // Woven rug, centre floor.
  T.disc(c, 480, 452, 130, 20, '#7d3b34');
  T.disc(c, 480, 452, 100, 13, '#935048');
  // Door to the jetty, far right edge.
  T.box(c, 880, 150, 76, 250, '#3f5a46');
  T.box(c, 888, 162, 60, 110, '#33503c'); T.box(c, 888, 284, 60, 104, '#33503c');
  T.disc(c, 896, 282, 5, 5, '#d9a441');
}

function paintJetty(c, s, t) {
  const fl = T.flash(t);
  T.box(c, 0, 0, W, H, T.vgrad(c, 0, 0, 0, H, [[0, '#101f31'], [0.55, '#1a3349'], [1, '#0a1622']]));
  if (fl > 0.01) { c.fillStyle = `rgba(210,225,245,${(fl * 0.22).toFixed(3)})`; c.fillRect(0, 0, W, 340); }
  T.disc(c, 120, 58, 30, 30, '#dfe9ee'); T.disc(c, 110, 52, 26, 26, '#101f31');
  // The lighthouse tower, far left, dark against the sky.
  T.shape(c, [[56, 340], [84, 130], [128, 130], [156, 340]], '#222f39');
  T.shape(c, [[84, 130], [128, 130], [122, 96], [90, 96]], '#2d3d48');
  T.box(c, 92, 62, 28, 36, s.flags.lampLit ? '#ffd873' : '#0e151c');
  if (s.flags.lampLit) T.rglow(c, 106, 80, 120, 'rgba(255,210,110,0.5)');
  T.box(c, 86, 54, 40, 10, '#0e151c');
  // Sea with whitecaps and the mail ship, right of centre.
  T.box(c, 0, 318, W, 182, T.vgrad(c, 0, 318, 0, 500, [[0, '#24465f'], [1, '#10273a']]));
  c.strokeStyle = 'rgba(220,238,248,0.5)'; c.lineWidth = 2;
  for (let i = 0; i < 16; i += 1) {
    const y = 336 + ((i * 29) % 140);
    const x = (i * 197 + Math.sin(t * 1.3 + i) * 8) % 940;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 34, y); c.stroke();
  }
  T.shape(c, [[620, 330], [700, 330], [688, 348], [632, 348]], '#0d141c');
  T.box(c, 648, 306, 26, 24, '#1c2836'); T.box(c, 656, 292, 8, 14, '#e8eef2');
  T.disc(c, 666, 316, 3, 3, '#ffd873');
  // Jetty planks.
  T.shape(c, [[180, 500], [180, 428], [880, 428], [940, 500]], '#5d4630');
  for (let px = 190; px < 900; px += 52) {
    c.strokeStyle = '#43301d'; c.beginPath(); c.moveTo(px, 432); c.lineTo(px + 18, 496); c.stroke();
  }
  T.box(c, 240, 372, 14, 60, '#4a3623'); T.box(c, 520, 372, 14, 60, '#4a3623'); T.box(c, 800, 372, 14, 60, '#4a3623');
  // Oil barrel, left of centre.
  T.box(c, 238, 330, 62, 98, '#37586e');
  T.box(c, 238, 352, 62, 7, '#243d4e'); T.box(c, 238, 396, 62, 7, '#243d4e');
  T.disc(c, 269, 330, 31, 8, '#466d87');
  c.fillStyle = '#cfe0ea'; c.font = '12px Georgia, serif'; c.fillText('LAMP OIL', 242, 382);
  // Old Bram's boat, bobbing right of centre.
  const bob = Math.sin(t * 1.2) * 4;
  T.shape(c, [[520, 356 + bob], [648, 356 + bob], [620, 386 + bob], [548, 386 + bob]], '#7d3b34');
  T.box(c, 576, 300 + bob, 7, 58, '#4a3623');
  T.shape(c, [[583, 302 + bob], [583, 348 + bob], [620, 348 + bob]], '#e8e2d2');
  // Storeroom shed, far right.
  T.box(c, 800, 236, 150, 192, '#4c3a28');
  T.shape(c, [[792, 240], [958, 240], [932, 196], [818, 196]], '#33424e');
  T.box(c, 846, 292, 62, 136, '#5d4630');
  T.disc(c, 898, 362, 5, 5, '#d9a441');
  if (!s.flags.shedOpen) {
    T.box(c, 866, 330, 22, 18, '#8a93a0');
    c.strokeStyle = '#8a93a0'; c.lineWidth = 4;
    c.beginPath(); c.arc(877, 324, 7, Math.PI, 0); c.stroke();
  }
  // The cat on the rope coil, centre. Fed, it leaves the rope behind.
  if (!s.flags.catFed) {
    c.save(); c.translate(398, 386); c.scale(0.95, 0.95); drawIcon(c, 'rope', 0, 0); c.restore();
    T.disc(c, 424, 400, 20, 12, '#3a3f4a');
    T.disc(c, 444, 390, 10, 9, '#3a3f4a');
    T.shape(c, [[438, 384], [434, 374], [442, 378]], '#3a3f4a'); T.shape(c, [[448, 382], [450, 372], [454, 380]], '#3a3f4a');
    T.disc(c, 442, 389, 1.8, 1.8, '#ffd873'); T.disc(c, 449, 389, 1.8, 1.8, '#ffd873');
    c.strokeStyle = '#3a3f4a'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(406, 402); c.quadraticCurveTo(390, 390, 398, 378); c.stroke();
  } else if (!s.taken.rope) {
    c.save(); c.translate(398, 384); drawIcon(c, 'rope', 0, 0); c.restore();
  }
  T.rain(c, t + 2, 40);
}

function paintStoreroom(c, s, t) {
  T.box(c, 0, 0, W, H, T.vgrad(c, 0, 0, 0, H, [[0, '#33291c'], [1, '#1f160d']]));
  T.planks(c, 0, 30, W, 380, '#443420', '#332517');
  T.box(c, 0, 410, W, 90, '#2c2114');
  T.rglow(c, 480, 90, 170, 'rgba(255,190,100,0.28)');
  T.disc(c, 480, 74, 16, 20, '#ffd873');
  T.box(c, 478, 40, 4, 18, '#222');
  // Shelves with jars and tins, LEFT wall.
  for (const sy of [168, 262]) {
    T.box(c, 58, sy + 44, 360, 12, '#5d4630');
    for (let i = 0; i < 6; i += 1) {
      const jx = 80 + i * 56;
      T.box(c, jx, sy + 8, 30, 36, ['#7d8a5a', '#9a6a44', '#5a7d8a', '#8a5a6e', '#6e7d4a', '#a98a4f'][i]);
      T.box(c, jx + 3, sy, 24, 9, '#c9b98f');
    }
  }
  // Workbench, RIGHT wall, with the oil can and the spare wick.
  T.box(c, 636, 336, 300, 16, '#6b4e30');
  T.box(c, 652, 352, 14, 70, '#4c3520'); T.box(c, 906, 352, 14, 70, '#4c3520');
  if (!s.taken.oilcan && !s.taken.oilfull) { c.save(); c.translate(694, 288); drawIcon(c, 'oilcan', 0, 0); c.restore(); }
  if (!s.taken.wick) { c.save(); c.translate(794, 292); drawIcon(c, 'wick', 0, 0); c.restore(); }
  // Crates, centre floor, and a barrel of nails.
  T.box(c, 420, 356, 84, 64, '#5d4630'); T.box(c, 440, 306, 64, 52, '#665134');
  c.strokeStyle = '#3d2a17'; c.strokeRect(420, 356, 84, 64); c.strokeRect(440, 306, 64, 52);
  T.disc(c, 830, 448, 44, 12, '#37586e'); T.box(c, 788, 384, 84, 62, '#2f4b61');
  // Door back to the jetty, far LEFT edge.
  T.box(c, 28, 150, 84, 260, '#3f5a46');
  T.disc(c, 38, 286, 5, 5, '#d9a441');
  c.fillStyle = '#e8dcc0'; c.font = '13px Georgia, serif'; c.fillText('back to the jetty', 128, 138);
}

function paintStairs(c, s, t) {
  T.box(c, 0, 0, W, H, T.vgrad(c, 0, 0, 0, H, [[0, '#20282f'], [1, '#10151a']]));
  // Curved tower wall, sweeping the other way.
  c.fillStyle = '#2b363e';
  c.beginPath(); c.moveTo(W, 0); c.quadraticCurveTo(440, 130, 0, 0); c.lineTo(0, H); c.lineTo(W, H); c.closePath(); c.fill();
  c.strokeStyle = '#1a2229'; c.lineWidth = 3;
  for (let i = 0; i < 9; i += 1) {
    c.beginPath(); c.moveTo(W, 60 + i * 52); c.quadraticCurveTo(440, 170 + i * 46, 0, 60 + i * 52); c.stroke();
  }
  // Slit window, RIGHT, rain and the sea beyond.
  T.box(c, 818, 88, 62, 130, '#16283e');
  c.save();
  c.beginPath(); c.rect(818, 88, 62, 130); c.clip();
  T.rain(c, t, 10, 818, 880);
  c.restore();
  c.strokeStyle = '#10161b'; c.lineWidth = 7; c.strokeRect(818, 88, 62, 130);
  // Steps climbing from bottom-right up to the TOP-LEFT door.
  const step = (x, y, w, col) => { T.shape(c, [[x, y], [x + w, y], [x + w - 12, y + 20], [x + 10, y + 20]], col); };
  step(660, 452, 190, '#4a5864'); step(520, 404, 190, '#4a5864'); step(380, 356, 170, '#54626e');
  step(180, 262, 180, '#4a5864'); step(60, 214, 180, '#54626e');
  // The gap, centre-left: splintered boards over a drop.
  T.shape(c, [[380, 322], [420, 306], [408, 330], [426, 318], [420, 344], [384, 342]], '#3a2c1c');
  T.box(c, 388, 330, 96, 8, '#241b11');
  c.fillStyle = '#cfe0ea'; c.font = '13px Georgia, serif';
  c.fillText('rotted through —', 360, 292); c.fillText('a two-metre drop', 360, 310);
  // The overhead beam, and the rope once it is tied.
  T.box(c, 378, 98, 282, 20, '#4c3a24');
  T.box(c, 500, 74, 16, 26, '#332619');
  if (s.flags.ropeTied) {
    c.strokeStyle = '#a97e4f'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(510, 116); c.quadraticCurveTo(550, 200, 522, 288); c.stroke();
    c.beginPath(); c.moveTo(510, 116); c.quadraticCurveTo(470, 190, 494, 280); c.stroke();
  }
  // Door to the lamp room, TOP LEFT.
  T.box(c, 58, 78, 98, 142, '#3f5a46');
  T.disc(c, 68, 154, 5, 5, '#d9a441');
  c.fillStyle = '#e8dcc0'; c.fillText('lamp room', 58, 66);
  // Door down to the jetty, BOTTOM RIGHT.
  T.box(c, 828, 328, 92, 122, '#37434d');
  c.fillStyle = '#e8dcc0'; c.fillText('down', 862, 316);
}

function paintLampRoom(c, s, t) {
  const fl = T.flash(t);
  T.box(c, 0, 0, W, H, T.vgrad(c, 0, 0, 0, H, [[0, '#0c1a2b'], [1, '#122840']]));
  if (fl > 0.01) { c.fillStyle = `rgba(210,225,245,${(fl * 0.18).toFixed(3)})`; c.fillRect(0, 0, W, 360); }
  // Glass panes all around, rain outside, the sea below.
  c.strokeStyle = '#0a1219'; c.lineWidth = 12;
  for (let px = 150; px < W; px += 168) { c.beginPath(); c.moveTo(px, 0); c.lineTo(px + 30, 360); c.stroke(); }
  c.beginPath(); c.moveTo(0, 356); c.lineTo(W, 356); c.stroke();
  T.box(c, 0, 356, W, 144, T.vgrad(c, 0, 356, 0, 500, [[0, '#1d3a56'], [1, '#0c1a29']]));
  c.strokeStyle = 'rgba(220,238,248,0.45)';
  for (let i = 0; i < 10; i += 1) {
    const y = 386 + ((i * 23) % 96);
    const x = (i * 271) % 900;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30, y); c.stroke();
  }
  // The mail ship, turning away once the lamp is lit.
  const shipX = s.flags.lampLit ? 700 + Math.sin(t * 0.4) * 6 : 660;
  T.shape(c, [[shipX, 420], [shipX + 86, 420], [shipX + 72, 440], [shipX + 14, 440]], '#0d141c');
  T.box(c, shipX + 30, 394, 28, 26, '#1c2836'); T.disc(c, shipX + 44, 406, 3, 3, '#ffd873');
  // The great lamp, LEFT of centre, on its pedestal.
  T.box(c, 276, 330, 168, 22, '#26343f');
  T.box(c, 308, 252, 104, 80, '#31424e');
  if (s.flags.lampLit) {
    T.rglow(c, 360, 210, 260, 'rgba(255,205,100,0.55)');
    const sweep = (t * 40) % 1400 - 220;
    T.shape(c, [[360, 210], [sweep, 150], [sweep, 272]], 'rgba(255,220,130,0.20)');
  }
  T.box(c, 316, 148, 88, 108, s.flags.lampLit ? '#ffd873' : '#1a2836');
  c.strokeStyle = '#0a1219'; c.lineWidth = 6; c.strokeRect(316, 148, 88, 108);
  c.beginPath(); c.moveTo(360, 148); c.lineTo(360, 256); c.stroke();
  T.box(c, 304, 132, 112, 16, '#10181f');
  T.shape(c, [[304, 132], [416, 132], [360, 104]], '#10181f');
  if (s.flags.wickIn) T.box(c, 352, 226, 16, 26, '#e8e2d2');
  if (s.flags.oiled) T.disc(c, 360, 300, 26, 8, '#d9a441');
  // The name plate sits high on the right, clear of Mira and the lamp glass.
  c.fillStyle = '#e8dcc0'; c.font = '13px Georgia, serif'; c.fillText('THE GREAT LAMP', 560, 120);
  T.rain(c, t + 5, 30);
}

export const PAINTERS = {
  cottage: paintCottage,
  jetty: paintJetty,
  storeroom: paintStoreroom,
  stairs: paintStairs,
  lamp: paintLampRoom,
};

// ---------------------------------------------------------------- character -
// Mira, the keeper's apprentice: yellow oilskin, red scarf, blue cap — and
// in this telling she carries a small hand lantern that glows once the great
// lamp is lit.
export function drawKeeper(c, x, y, facing, phase, lit) {
  c.save();
  c.translate(x, y);
  c.scale(facing, 1);
  const bob = Math.abs(Math.sin(phase)) * 3;
  c.translate(0, -bob);
  // Legs, swinging as she walks.
  c.strokeStyle = '#3a2c1c';
  c.lineWidth = 5;
  const swing = Math.sin(phase) * 7;
  c.beginPath(); c.moveTo(-5, -4); c.lineTo(-5 - swing, 0); c.stroke();
  c.beginPath(); c.moveTo(5, -4); c.lineTo(5 + swing, 0); c.stroke();
  // Coat: a long oilskin, slightly flared, with a belt.
  T.shape(c, [[-14, 0], [-10, -54], [10, -54], [14, 0]], '#dfa82c');
  T.shape(c, [[-10, -54], [10, -54], [7, -36], [-7, -36]], '#c78f1f');
  T.box(c, -11, -30, 22, 4, '#7a5a1e');
  // Scarf, head, cap.
  T.box(c, -11, -62, 22, 9, '#b03a2e');
  T.disc(c, 0, -72, 10, 11, '#f0c8a0');
  T.shape(c, [[-12, -78], [12, -78], [8, -88], [-8, -88]], '#37586e');
  T.box(c, -12, -80, 24, 3, '#2b4557');
  // Her hand lantern, swinging from her left hand.
  c.strokeStyle = '#8a5a20'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-10, -34); c.lineTo(-18, -22); c.stroke();
  T.box(c, -24, -22, 12, 16, '#2b2b26');
  if (lit) T.rglow(c, -18, -14, 26, 'rgba(255,210,110,0.4)');
  else T.disc(c, -18, -14, 3, 3, '#ffd873');
  c.restore();
}
