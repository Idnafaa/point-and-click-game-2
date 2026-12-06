// The Lighthouse Keeper's Last Night (second telling) — the engine.
// A classic point-and-click, organised as one Night class: it holds the
// state, walks Mira to whatever was clicked, and then acts on it. Click an
// inventory item to pick it up in her hand, then click a hotspot to use it
// there; click an item twice to look at it. The canvas is 960 x 640: a
// 960 x 500 painted scene, a dialogue bar, and an inventory strip below.
// Everything runs offline from static files.
import { ITEMS, SCENES, LOOKS, HINTS, VIEW, NIGHT_START_MINUTES } from './data.js';
import { PAINTERS, drawKeeper, drawIcon } from './art.js';
import { sfx } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const { W, DIALOGUE_Y, INV_Y, GROUND_Y } = VIEW;

// Where Mira steps out when she arrives somewhere new.
const ARRIVALS = {
  cottage: 820,
  jetty: 90,
  storeroom: 430,
  stairs: 760,
  lamp: 200,
};

function clockText(minutes) {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

class Night {
  constructor() {
    this.reset();
  }

  reset() {
    this.scene = 'cottage';
    this.inv = [];
    this.taken = {};
    this.flags = {};
    this.selected = null;
    this.pending = null;
    this.hover = null;
    this.miraX = 300;
    this.miraTarget = 300;
    this.facing = 1;
    this.walkPhase = 0;
    this.startedAt = Date.now();
    this.moves = 0;
    this.finished = false;
    this.speak(
      'The great lamp has gone dark, and the mail ship is due past the reef at midnight. I am the only keeper left on Gull Rock tonight — so I had better relight it.',
      'Mira',
    );
  }

  get minutes() { return NIGHT_START_MINUTES + this.moves; }

  speak(text, speaker = 'Mira') {
    this.dialogue = text;
    this.speaker = speaker;
    status.textContent = `${speaker}: ${text}`;
  }

  collect(id) {
    if (!this.inv.includes(id)) this.inv.push(id);
    this.taken[id] = true;
  }

  discard(id) {
    this.inv = this.inv.filter((x) => x !== id);
    if (this.selected === id) this.selected = null;
  }

  has(id) { return this.inv.includes(id); }

  hintText() {
    for (const h of HINTS) {
      if (h.when(this)) return h.text;
    }
    return 'The lamp is lit and the ship is safe. Gull Rock can sleep now.';
  }

  travel(scene) {
    this.scene = scene;
    this.miraX = ARRIVALS[scene];
    this.miraTarget = this.miraX;
    this.selected = null;
    this.pending = null;
    sfx.creak();
  }

  ignite() {
    this.flags.lampLit = true;
    this.finished = true;
    sfx.fanfare();
    const mins = Math.max(1, Math.round((Date.now() - this.startedAt) / 60000));
    this.speak(
      `There — LIGHT! The beam sweeps out over the reef, and the mail ship turns safe for harbour. Gull Rock shines again. (Finished in ${mins} min, ${this.moves} actions.)`,
      'Mira',
    );
  }

  // ------------------------------------------------------------ acting -----
  // Mira has arrived at a hotspot. With an item in hand she tries to use
  // it; otherwise she looks, takes, or travels, as the hotspot allows.
  actOn(spot) {
    this.moves += 1;
    if (this.selected) {
      this.useItemOn(this.selected, spot);
      return;
    }
    const id = spot.id;
    // Travelling, gated where a puzzle stands in the way.
    if (id === 'doorJetty') { this.travel('jetty'); this.speak('The wind nearly takes the door off its hinges. The jetty is slick with rain.'); return; }
    if (id === 'cottageDoor') { this.travel('cottage'); this.speak('Back inside, out of the rain — just for a breath.'); return; }
    if (id === 'tower') { this.travel('stairs'); this.speak('Up the tower steps. One hundred and twelve of them, and one rotten gap I know too well.'); return; }
    if (id === 'toJetty') { this.travel('jetty'); this.speak('Back out into the weather.'); return; }
    if (id === 'downDoor') { this.travel('jetty'); this.speak('Down again, into the rain.'); return; }
    if (id === 'downStairs') { this.travel('stairs'); this.speak('Down the iron steps, carefully now.'); return; }
    if (id === 'shed') {
      if (this.flags.shedOpen) { this.travel('storeroom'); this.speak('The storeroom smells of tar, rope and lamp oil. Everything a lighthouse keeps, it keeps here.'); }
      else this.speak('Locked tight. The padlock wants the brass key from the cottage table.');
      return;
    }
    if (id === 'lampDoor') {
      if (this.flags.ropeTied) { this.travel('lamp'); this.speak('The lamp room. The great lens looms in the dark, cold as a cathedral window.'); }
      else this.speak('The lamp room is up there — past the rotted gap. A rope on that beam would get me across.');
      return;
    }
    if (id === 'gap') {
      if (this.flags.ropeTied) this.speak('I swing across on the rope, boots scraping the far step. Across!');
      else this.speak('The middle steps are rotted clean through — a two-metre drop onto stone. I need a rope and that beam.');
      return;
    }
    if (id === 'beam') {
      this.speak(this.flags.ropeTied ? 'The rope holds fast. Across I go.' : 'A good oak beam, right over the gap. If only I had a rope to tie to it…');
      return;
    }
    // Picking things up.
    if (id === 'key') { this.collect('key'); sfx.take(); this.speak('The brass key to the storeroom. Grandad kept it polished for forty years.'); return; }
    if (id === 'matches') { this.collect('matches'); sfx.take(); this.speak('A full box of dry matches. Tonight, these are treasure.'); return; }
    if (id === 'fish') { this.collect('fish'); sfx.take(); this.speak('A dried fish. I was saving it for soup — but the cat on the jetty has other ideas, perhaps.'); return; }
    if (id === 'rope') { this.collect('rope'); sfx.take(); this.speak('A good coil of tarred rope. Heavy enough to swing on.'); return; }
    if (id === 'oilcan') { this.collect('oilcan'); sfx.take(); this.speak('The lamp oil can — empty, of course. The barrel on the jetty should still have oil.'); return; }
    if (id === 'wick') { this.collect('wick'); sfx.take(); this.speak('A spare wick, trimmed and ready. The great lamp eats these.'); return; }
    if (id === 'cat') { this.speak('The jetty cat sits on the rope coil like it owns it. It does, until fish is offered.'); return; }
    if (id === 'barrel') {
      this.speak(this.has('oilcan') ? 'Use the empty oil can on the barrel to fill it.' : 'A barrel of lamp oil, half full. I need the can from the storeroom to carry any of it.');
      return;
    }
    if (id === 'lamp') {
      if (this.flags.lampLit) this.speak('The great lamp burns steady and gold. Below, the ship answers with three blasts of her horn.');
      else if (!this.flags.wickIn) this.speak('The burner is empty — the old wick burned to ash. A spare wick lives in the storeroom.');
      else if (!this.flags.oiled) this.speak('The wick is in. The reservoir is dry: it needs the full oil can.');
      else this.speak('Wick in, oil in. Everything is ready. One match, Mira.');
      return;
    }
    if (id === 'sea') {
      this.speak(this.flags.lampLit
        ? 'The mail ship turns for harbour, safe past the reef. All those letters will arrive dry.'
        : 'The mail ship, steering straight for the reef in the dark. She trusts this light. Light it.');
      return;
    }
    if (id === 'window') { sfx.rumble(); this.speak(LOOKS.window); return; }
    if (id === 'slit') { sfx.rumble(); this.speak(LOOKS.slit); return; }
    // Plain scenery.
    if (LOOKS[id]) { this.speak(LOOKS[id]); return; }
    this.speak('Nothing to do there.');
  }

  // Using the selected item on a hotspot. Returns nothing; every branch
  // explains itself, so there is never a dead end.
  useItemOn(item, spot) {
    const id = spot.id;
    if (id === 'lamp' && item === 'wick') {
      this.flags.wickIn = true; this.discard('wick'); sfx.take();
      this.speak('The fresh wick seats into the burner with a soft click. Now it needs oil.');
      return;
    }
    if (id === 'lamp' && item === 'oilfull') {
      this.flags.oiled = true; this.discard('oilfull'); sfx.glug();
      this.speak('Oil glugs into the reservoir, dark gold. Now — a match, and Gull Rock shines again.');
      return;
    }
    if (id === 'lamp' && item === 'matches') {
      if (this.flags.wickIn && this.flags.oiled) { sfx.strike(); this.ignite(); }
      else if (!this.flags.wickIn) this.speak('Strike a match now and it just burns my fingers. The lamp needs a wick first.');
      else this.speak('A dry wick will not catch. The lamp needs oil first.');
      return;
    }
    if (id === 'lamp' && item === 'oilcan') { this.speak('The can is empty. The jetty barrel still has lamp oil in it.'); return; }
    if (id === 'cat' && item === 'fish') {
      this.discard('fish'); this.flags.catFed = true; sfx.mew();
      this.speak('The cat takes the fish delicately, drags it behind the barrel, and leaves the rope coil all to me.');
      return;
    }
    if (id === 'barrel' && item === 'oilcan') {
      this.discard('oilcan'); this.collect('oilfull'); sfx.glug();
      this.speak('The barrel tap coughs, then runs clear gold. A full can of lamp oil.');
      return;
    }
    if (id === 'shed' && item === 'key') {
      this.flags.shedOpen = true; sfx.unlock();
      this.speak('The brass key turns with a clunk. The storeroom is open.');
      return;
    }
    if ((id === 'beam' || id === 'gap') && item === 'rope') {
      this.flags.ropeTied = true; this.discard('rope'); sfx.ropeSwing();
      this.speak('I loop the rope over the beam and knot it twice. That will swing me across the gap.');
      return;
    }
    if (id === 'cat') { this.speak('The cat looks at that, then back at me. It wants a proper trade. Fish, probably.'); return; }
    this.speak(`The ${ITEMS[item].name.toLowerCase()} does not help with the ${spot.label.toLowerCase()}.`);
    sfx.wrong();
  }

  // ---------------------------------------------------------- rendering ----
  wrap(text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let yy = y;
    for (const word of words) {
      const trial = line === '' ? word : `${line} ${word}`;
      if (ctx.measureText(trial).width > maxWidth && line !== '') {
        ctx.fillText(line, x, yy);
        line = word;
        yy += lineHeight;
      } else line = trial;
    }
    if (line !== '') ctx.fillText(line, x, yy);
  }

  draw(t) {
    const scene = SCENES[this.scene];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    PAINTERS[scene.painter](ctx, this, t);
    // Hotspot outlines: a soft pulse, brighter on hover, with a label.
    for (const hot of scene.spots(this)) {
      const pulse = 0.35 + 0.2 * Math.sin(t * 3 + hot.x);
      ctx.strokeStyle = `rgba(255,220,130,${this.hover === hot ? 0.95 : pulse})`;
      ctx.lineWidth = this.hover === hot ? 3 : 2;
      ctx.beginPath();
      ctx.roundRect(hot.x, hot.y, hot.w, hot.h, 8);
      ctx.stroke();
      if (this.hover === hot) {
        ctx.fillStyle = 'rgba(10,16,22,0.85)';
        const label = this.selected ? `Use ${ITEMS[this.selected].name} on ${hot.label}` : hot.label;
        ctx.font = '15px Georgia, serif';
        const tw = ctx.measureText(label).width + 20;
        const lx = Math.min(W - tw - 6, Math.max(6, hot.x + hot.w / 2 - tw / 2));
        ctx.fillRect(lx, Math.max(6, hot.y - 32), tw, 24);
        ctx.fillStyle = '#ffe9b0';
        ctx.fillText(label, lx + 10, Math.max(22, hot.y - 15));
      }
    }
    drawKeeper(ctx, this.miraX, GROUND_Y, this.facing, this.walkPhase, this.flags.lampLit);
    // Title bar: scene, the night clock, and the keys.
    ctx.fillStyle = 'rgba(10,16,22,0.55)';
    ctx.fillRect(0, 0, W, 30);
    ctx.fillStyle = '#e8dcc0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText(`The Lighthouse Keeper's Last Night — ${scene.title}`, 14, 20);
    ctx.textAlign = 'right';
    ctx.fillText(`${clockText(this.minutes)} · the ship comes at midnight · H: hint · Esc: put item back · R: restart`, W - 14, 20);
    ctx.textAlign = 'left';
    // Dialogue bar.
    ctx.fillStyle = '#141d27';
    ctx.fillRect(0, DIALOGUE_Y, W, INV_Y - DIALOGUE_Y);
    ctx.fillStyle = '#ffd873';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(this.speaker, 16, DIALOGUE_Y + 22);
    ctx.fillStyle = '#f2ead6';
    ctx.font = '16px Georgia, serif';
    this.wrap(this.dialogue, 70, DIALOGUE_Y + 22, W - 86, 19);
    // Inventory strip, with a line naming whatever Mira is holding.
    ctx.fillStyle = '#0d141c';
    ctx.fillRect(0, INV_Y, W, 640 - INV_Y);
    ctx.fillStyle = '#8fa6b8';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('INVENTORY', 16, INV_Y + 20);
    if (this.selected) {
      ctx.fillStyle = '#ffd873';
      ctx.textAlign = 'right';
      ctx.fillText(`Holding: ${ITEMS[this.selected].name} — click a hotspot to use it`, W - 16, INV_Y + 20);
      ctx.textAlign = 'left';
    }
    this.inv.forEach((id, i) => {
      const x = 16 + i * 76;
      const y = INV_Y + 26;
      ctx.fillStyle = this.selected === id ? '#3d5a74' : '#1c2836';
      ctx.beginPath(); ctx.roundRect(x, y, 64, 52, 8); ctx.fill();
      ctx.strokeStyle = this.selected === id ? '#ffd873' : '#31424e';
      ctx.lineWidth = 2; ctx.stroke();
      ctx.save(); ctx.translate(x + 10, y + 4); drawIcon(ctx, id, 0, 0); ctx.restore();
    });
    if (this.inv.length === 0) {
      ctx.fillStyle = '#5a6d7d'; ctx.font = '14px Georgia, serif';
      ctx.fillText('(empty — click things in the scene to pick them up)', 16, INV_Y + 58);
    }
    // The ending card.
    if (this.finished) {
      ctx.fillStyle = 'rgba(8,12,18,0.72)';
      ctx.fillRect(230, 150, 500, 170);
      ctx.strokeStyle = '#ffd873'; ctx.lineWidth = 3; ctx.strokeRect(230, 150, 500, 170);
      ctx.fillStyle = '#ffd873'; ctx.font = 'bold 34px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('THE LIGHT IS LIT', 480, 205);
      ctx.fillStyle = '#f2ead6'; ctx.font = '17px Georgia, serif';
      ctx.fillText('The mail ship passes the reef safely.', 480, 240);
      ctx.fillText('Thank you for keeping the light. Press R to play again.', 480, 268);
      ctx.textAlign = 'left';
    }
  }

  // -------------------------------------------------------------- input ----
  toScene(evt) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (evt.clientX - r.left) * (canvas.width / r.width),
      y: (evt.clientY - r.top) * (canvas.height / r.height),
    };
  }

  spotAt(x, y) {
    const list = SCENES[this.scene].spots(this);
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const h = list[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  click(p) {
    sfx.tick();
    if (p.y >= INV_Y) {
      this.pending = null; // choosing an item cancels a walk in progress
      const idx = Math.floor((p.x - 16) / 76);
      if (idx >= 0 && idx < this.inv.length && p.x - 16 - idx * 76 <= 64) {
        const id = this.inv[idx];
        if (this.selected === id) { this.speak(ITEMS[id].examine); this.selected = null; }
        else { this.selected = id; this.speak(`${ITEMS[id].name} — now click where to use it. (Click it again to just look at it.)`); }
      }
      return;
    }
    if (p.y >= DIALOGUE_Y) return;
    const hot = this.spotAt(p.x, p.y);
    if (hot) {
      this.miraTarget = Math.min(920, Math.max(40, hot.x + hot.w / 2));
      this.facing = this.miraTarget >= this.miraX ? 1 : -1;
      this.pending = hot;
    } else {
      this.miraTarget = p.x;
      this.facing = p.x >= this.miraX ? 1 : -1;
      this.pending = null;
    }
  }

  key(keyName) {
    if (keyName === 'Escape') { this.selected = null; this.speak('I put that back in my pocket.'); }
    else if (keyName === 'h' || keyName === 'H') { this.speak(this.hintText(), 'Hint'); }
    else if (keyName === 'r' || keyName === 'R') {
      this.reset();
      this.speak('A new night begins. The lamp is dark and the ship is coming.');
    }
  }

  // ---------------------------------------------------------------- loop ---
  frame(nowMs) {
    const t = nowMs / 1000;
    const dx = this.miraTarget - this.miraX;
    if (Math.abs(dx) > 4) {
      const step = Math.sign(dx) * Math.min(Math.abs(dx), 5.2);
      this.miraX += step;
      this.walkPhase += 0.32;
      if (Math.floor(this.walkPhase * 2) % 4 === 0) sfx.stride();
    } else if (this.pending) {
      const hot = this.pending;
      this.pending = null;
      this.actOn(hot);
    }
    this.draw(t);
    requestAnimationFrame((ms) => this.frame(ms));
  }
}

// ------------------------------------------------------- screenshot staging --
// ?shot=cottage|jetty|storeroom|stairs|lamp|end stages a real mid-game state
// (real inventory, real dialogue) so screenshots are honest renders.
function stageShot(night, name) {
  if (name === 'jetty') {
    night.scene = 'jetty'; night.collect('key'); night.collect('fish'); night.miraX = 480;
    night.speak('The cat is sitting on the rope I need. Perhaps a dried fish would trade…');
  } else if (name === 'storeroom') {
    night.scene = 'storeroom'; night.flags.shedOpen = true; night.collect('key'); night.collect('rope'); night.miraX = 430;
    night.speak('The oil can and a spare wick, right here on the bench. Just what the lamp needs.');
  } else if (name === 'stairs') {
    night.scene = 'stairs'; night.collect('oilfull'); night.collect('wick'); night.taken.oilcan = true; night.miraX = 430;
    night.speak('The middle steps are rotted through. The beam, and a rope, would swing me across.');
  } else if (name === 'lamp' || name === 'end') {
    night.scene = 'lamp'; night.flags.ropeTied = true; night.flags.wickIn = true; night.flags.oiled = true;
    night.collect('matches'); night.miraX = 330;
    if (name === 'end') { night.flags.lampLit = true; night.finished = true; night.speak('There — LIGHT! The beam sweeps the reef, and the mail ship turns safe for harbour.'); }
    else night.speak('Wick in, oil in. Everything is ready. One match, Mira.');
  } else {
    night.collect('key'); night.collect('matches'); night.miraX = 300;
  }
  let painted = 0;
  function paint() {
    night.draw(1.25);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

const night = new Night();
// A handle for the play-test script (and for anyone poking at the game in a
// console): the live Night, its state, and its dialogue.
window.__game = night;

canvas.addEventListener('mousemove', (evt) => {
  const p = night.toScene(evt);
  night.hover = p.y < DIALOGUE_Y ? night.spotAt(p.x, p.y) : null;
  canvas.style.cursor = night.hover ? 'pointer' : 'default';
});
canvas.addEventListener('click', (evt) => night.click(night.toScene(evt)));
window.addEventListener('keydown', (evt) => night.key(evt.key));

const params = new URLSearchParams(window.location.search);
if (params.get('shot')) stageShot(night, params.get('shot'));
else requestAnimationFrame((ms) => night.frame(ms));
