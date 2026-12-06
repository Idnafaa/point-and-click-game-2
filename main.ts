// The Lighthouse Keeper's Last Night — hand-in program (Node 22, stdlib only).
// The game itself lives in game/ as plain static files a desktop browser opens
// offline. This program copies game/ and screenshots/ beside it into the
// output directory and writes dossier.json there with the vendored make.fun
// library, exactly as the scorer will rebuild it.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:      node serve.ts   then open http://localhost:8080
// Screenshots in screenshots/ are staged renders of the real game, taken
// through game/index.html?shot=<scene> (see shots.json for the exact list).

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(src, dst) {
  mkdirSync(dst, { recursive: true });
  cpSync(src, dst, { recursive: true });
}

copyTree(join(here, 'game'), join(out, 'game'));
if (existsSync(join(here, 'screenshots'))) {
  copyTree(join(here, 'screenshots'), join(out, 'screenshots'));
}

// The scorer's caps for this bounty: pass them all so a local run refuses
// exactly what the grader would refuse (too many or too-large screenshots,
// an oversized game tree, an over-long path).
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log('dossier.json written to', out);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: dossier refused:', err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
