#!/usr/bin/env node
/**
 * One-command rebrand. Re-runnable: it reads the CURRENT values from
 * src/lib/constants.ts, tailwind.config.ts and src/lib/auth.ts and swaps them
 * for the new ones you pass.
 *
 *   node scripts/rebrand.mjs \
 *     --name "ACME FORCES LMS" --short "Acme Forces" \
 *     --domain acmeforces.pk --phone "+92 321 1234567" --email info@acmeforces.pk \
 *     --logo "Acme|Forces|LMS Platform" --prefix ACF \
 *     --primary "#0F766E" --accent "#F59E0B"
 *
 * Every flag is optional - pass only what you want to change.
 * Payment accounts are NOT touched: edit them in src/lib/constants.ts.
 */
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const args = {};
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) args[argv[i].slice(2)] = argv[i + 1];
}
if (argv.length === 0 || 'help' in args) {
  console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0] + '*/');
  process.exit(0);
}

const root = process.cwd();
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const constants = read('src/lib/constants.ts');
const tw = read('tailwind.config.ts');
const auth = read('src/lib/auth.ts');

const pick = (src, re, label) => {
  const m = src.match(re);
  if (!m) { console.error(`Could not read current ${label}. Aborting.`); process.exit(1); }
  return m[1];
};

// ---- current values -------------------------------------------------------
const cur = {
  name: pick(constants, /\bname:\s*"([^"]+)"/, 'name'),
  short: pick(constants, /shortName:\s*"([^"]+)"/, 'shortName'),
  domain: pick(constants, /domain:\s*"([^"]+)"/, 'domain'),
  email: pick(constants, /supportEmail:\s*"([^"]+)"/, 'supportEmail'),
  phone: pick(constants, /\bphone:\s*"([^"]+)"/, 'phone'),
  raw: pick(constants, /phoneRaw:\s*"([^"]+)"/, 'phoneRaw'),
  logoA: pick(constants, /primary:\s*"([^"]+)"/, 'logo.primary'),
  logoB: pick(constants, /logo:\s*\{[^}]*accent:\s*"([^"]+)"/, 'logo.accent'),
  logoC: pick(constants, /tagline:\s*"([^"]+)"/, 'logo.tagline'),
  prefix: pick(auth, /roll_number:\s*'([A-Z0-9]+)-2026-0001'/, 'roll prefix')
};
const block = (name) => tw.match(new RegExp(`${name}:\\s*\\{([^}]*)\\}`))[1];
const hexIn = (b, key) => b.match(new RegExp(`${key}:\\s*"(#[0-9A-Fa-f]{6})"`))[1];
const bb = block('brand'), ab = block('accent');
const curColors = {
  brand: ['DEFAULT', 'dark', 'deep', 'light', 'hover', 'tint'].map((k) => hexIn(bb, k)),
  accent: ['DEFAULT', 'light', 'dark', 'soft'].map((k) => hexIn(ab, k))
};

// ---- helpers --------------------------------------------------------------
const rgb = (h) => [0, 2, 4].map((i) => parseInt(h.replace('#', '').slice(i, i + 2), 16));
const mix = (h, t, a) =>
  '#' + rgb(h).map((c, i) => Math.round(c + (rgb(t)[i] - c) * a).toString(16).padStart(2, '0')).join('').toUpperCase();
const valid = (h) => /^#[0-9a-fA-F]{6}$/.test(h || '');
const stripLms = (n) => n.replace(/\s+LMS$/i, '');

const pairs = [];
if (args.name) pairs.push([cur.name, args.name], [stripLms(cur.name), stripLms(args.name)]);
if (args.short) pairs.push([cur.short, args.short]);
if (args.email) pairs.push([cur.email, args.email]);
if (args.domain) pairs.push([cur.domain, args.domain]);
if (args.phone) {
  const raw = args.phone.replace(/[^\d]/g, '').replace(/^0/, '92');
  pairs.push([cur.phone, args.phone], [cur.raw, raw]);
}
if (args.prefix) {
  pairs.push([`${cur.prefix}-`, `${args.prefix.toUpperCase()}-`],
    [`${cur.prefix.toLowerCase()}_`, `${args.prefix.toLowerCase()}_`]);
}
if (args.logo) {
  const [a, b, c] = args.logo.split('|');
  pairs.push([`primary: "${cur.logoA}"`, `primary: "${a}"`], [`accent: "${cur.logoB}"`, `accent: "${b}"`],
    [`tagline: "${cur.logoC}"`, `tagline: "${c ?? cur.logoC}"`]);
}
if (valid(args.primary)) {
  const p = args.primary.toUpperCase();
  const next = [p, mix(p, '#000000', 0.55), mix(p, '#000000', 0.75), mix(p, '#FFFFFF', 0.18), mix(p, '#FFFFFF', 0.32), mix(p, '#FFFFFF', 0.92)];
  curColors.brand.forEach((c, i) => pairs.push([c, next[i]]));
}
if (valid(args.accent)) {
  const a = args.accent.toUpperCase();
  const next = [a, mix(a, '#FFFFFF', 0.25), mix(a, '#000000', 0.28), mix(a, '#FFFFFF', 0.92)];
  curColors.accent.forEach((c, i) => pairs.push([c, next[i]]));
}

// ---- apply ----------------------------------------------------------------
const walk = (dir, out = []) => {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git', '.vercel'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(tsx?|css|mjs|json|toml|sql|md)$/.test(e.name)) out.push(p);
  }
  return out;
};
const files = [
  ...walk(path.join(root, 'src')), ...walk(path.join(root, 'docs')),
  ...['tailwind.config.ts', 'package.json', 'wrangler.toml', 'README.md'].map((f) => path.join(root, f))
].filter((f) => fs.existsSync(f));

// Two passes through unique tokens, so a freshly written value is never re-replaced.
let changed = 0;
for (const f of files) {
  let s = fs.readFileSync(f, 'utf8');
  const before = s;
  pairs.forEach(([from], i) => { if (from) s = s.split(from).join(`\u0000${i}\u0000`); });
  pairs.forEach(([, to], i) => { s = s.split(`\u0000${i}\u0000`).join(to); });
  if (s !== before) { fs.writeFileSync(f, s); changed++; }
}
console.log(`Rebrand complete. ${changed} files updated.`);
console.log('Next: review src/lib/constants.ts (payment accounts, demo admin login), then run `npm run dev`.');
