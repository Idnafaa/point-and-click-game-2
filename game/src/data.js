// World data for The Lighthouse Keeper's Last Night (second telling).
// Everything the story needs, as plain data: the things Mira can carry,
// the five places she can stand, the words each thing answers with, and
// the hints that keep a stuck player moving. The engine in engine.js reads
// this file; the pictures live in art.js and the sounds in sound.js.

export const VIEW = {
  W: 960,
  H: 640,
  SCENE_H: 500, // painted scene; below it sit the dialogue bar and inventory
  DIALOGUE_Y: 500,
  INV_Y: 556,
  GROUND_Y: 452, // where Mira's boots stand in every scene
};

// The night starts at 23:07. Each action costs a minute; the mail ship is
// due at midnight. The clock is flavour only — it never ends the game.
export const NIGHT_START_MINUTES = 23 * 60 + 7;

export const ITEMS = {
  key: {
    name: 'Brass key',
    examine: 'Heavy, warm from the table, and polished by forty years of hands. It fits the storeroom padlock — Grandad oiled it every spring.',
  },
  matches: {
    name: 'Matchbox',
    examine: '“Gull Rock Lights” — a full box, and dry. In this weather that is worth more than gold.',
  },
  fish: {
    name: 'Dried fish',
    examine: 'Hard as a plank and twice as salty. I meant it for soup. The jetty cat will have other plans.',
  },
  rope: {
    name: 'Coil of rope',
    examine: 'Tarred hemp, long and honest. It would hold my weight across the gap in the stairs — if I can tie it to that beam.',
  },
  oilcan: {
    name: 'Oil can (empty)',
    examine: 'Light as a feather and just as useful, until it is full. The barrel on the jetty is where lamp oil lives.',
  },
  oilfull: {
    name: 'Oil can (full)',
    examine: 'Full to the brim, sloshing gold. Mind the stairs with this — one spill and the night is lost.',
  },
  wick: {
    name: 'Spare wick',
    examine: 'Cotton, trimmed square, waiting in the storeroom since spring. The great lamp burns one of these a month, and tonight is the night.',
  },
};

// Plain look-texts for hotspots that are scenery, not puzzles. Each scene
// lists its hotspots as rectangles; the engine asks here what Mira says.
export const LOOKS = {
  hearth: 'The fire is banked low, but it is still kind. It can wait — the lamp cannot.',
  window: 'Rain hammers the glass in sheets. Out past the reef, a small light bobs: the mail ship, already too close.',
  table: 'Grandad’s table. The key and the matches were laid out like a checklist — he knew I would need them tonight.',
  pantry: 'The pantry hook, where the dried fish hangs. It was meant for soup. The cat has other ideas.',
  rug: 'A rug Grandad’s mother wove, worn thin in the middle where he paced every storm.',
  barrel: 'A barrel of lamp oil, still half full. I need the can from the storeroom before I can carry any of it.',
  boat: 'Old Bram’s boat, knocking against the piles. He is snoring in the harbour inn; the boat does the worrying for him.',
  shed: 'The storeroom, padlocked against the weather. The brass key from the cottage table opens it.',
  cottageDoor: 'Home. Warm, dry, and smelling of woodsmoke. I will miss it in about ten seconds.',
  tower: 'The lighthouse itself, black against the lightning. One hundred and twelve steps up, and a lamp at the top that has gone dark.',
  sea: 'The mail ship, her lamp swinging, steering straight at the reef in the dark. She trusts this light. I have to earn that trust.',
  shelves: 'Jars of nails, tins of paint, forty years of “might be useful one day”. The useful things are on the bench.',
  bench: 'The workbench. Oil can, spare wick — the lamp’s whole medicine cabinet, in one place.',
  crates: 'Crates of spare glass chimneys, every one of them cracked. The lamp will have to shine bare tonight.',
  beam: 'An oak beam, solid as the day it was raised, right over the gap. If I had a rope, I could tie on and swing across.',
  gap: 'The middle steps are rotted clean through — a two-metre drop onto cold stone. I am not jumping that.',
  slit: 'Through the slit window: the ship’s light, and the reef’s white teeth in the surf between us. Hurry, Mira.',
  lampDoor: 'The lamp room door. Past the rotted gap, up the last steps — and then the lamp itself.',
  downDoor: 'Down again, into the rain and the wind. The stairs do not get easier in the dark.',
  lamp: 'The great lamp, cold as a cathedral window. The burner is empty, the reservoir is dry, and the wick burned to ash hours ago.',
};

// Hints, in story order. The engine shows the first one whose condition
// still holds, so the hint always names the next thing to do.
export const HINTS = [
  { when: (s) => !s.taken.key, text: 'Start where Grandad left things: the brass key on the cottage table, and the matchbox beside it.' },
  { when: (s) => !s.taken.fish, text: 'The dried fish on the pantry hook. The cat on the jetty will want it more than I do.' },
  { when: (s) => !s.flags.catFed, text: 'The jetty cat is sitting on the rope I need, and cats only trade for fish.' },
  { when: (s) => !s.taken.rope, text: 'The cat has eaten and gone. The rope coil on the jetty is mine now.' },
  { when: (s) => !s.flags.shedOpen, text: 'The storeroom padlock takes the brass key. Inside: the oil can and the spare wick.' },
  { when: (s) => !s.taken.oilcan && !s.taken.oilfull, text: 'The oil can is on the storeroom bench, next to the spare wick. Take both.' },
  { when: (s) => !s.taken.wick && !s.flags.wickIn, text: 'The spare wick is still on the storeroom bench.' },
  { when: (s) => s.inv.includes('oilcan'), text: 'Fill the empty can at the oil barrel on the jetty.' },
  { when: (s) => !s.flags.ropeTied, text: 'The stairs are broken in the middle. Tie the rope to the beam above the gap.' },
  { when: (s) => !s.flags.wickIn, text: 'In the lamp room: the spare wick goes into the great lamp first.' },
  { when: (s) => !s.flags.oiled, text: 'Now pour the full oil can into the lamp’s reservoir.' },
  { when: (s) => !s.flags.lampLit, text: 'Wick in, oil in. One match, Mira. One match.' },
];

// Scenes: title, which painter in art.js draws them, and the hotspots.
// A hotspot is { id, label, x, y, w, h }. Optional `show(s)` hides it once
// its item is taken or its puzzle is solved.
export const SCENES = {
  cottage: {
    title: 'The Cottage',
    painter: 'cottage',
    spots(s) {
      const list = [
        { id: 'window', label: 'Storm window', x: 64, y: 76, w: 170, h: 180 },
        { id: 'table', label: 'Grandad’s table', x: 372, y: 318, w: 268, h: 104 },
        { id: 'hearth', label: 'Hearth', x: 690, y: 210, w: 180, h: 190 },
        { id: 'rug', label: 'Woven rug', x: 380, y: 438, w: 200, h: 34 },
        { id: 'doorJetty', label: 'Door to the jetty', x: 880, y: 150, w: 76, h: 250 },
      ];
      if (!s.taken.key) list.push({ id: 'key', label: 'Brass key', x: 418, y: 294, w: 56, h: 48 });
      if (!s.taken.matches) list.push({ id: 'matches', label: 'Matchbox', x: 538, y: 298, w: 56, h: 48 });
      if (!s.taken.fish) list.push({ id: 'fish', label: 'Dried fish', x: 294, y: 178, w: 56, h: 48 });
      return list;
    },
  },
  jetty: {
    title: 'The Jetty',
    painter: 'jetty',
    spots(s) {
      const list = [
        { id: 'tower', label: 'The lighthouse', x: 56, y: 116, w: 128, h: 224 },
        { id: 'barrel', label: 'Oil barrel', x: 238, y: 330, w: 72, h: 100 },
        { id: 'boat', label: 'Old Bram’s boat', x: 520, y: 300, w: 150, h: 92 },
        { id: 'shed', label: 'Storeroom door', x: 798, y: 282, w: 86, h: 148 },
        { id: 'cottageDoor', label: 'Back to the cottage', x: 28, y: 420, w: 80, h: 70 },
        { id: 'sea', label: 'The mail ship', x: 600, y: 336, w: 160, h: 70 },
      ];
      if (!s.flags.catFed) list.push({ id: 'cat', label: 'Jetty cat', x: 398, y: 370, w: 76, h: 52 });
      else if (!s.taken.rope) list.push({ id: 'rope', label: 'Coil of rope', x: 400, y: 384, w: 56, h: 48 });
      return list;
    },
  },
  storeroom: {
    title: 'The Storeroom',
    painter: 'storeroom',
    spots(s) {
      const list = [
        { id: 'shelves', label: 'Shelves', x: 58, y: 150, w: 344, h: 170 },
        { id: 'bench', label: 'Workbench', x: 636, y: 330, w: 264, h: 100 },
        { id: 'crates', label: 'Crates', x: 420, y: 318, w: 112, h: 112 },
        { id: 'toJetty', label: 'Door to the jetty', x: 28, y: 150, w: 84, h: 260 },
      ];
      if (!s.taken.oilcan && !s.taken.oilfull) list.push({ id: 'oilcan', label: 'Oil can', x: 698, y: 290, w: 56, h: 48 });
      if (!s.taken.wick) list.push({ id: 'wick', label: 'Spare wick', x: 798, y: 294, w: 56, h: 48 });
      return list;
    },
  },
  stairs: {
    title: 'The Lighthouse Stairs',
    painter: 'stairs',
    spots() {
      return [
        { id: 'lampDoor', label: 'Lamp room door', x: 58, y: 78, w: 98, h: 142 },
        { id: 'beam', label: 'Overhead beam', x: 378, y: 98, w: 282, h: 36 },
        { id: 'gap', label: 'Rotted gap', x: 378, y: 298, w: 152, h: 62 },
        { id: 'slit', label: 'Slit window', x: 818, y: 88, w: 62, h: 130 },
        { id: 'downDoor', label: 'Down to the jetty', x: 828, y: 328, w: 92, h: 122 },
      ];
    },
  },
  lamp: {
    title: 'The Lamp Room',
    painter: 'lamp',
    spots() {
      return [
        { id: 'lamp', label: 'The great lamp', x: 298, y: 108, w: 132, h: 242 },
        { id: 'sea', label: 'The mail ship', x: 620, y: 380, w: 160, h: 70 },
        { id: 'downStairs', label: 'Down the stairs', x: 820, y: 408, w: 100, h: 82 },
      ];
    },
  },
};
