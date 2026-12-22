#!/usr/bin/env node
// Copies the email-inquiry draft from the company site, unchanged:
//
//   INQUIRY_DIR=/path/to/company-site/public/assets npm run sync:inquiry
//
// inquiry.js and inquiry.css are served as they are from public/inquiry/. The two text files go
// to src/data/inquiry/; src/lib/inquiry-text.mjs changes the few lines that must name this site.
// Colours are set in src/styles/inquiry.css. Do not edit the copies here: change the source.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const from = process.env.INQUIRY_DIR;
if (!from) {
  console.log('INQUIRY_DIR is not set: keeping the committed copies.');
  process.exit(0);
}
const site = fileURLToPath(new URL('../', import.meta.url));
const files = { 'inquiry.js': 'public/inquiry', 'inquiry.css': 'public/inquiry', 'inquiry-ko.json': 'src/data/inquiry', 'inquiry-en.json': 'src/data/inquiry' };
for (const name of Object.keys(files)) {
  if (!existsSync(join(from, name))) throw new Error(`Missing ${name} in INQUIRY_DIR`);
  if (name.endsWith('.json')) JSON.parse(readFileSync(join(from, name), 'utf8')); // stop on a half-written file
}
for (const [name, dir] of Object.entries(files)) {
  mkdirSync(join(site, dir), { recursive: true });
  copyFileSync(join(from, name), join(site, dir, name));
  console.log(`${dir}/${name}`);
}
