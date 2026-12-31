// Draws the pictures of the questions: scripts/pictures/<grade>.ts → src/pictures/<name>.svg. Everything is drawn here, nothing is copied from books.
// The outline of Türkiye (turkey.txt) comes from Natural Earth, which is in the public domain. Usage: node scripts/make-pictures.ts
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { pictures as five } from './pictures/5.ts';
import { pictures as six } from './pictures/6.ts';
import { pictures as seven } from './pictures/7.ts';
import { pictures as eight } from './pictures/8.ts';
import { pictures as nine } from './pictures/9.ts';
import { pictures as ten } from './pictures/10.ts';
import { pictures as eleven } from './pictures/11.ts';

const pictures = { ...five, ...six, ...seven, ...eight, ...nine, ...ten, ...eleven };

const out = new URL('../src/pictures/', import.meta.url);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const [name, svg] of Object.entries(pictures)) writeFileSync(new URL(`${name}.svg`, out), svg);
console.log(Object.keys(pictures).length);
