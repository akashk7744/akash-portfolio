/* Makes the page pictures the résumé viewer shows on phones and tablets
   (src/components/ResumeViewer) from public/akash-khangare-resume.pdf.

   Run it after replacing that PDF. The pictures carry the PDF's hash in their
   names, so until it has been run the old ones are simply not used: the Resume
   links open the PDF itself, and the build says so.

   It needs pdftoppm on the PATH (it comes with Git for Windows and poppler)
   and sharp, borrowed from outside the site as in image-variants.mjs:

     node scripts/resume-pages.mjs ../img-tools */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, unlinkSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const sharpFrom = process.argv[2];
if (!sharpFrom) {
  console.error('usage: node scripts/resume-pages.mjs <folder with sharp installed>');
  process.exit(1);
}
const sharp = createRequire(join(resolve(sharpFrom), 'x.js'))('sharp');

const PDF = resolve(import.meta.dirname, '../public/akash-khangare-resume.pdf');
const OUT = resolve(import.meta.dirname, '../public/resume');
/* AVIF fitted to a phone and zoomed in, and a WebP for phones without AVIF
   (an iPhone before iOS 16). */
const FILES = [
  [1300, 'avif', { quality: 55, chromaSubsampling: '4:4:4', effort: 5 }],
  [2200, 'avif', { quality: 55, chromaSubsampling: '4:4:4', effort: 5 }],
  [1300, 'webp', { quality: 70, effort: 6 }],
];

const hash = createHash('sha256').update(readFileSync(PDF)).digest('hex').slice(0, 8);
const tmp = mkdtempSync(join(tmpdir(), 'resume-'));
execFileSync('pdftoppm', ['-r', '300', '-png', PDF, join(tmp, 'p')]);

mkdirSync(OUT, { recursive: true });
const made = new Set();
for (const [i, png] of readdirSync(tmp).sort().entries())
  for (const [w, type, options] of FILES) {
    const name = `${hash}.${i + 1}.${w}.${type}`;
    const { size } = await sharp(join(tmp, png))
      .resize({ width: w })
      .toFormat(type, options)
      .toFile(join(OUT, name));
    made.add(name);
    console.log(`${name}  ${(size / 1024).toFixed(0)} kB`);
  }
rmSync(tmp, { recursive: true });
// pictures of an earlier résumé
for (const old of readdirSync(OUT))
  if (/^[0-9a-f]{8}\.\d+\.\d+\.(webp|avif)$/.test(old) && !made.has(old)) unlinkSync(join(OUT, old));
