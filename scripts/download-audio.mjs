/**
 * تنزيل تلاوات الآيات القصيرة (مشاريع العفاسي / المنشاوي) لتضمينها offline.
 * الاستخدام: node scripts/download-audio.mjs
 * يمكن استبدال القارئ بتغيير RECITER.
 */
import { writeFile, mkdir, access } from 'node:fs/promises';
import path from 'node:path';

const RECITER = 'Alafasy_128kbps';
const BASE = `https://everyayah.com/data/${RECITER}`;

/** [surah, ayah, fileName] */
const files = [
  // الفاتحة
  ...Array.from({ length: 7 }, (_, i) => [1, i + 1, `00100${i + 1}`]),
  // الإخلاص
  ...Array.from({ length: 4 }, (_, i) => [112, i + 1, `11200${i + 1}`]),
  // الفلق
  ...Array.from({ length: 5 }, (_, i) => [113, i + 1, `11300${i + 1}`]),
  // الناس
  ...Array.from({ length: 6 }, (_, i) => [114, i + 1, `11400${i + 1}`]),
  // الكوثر
  ...Array.from({ length: 3 }, (_, i) => [108, i + 1, `10800${i + 1}`]),
  // العصر
  ...Array.from({ length: 3 }, (_, i) => [103, i + 1, `10300${i + 1}`]),
  // الفيل
  ...Array.from({ length: 5 }, (_, i) => [105, i + 1, `10500${i + 1}`]),
  // قريش
  ...Array.from({ length: 4 }, (_, i) => [106, i + 1, `10600${i + 1}`]),
];

const outDir = path.join(process.cwd(), 'public', 'audio', 'ayat');
await mkdir(outDir, { recursive: true });

for (const [surah, ayah, code] of files) {
  const name = `${surah}-${ayah}.mp3`;
  const dest = path.join(outDir, name);
  try {
    await access(dest);
    console.log(`↷ موجود: ${name}`);
    continue;
  } catch {
    // غير موجود، نزّله
  }
  const res = await fetch(`${BASE}/${code}.mp3`);
  if (!res.ok) {
    console.warn(`✗ فشل ${name}: ${res.status}`);
    continue;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(dest, buf);
  console.log(`✓ ${name} (${(buf.length / 1024).toFixed(0)}KB)`);
}

console.log('\nانتهى تنزيل التلاوات.');
