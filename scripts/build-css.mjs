// Kompiluje Tailwind (v3) i wkleja wynik do release/Fokus.html między znacznikami
// /* FOKUS-TAILWIND:START */ … /* FOKUS-TAILWIND:END */ — aplikacja działa wtedy bez internetu.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = path.join(root, 'release', 'Fokus.html');
const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'fokus-css-')), 'tailwind.css');

execFileSync('npx', ['--yes', 'tailwindcss@3.4.17', '-c', 'tailwind.config.cjs', '-i', 'scripts/tailwind.input.css', '-o', out, '--minify'], { cwd: root, stdio: 'inherit' });

const css = fs.readFileSync(out, 'utf-8').trim();
const html = fs.readFileSync(htmlPath, 'utf-8');
const START = '/* FOKUS-TAILWIND:START */';
const END = '/* FOKUS-TAILWIND:END */';
const a = html.indexOf(START);
const b = html.indexOf(END);
if (a === -1 || b === -1 || b < a) throw new Error('Brak znaczników FOKUS-TAILWIND w release/Fokus.html');
const next = html.slice(0, a + START.length) + '\n' + css + '\n' + html.slice(b);
fs.writeFileSync(htmlPath, next);
console.log(`Wbudowano ${(css.length / 1024).toFixed(1)} KB stylów w release/Fokus.html`);
