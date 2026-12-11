/**
 * تنزيل خطوط عربية من Google Fonts وتوليد public/fonts/fonts.css محليًا
 * يعمل مرة واحدة عند الإعداد: node scripts/download-fonts.mjs
 */
import { writeFile, mkdir, readdir, unlink } from 'node:fs/promises';
import path from 'node:path';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

const families = [
  { css: 'Cairo:wght@400;500;600;700;800', slug: 'cairo', name: 'Cairo' },
  { css: 'Amiri:wght@400;700', slug: 'amiri', name: 'Amiri' },
  { css: 'Scheherazade+New:wght@400;700', slug: 'scheherazade', name: 'Scheherazade New' },
];

const outDir = path.join(process.cwd(), 'public', 'fonts');
await mkdir(outDir, { recursive: true });

// تنظيف النسخ القديمة
for (const f of await readdir(outDir)) {
  if (f.endsWith('.woff2') || f === 'fonts.css') await unlink(path.join(outDir, f));
}

let cssOut = `/* خطوط محلية — لا تحتاج اتصالًا بالإنترنت */\n`;

for (const family of families) {
  const url = `https://fonts.googleapis.com/css2?family=${family.css}&display=swap`;
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`فشل تحميل ${family.css}: ${res.status}`);
  const css = await res.text();

  // كل كتلة تبدأ بتعليق المجموعة ثم @font-face
  const regex = /\/\*\s*([a-z-]+)\s*\*\/\s*@font-face\s*\{([^}]*)\}/g;
  let match;

  while ((match = regex.exec(css))) {
    const subset = match[1];
    const body = match[2];
    if (subset !== 'arabic' && subset !== 'latin') continue;

    const weight = body.match(/font-weight:\s*([^;]+);/)?.[1]?.trim() ?? '400';
    const style = body.match(/font-style:\s*([^;]+);/)?.[1]?.trim() ?? 'normal';
    const srcMatch = body.match(/url\((https:[^)]+\.woff2)\)/);
    if (!srcMatch) continue;
    const remote = srcMatch[1];
    const unicodeRange = body.match(/unicode-range:\s*([^;]+);/)?.[1]?.trim();

    const fileName = `${family.slug}-${subset}-${weight.replace(/\s+/g, '-')}.woff2`;
    const fileRes = await fetch(remote, { headers: { 'User-Agent': UA } });
    if (!fileRes.ok) throw new Error(`فشل تحميل الخط ${remote}`);
    const buf = Buffer.from(await fileRes.arrayBuffer());
    await writeFile(path.join(outDir, fileName), buf);
    console.log(`✓ ${fileName} (${(buf.length / 1024).toFixed(0)}KB)`);

    cssOut += `@font-face {
  font-family: '${family.name}';
  font-style: ${style};
  font-weight: ${weight};
  font-display: swap;
  src: url('/fonts/${fileName}') format('woff2');
${unicodeRange ? `  unicode-range: ${unicodeRange};\n` : ''}}\n`;
  }
}

await writeFile(path.join(outDir, 'fonts.css'), cssOut, 'utf8');
console.log('\nتم إنشاء public/fonts/fonts.css');
