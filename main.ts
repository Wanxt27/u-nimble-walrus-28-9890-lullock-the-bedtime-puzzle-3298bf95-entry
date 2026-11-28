// Lullock hand-in: copies the game and its screenshots into the output
// directory and writes the dossier the gate scorer re-derives from them.
// Node standard library only; no network, no install, no build step.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = resolve(import.meta.dirname);
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const GAME_DIR = join(REPO_ROOT, 'game');
const SCREENSHOTS_DIR = join(REPO_ROOT, 'screenshots');

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function clearKnownOutput(dir: string): void {
  // Never remove the output directory itself: the grader mounts it and
  // cannot delete it. Only its known contents go.
  for (const name of ['game', 'screenshots', 'dossier.json']) {
    const target = join(dir, name);
    if (existsSync(target)) rmSync(target, { recursive: true, force: true });
  }
}

function copyTree(source: string, target: string): void {
  cpSync(source, target, { recursive: true, dereference: false });
}

// Fixed modes for everything handed in, so a second run writes the same
// bytes with the same modes as the first.
function normalizeModes(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      chmodSync(path, 0o755);
      normalizeModes(path);
    } else if (entry.isFile()) {
      chmodSync(path, 0o644);
    }
  }
}

function main(): void {
  if (!existsSync(join(GAME_DIR, 'index.html'))) {
    throw new Error('game/index.html is missing: nothing to hand in');
  }
  if (!existsSync(SCREENSHOTS_DIR)) {
    throw new Error('screenshots/ is missing: take the screenshots first');
  }
  mkdirSync(OUTPUT_DIR, { recursive: true });
  clearKnownOutput(OUTPUT_DIR);
  copyTree(GAME_DIR, join(OUTPUT_DIR, 'game'));
  copyTree(SCREENSHOTS_DIR, join(OUTPUT_DIR, 'screenshots'));
  normalizeModes(join(OUTPUT_DIR, 'game'));
  normalizeModes(join(OUTPUT_DIR, 'screenshots'));
  const dossier = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);
  console.log(`Lullock handed in: ${OUTPUT_DIR} (dossier ${dossier.length} bytes)`);
}

main();
