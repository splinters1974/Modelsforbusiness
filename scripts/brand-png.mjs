// Generates transparent PNG versions of the logo mark and the social image.
// Run: node scripts/brand-png.mjs
import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';

const mark = await readFile('public/brand/mark.svg');
const rev = await readFile('public/brand/mark-reverse.svg');
for (const s of [32, 180, 192, 512, 1024]) {
  await sharp(mark, { density: 72 * (s / 64) }).resize(s, s).png().toFile(`public/brand/mark-${s}.png`);
}
await sharp(rev, { density: 72 * 8 }).resize(512, 512).png().toFile('public/brand/mark-reverse-512.png');
await sharp(mark, { density: 72 * (180 / 64) }).resize(140, 140).extend({ top: 20, bottom: 20, left: 20, right: 20, background: '#ffffff' }).flatten({ background: '#fff' }).png().toFile('public/apple-touch-icon.png');

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#14283F"/>
  <g stroke="#263F57" stroke-width="1">${Array.from({ length: 12 }, (_, i) => `<line x1="0" x2="1200" y1="${60 + i * 50}" y2="${60 + i * 50}"/>`).join('')}</g>
  <g transform="translate(90 120) scale(2.2)">${rev.toString().replace(/<\/?svg[^>]*>/g, '')}</g>
  <text x="90" y="380" font-family="Inter" font-weight="800" font-size="72" fill="#FFFFFF" letter-spacing="-2">Models for Business</text>
  <text x="90" y="450" font-family="Inter" font-weight="500" font-size="36" fill="#A9BCCD">Practical tools. Better business decisions.</text>
  <rect x="90" y="510" width="120" height="6" fill="#008F83"/>
</svg>`;
await sharp(Buffer.from(og)).png().toFile('public/og-default.png');
console.log('Brand PNGs written');
