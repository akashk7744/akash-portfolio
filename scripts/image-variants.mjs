/* Makes the smaller AVIF copies of the images in /public that the pages load
   in place of the full-size originals (src/components/Picture).

   Run it after adding or replacing one of the images listed below. Until then
   nothing breaks: a copy is only used while it matches its original, so a
   changed or new image is simply served at full size, and the build says so.

   sharp is not a dependency of the site, so it is borrowed from anywhere else:

     mkdir ../img-tools && cd ../img-tools && npm init -y && npm i sharp
     cd - && node scripts/image-variants.mjs ../img-tools

   Originals are only read, never written. */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';

const sharpFrom = process.argv[2];
if (!sharpFrom) {
  console.error('usage: node scripts/image-variants.mjs <folder with sharp installed>');
  process.exit(1);
}
const sharp = createRequire(join(resolve(sharpFrom), 'x.js'))('sharp');

const PUBLIC = resolve(import.meta.dirname, '../public');
const OUT = join(PUBLIC, 'img');

/* Widths cover 1x to 3x screens at the sizes the layouts use. 0 is the
   original's own width. 4:4:4 chroma keeps coloured interface text crisp;
   the originals, being JPEG or WebP, already halved it. */
const PHONE = [400, 640, 960];
const WEB = [720, 1040, 0];
const ICON = [192, 384, 0];
const JOBS = [
  ['projects/yoke-yoga/', PHONE],
  ['projects/soul33/', PHONE],
  ['projects/sailorshub/', PHONE],
  ['projects/clinical-compass-md/', PHONE],
  ['projects/rewater/', PHONE],
  ['projects/intrinsicvalue/', WEB],
  ['projects/yoke-yoga.webp', ICON],
  ['projects/soul33.jpg', ICON],
  ['projects/culture-max.webp', ICON],
  ['projects/sailorshub.jpg', ICON],
  ['projects/clinical-compass-md.webp', [192, 384, 640]],
  ['contact-banner.webp', [0]],
  // the drawing the About portrait rests on (ShaderPortraitReveal)
  ['before-reveal.webp', [0], { quality: 66, chromaSubsampling: '4:2:0' }],
];
const AVIF = { quality: 75, chromaSubsampling: '4:4:4', effort: 6 };

mkdirSync(OUT, { recursive: true });
const wanted = new Set();
for (const [path, widths, options] of JOBS) {
  const files = path.endsWith('/')
    ? readdirSync(join(PUBLIC, path)).map((f) => path + f)
    : [path];
  for (const file of files) {
    const source = readFileSync(join(PUBLIC, file));
    // the same name the image-variants plugin in vite.config.ts looks for
    const hash = createHash('sha256').update(source).digest('hex').slice(0, 8);
    const stem = file.replace(/\.\w+$/, '').replaceAll('/', '~');
    const full = (await sharp(source).metadata()).width;
    for (const w of new Set(widths.map((w) => Math.min(w || full, full)))) {
      const name = `${stem}.${hash}.${w}.avif`;
      wanted.add(name);
      if (existsSync(join(OUT, name))) continue;
      const out = await sharp(source)
        .resize({ width: w, kernel: 'lanczos3' })
        .avif({ ...AVIF, ...options })
        .toBuffer();
      writeFileSync(join(OUT, name), out);
      console.log(`${name}  ${(out.length / 1024).toFixed(0)} kB (original ${(source.length / 1024).toFixed(0)} kB)`);
    }
  }
}
for (const old of readdirSync(OUT)) if (!wanted.has(old)) unlinkSync(join(OUT, old));
