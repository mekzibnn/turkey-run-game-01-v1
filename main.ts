// main.ts — the hand-in program for Turkey Run (turkey-run-game-01).
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with buildDossier from vendor/makefun-game.ts.
// Run locally: MAKEFUN_OUTPUT_DIR=out node main.ts
// The grader runs it with /output as the output directory.
import { cp, mkdir, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

await mkdir(outDir, { recursive: true });
await cp(join(repoRoot, "game"), join(outDir, "game"), { recursive: true });
await cp(join(repoRoot, "screenshots"), join(outDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outDir, caps);
await writeFile(join(outDir, "dossier.json"), dossier);
console.log(`Turkey Run dossier written: ${dossier.length} bytes to ${outDir}`);
