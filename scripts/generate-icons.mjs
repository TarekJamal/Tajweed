/**
 * توليد أيقونات التطبيق (PNG) من رسم SVG هندسي.
 * التشغيل: npm run icons
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'public', 'icons');

await mkdir(outDir, { recursive: true });

/** مسار نجمة بعدد أذرع. */
function starPath(cx, cy, outer, inner, points = 8) {
  const coords = [];
  const total = points * 2;
  for (let i = 0; i < total; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / points) * i - Math.PI / 2;
    coords.push(`${(cx + Math.cos(angle) * radius).toFixed(2)},${(cy + Math.sin(angle) * radius).toFixed(2)}`);
  }
  return `M${coords.join(' L')} Z`;
}

function iconSvg({ size = 512, maskable = false }) {
  const radius = maskable ? 0 : 112;
  const scale = maskable ? 0.74 : 1;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0E8A63"/>
      <stop offset="0.52" stop-color="#0B6E4F"/>
      <stop offset="1" stop-color="#063A2A"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F3DF9C"/>
      <stop offset="0.5" stop-color="#E9C967"/>
      <stop offset="1" stop-color="#C9A227"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.28" cy="0.18" r="0.75">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.20"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="512" height="512" rx="${radius}" fill="url(#bg)"/>
  <rect width="512" height="512" rx="${radius}" fill="url(#glow)"/>
  <rect x="18" y="18" width="476" height="476" rx="${Math.max(0, radius - 14)}" fill="none" stroke="#C9A227" stroke-opacity="0.35" stroke-width="3"/>

  <g opacity="0.14" fill="none" stroke="#C9A227" stroke-width="1.6">
    <path d="${starPath(88, 88, 18, 7)}"/>
    <path d="${starPath(424, 98, 14, 5.5)}"/>
    <path d="${starPath(92, 420, 12, 4.5)}"/>
    <path d="${starPath(420, 418, 17, 6.5)}"/>
  </g>

  <g transform="translate(256 256) scale(${scale}) translate(-256 -256)">
    <circle cx="256" cy="262" r="138" fill="#FAF7F0" fill-opacity="0.055" stroke="#C9A227" stroke-width="4"/>
    <circle cx="256" cy="262" r="122" fill="none" stroke="#FAF7F0" stroke-opacity="0.12" stroke-width="2"/>

    <path d="${starPath(256, 184, 50, 19)}" fill="url(#gold)"/>
    <path d="${starPath(256, 184, 29, 11)}" fill="#063A2A" fill-opacity="0.22"/>

    <path d="M146 306 C188 284 226 283 256 302 C286 283 324 284 366 306 L366 378 C324 356 286 355 256 374 C226 355 188 356 146 378 Z" fill="#FAF7F0"/>
    <path d="M256 302 L256 374" stroke="#0B6E4F" stroke-width="7" stroke-linecap="round"/>
    <path d="M170 322 C200 309 224 310 244 321" fill="none" stroke="#C9A227" stroke-width="4" stroke-linecap="round" stroke-opacity="0.85"/>
    <path d="M342 322 C312 309 288 310 268 321" fill="none" stroke="#C9A227" stroke-width="4" stroke-linecap="round" stroke-opacity="0.85"/>
    <path d="M170 345 C200 333 224 334 244 344" fill="none" stroke="#0B6E4F" stroke-width="3.5" stroke-linecap="round" stroke-opacity="0.35"/>
    <path d="M342 345 C312 333 288 334 268 344" fill="none" stroke="#0B6E4F" stroke-width="3.5" stroke-linecap="round" stroke-opacity="0.35"/>

    <circle cx="256" cy="412" r="5" fill="#C9A227" fill-opacity="0.8"/>
  </g>
</svg>`;
}

const jobs = [
  { file: 'icon-192.png', size: 192, maskable: false },
  { file: 'icon-512.png', size: 512, maskable: false },
  { file: 'maskable-512.png', size: 512, maskable: true },
  { file: 'apple-touch-icon.png', size: 180, maskable: true },
];

for (const job of jobs) {
  await sharp(Buffer.from(iconSvg(job))).png({ compressionLevel: 9 }).toFile(resolve(outDir, job.file));
  console.log(`✓ ${job.file}`);
}

console.log('تم توليد الأيقونات في public/icons');
