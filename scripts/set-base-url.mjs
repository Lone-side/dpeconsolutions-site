#!/usr/bin/env node
// Αλλάζει το δημόσιο base URL του site σε όλα τα αρχεία με μία εντολή.
// Χρήση:  node scripts/set-base-url.mjs https://www.example.gr/
//         node scripts/set-base-url.mjs --check   (μόνο έλεγχος, χωρίς αλλαγές)
// Το τρέχον base διαβάζεται από το site.config.json και ενημερώνεται εκεί.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const CONFIG = join(ROOT, 'site.config.json');
const EXTS = new Set(['.html', '.xml', '.txt']);
const SKIP = new Set(['.git', 'node_modules', 'data', 'scripts', 'docs']);

const config = JSON.parse(readFileSync(CONFIG, 'utf8'));
const oldBase = config.baseUrl;
const arg = process.argv[2];

if (!arg) {
  console.error('Χρήση: node scripts/set-base-url.mjs <https://νέο-domain/> | --check');
  process.exit(2);
}

function files(dir) {
  return readdirSync(dir).flatMap(name => {
    if (SKIP.has(name)) return [];
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return files(p);
    return EXTS.has(extname(name)) ? [p] : [];
  });
}

if (arg === '--check') {
  let total = 0;
  for (const f of files(ROOT)) {
    const n = readFileSync(f, 'utf8').split(oldBase).length - 1;
    if (n) { total += n; console.log(`${relative(ROOT, f)}: ${n}`); }
  }
  console.log(`Σύνολο αναφορών στο ${oldBase}: ${total}`);
  process.exit(0);
}

let newBase;
try {
  const u = new URL(arg);
  if (u.protocol !== 'https:') throw new Error('μόνο https');
  newBase = u.href.endsWith('/') ? u.href : u.href + '/';
} catch (e) {
  console.error(`Μη έγκυρο URL: ${arg} (${e.message})`);
  process.exit(2);
}
if (newBase === oldBase) { console.log('Το base URL είναι ήδη', newBase); process.exit(0); }

let changed = 0, refs = 0;
for (const f of files(ROOT)) {
  const src = readFileSync(f, 'utf8');
  const n = src.split(oldBase).length - 1;
  if (!n) continue;
  writeFileSync(f, src.split(oldBase).join(newBase));
  changed += 1; refs += n;
  console.log(`✓ ${relative(ROOT, f)} (${n})`);
}
config.baseUrl = newBase;
writeFileSync(CONFIG, JSON.stringify(config, null, 2) + '\n');
console.log(`\n${refs} αναφορές σε ${changed} αρχεία: ${oldBase} → ${newBase}`);
console.log('Μην ξεχάσετε: CNAME και ρύθμιση custom domain στο GitHub Pages.');
