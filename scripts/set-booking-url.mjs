#!/usr/bin/env node
// Ορίζει (ή αφαιρεί) το link online κράτησης ραντεβού σε όλα τα κουμπιά του site.
// Χρήση:  node scripts/set-booking-url.mjs https://calendar.app.google/XXXX
//         node scripts/set-booking-url.mjs --off      (κρύβει τα κουμπιά)
// Κουμπιά: <a ... data-booking ...>  ·  περιέκτες: <... data-booking-wrap ...>
// Όσο δεν υπάρχει URL, τα στοιχεία έχουν το attribute hidden (κανένα νεκρό link).
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const CONFIG = join(ROOT, 'site.config.json');
const SKIP = new Set(['.git', 'node_modules', 'data', 'scripts', 'docs', 'assets']);
const arg = process.argv[2];
if (!arg) { console.error('Χρήση: node scripts/set-booking-url.mjs <https://…> | --off'); process.exit(2); }

let url = '';
if (arg !== '--off') {
  try {
    const u = new URL(arg);
    if (u.protocol !== 'https:') throw new Error('μόνο https');
    url = u.href;
  } catch (e) { console.error(`Μη έγκυρο URL: ${arg} (${e.message})`); process.exit(2); }
}
const escAttr = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const files = dir => readdirSync(dir).flatMap(n => {
  if (SKIP.has(n)) return [];
  const p = join(dir, n);
  return statSync(p).isDirectory() ? files(p) : extname(n) === '.html' ? [p] : [];
});

let total = 0;
for (const f of files(ROOT)) {
  const src = readFileSync(f, 'utf8');
  let n = 0;
  const out = src.replace(/<(a|div|p|span)\b([^>]*\bdata-booking(?:-wrap)?\b[^>]*)>/g, (tag, name, attrs) => {
    n += 1;
    let a = attrs.replace(/\s+hidden\b(?!=)/g, '');
    if (/\bdata-booking\b(?!-)/.test(a)) a = a.replace(/\shref="[^"]*"/, ` href="${url ? escAttr(url) : '#'}"`);
    if (!url) a += ' hidden';
    return `<${name}${a}>`;
  });
  if (n && out !== src) { writeFileSync(f, out); console.log(`✓ ${relative(ROOT, f)} (${n})`); }
  total += n;
}
const config = JSON.parse(readFileSync(CONFIG, 'utf8'));
config.bookingUrl = url;
writeFileSync(CONFIG, JSON.stringify(config, null, 2) + '\n');
console.log(url ? `Κράτηση ενεργή: ${url} (${total} στοιχεία)` : `Κουμπιά κράτησης κρυφά (${total} στοιχεία)`);
