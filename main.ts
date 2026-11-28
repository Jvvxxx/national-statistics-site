// Japan in Figures — the entrypoint that hands this site in.
//
// The site itself lives in app/ next to this file: plain static files a
// browser opens at app/index.html (modules and CSS, no build step, nothing
// fetched over the network). screenshots/ next to it holds four JPEGs of the
// site running, the first by name the cover. This program's whole job is to
// stage those two folders into the output directory and then ask the vendored
// make.fun library to write the dossier the judge reads — dossier.json —
// from exactly what was staged. The library is left alone:
// vendor/makefun-frontend.ts is the scorer's own code, and dossier.json has
// to be byte for byte what that file writes.
//
// Run it outside the grader's container with MAKEFUN_OUTPUT_DIR standing in
// for /output, e.g. `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
// Serve the site locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_PATH_MAX_BYTES, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, INDEX_HTML_MAX_BYTES, buildDossier, type DossierCaps } from './vendor/makefun-frontend.ts';

// The folder this file sits in, and where the staged entry goes.
const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the scorer hands buildDossier (its gate.json). Only text_max_bytes
// shapes the dossier's bytes; the rest make this program refuse an entry the
// scorer would refuse — more than 4 screenshots or one over 256 KiB, more than
// 993 entries in app/ or 16 MiB of app files. The dossier is only written
// when every cap holds, so these numbers are part of the hand-in, not tuning.
const dossierCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

stageEntry();
try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, dossierCaps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at the first thing it refuses, so list every refusal
  // this entry has before giving up: the grader keeps a run's output, but a
  // local run is where this report is actually read.
  console.error(refusalReport(outputDir, dossierCaps, err));
  process.exitCode = 1;
}

/** Copy app/ and screenshots/ from beside this file into the output directory. */
function stageEntry(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoDir, 'app'), join(outputDir, 'app'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoDir, 'screenshots'))) {
    cpSync(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  }
}

// ---------------------------------------------------------------- refusals

const fmt = (n: number): string => n.toLocaleString('en-US');

/** True when `path` exists and is a directory; false for anything else, missing included. */
function isDir(path: string): boolean {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

/** The entries of `path`, or [] (recording why) when it cannot be listed. */
function listDir(path: string, shown: string, problems: string[]): import('node:fs').Dirent[] {
  try {
    return readdirSync(path, { withFileTypes: true });
  } catch {
    problems.push(`${shown} cannot be read`);
    return [];
  }
}

/** Every refusal the staged app/ has under `caps`, one line each. */
function appProblems(dir: string, caps: DossierCaps): string[] {
  const problems: string[] = [];
  const appDir = join(dir, 'app');
  if (!isDir(appDir)) {
    problems.push('app/ is missing or not a directory (the site is a directory of static files, its index.html at its root)');
    return problems;
  }
  const maxEntries = caps.app_max_files ?? Infinity;
  const maxBytes = caps.app_max_bytes ?? Infinity;
  const maxPath = caps.app_path_max_bytes ?? APP_PATH_MAX_BYTES;
  const files: { path: string; bytes: number }[] = [];
  let entries = 0;

  // Walk the tree depth-first, counting every entry and sizing every file,
  // the way buildDossier walks it.
  const walk = (rel: string): void => {
    const here = rel === '' ? appDir : join(appDir, rel);
    for (const entry of listDir(here, rel === '' ? 'app/' : `app/${rel}/`, problems)) {
      const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
      const pathBytes = Buffer.byteLength(path);
      if (pathBytes > maxPath) problems.push(`app/${path}: its path is ${fmt(pathBytes)} bytes, over the ${fmt(maxPath)} allowed`);
      entries++;
      const st = lstatSync(join(appDir, path));
      if (st.isDirectory()) walk(path);
      else if (st.isFile()) files.push({ path, bytes: st.size });
      else problems.push(`app/${path}: a symbolic link or special file (app/ holds plain files and directories only)`);
    }
  };
  walk('');

  if (entries > maxEntries) problems.push(`app/ holds ${fmt(entries)} files and directories, over the ${fmt(maxEntries)} allowed`);
  const totalBytes = files.reduce((sum, f) => sum + f.bytes, 0);
  if (totalBytes > maxBytes) {
    const biggest = [...files].sort((a, b) => b.bytes - a.bytes).slice(0, 3).map((f) => `app/${f.path} (${fmt(f.bytes)} bytes)`);
    problems.push(`app/ files come to ${fmt(totalBytes)} bytes, over the ${fmt(maxBytes)} allowed; the largest: ${biggest.join(', ')}`);
  }
  const index = files.find((f) => f.path === 'index.html');
  if (index === undefined) problems.push("app/index.html is missing (the page a browser opens, at app/'s root)");
  else if (index.bytes > INDEX_HTML_MAX_BYTES) problems.push(`app/index.html is ${fmt(index.bytes)} bytes, over the ${fmt(INDEX_HTML_MAX_BYTES)} allowed`);
  return problems;
}

/** Every refusal the staged screenshots/ has under `caps`, one line each. */
function screenshotProblems(dir: string, caps: DossierCaps): string[] {
  const problems: string[] = [];
  const shotsDir = join(dir, 'screenshots');
  if (!isDir(shotsDir)) {
    problems.push('screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
    return problems;
  }
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  const shots = listDir(shotsDir, 'screenshots/', problems)
    .filter((e) => e.isFile() && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort();
  if (shots.length === 0) problems.push('screenshots/ holds no image (the first by name is the cover)');
  if (shots.length > maxShots) problems.push(`screenshots/ holds ${fmt(shots.length)} files, over the ${fmt(maxShots)} allowed: ${shots.join(', ')}`);

  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of shots) {
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      problems.push(`screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
    }
    const path = join(shotsDir, name);
    const bytes = lstatSync(path).size;
    if (bytes > maxShotBytes) problems.push(`screenshots/${name} is ${fmt(bytes)} bytes, over the ${fmt(maxShotBytes)} allowed`);
    const head = readFileSync(path).subarray(0, 8);
    const isPng = head.equals(pngMagic);
    const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!isPng && !isJpeg) {
      problems.push(`screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`);
    }
  }
  return problems;
}

/** What this program prints on stderr when buildDossier refuses: every refusal found, then buildDossier's own words. */
function refusalReport(dir: string, caps: DossierCaps, err: Error): string {
  let problems: string[] = [];
  try {
    problems = [...appProblems(dir, caps), ...screenshotProblems(dir, caps)];
  } catch {
    // A file that went away mid-walk: buildDossier's own words below still name what it refused.
  }
  if (problems.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${problems.length === 1 ? '1 reason' : `${problems.length} reasons`}):`,
    ...problems.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}
