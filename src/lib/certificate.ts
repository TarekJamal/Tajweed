/**
 * توليد شهادة إتمام بصيغة PNG عبر Canvas.
 * كل الرسم يتم محليًا في المتصفح، ولا يُرسل أي شيء إلى خادم.
 */

export interface CertificateData {
  name: string;
  levelTitle: string;
  levelNumber: number;
  date: string;
  xp: number;
  demo?: boolean;
}

const WIDTH = 1600;
const HEIGHT = 1130;

/** تنسيق الأرقام بالأرقام العربية الهندية لتناسب نص الشهادة. */
const arabicNumber = new Intl.NumberFormat('ar-EG');

const COLORS = {
  emerald: '#0B6E4F',
  emeraldDeep: '#063A2A',
  emeraldLight: '#0E8A63',
  gold: '#C9A227',
  goldLight: '#E9C967',
  goldPale: '#F3DF9C',
  ivory: '#FAF7F0',
  ivoryDark: '#F3EDE0',
  night: '#1A1A2E',
  muted: '#5D5D76',
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

/** نجمة ثمانية الأطراف تُستخدم كزخرفة في الأركان. */
function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outer: number,
  color: string,
  alpha = 1,
) {
  const inner = outer * 0.42;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 16; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 8) * i - Math.PI / 2;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCorner(ctx: CanvasRenderingContext2D, x: number, y: number, flipX: number, flipY: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX, flipY);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.85;

  ctx.beginPath();
  ctx.moveTo(0, 92);
  ctx.lineTo(0, 44);
  ctx.quadraticCurveTo(0, 0, 44, 0);
  ctx.lineTo(92, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(24, 96);
  ctx.lineTo(24, 62);
  ctx.quadraticCurveTo(24, 24, 62, 24);
  ctx.lineTo(96, 24);
  ctx.globalAlpha = 0.45;
  ctx.stroke();

  drawStar(ctx, 34, 34, 13, COLORS.gold, 0.9);
  ctx.restore();
}

function setFont(ctx: CanvasRenderingContext2D, weight: number, size: number, family: 'cairo' | 'amiri') {
  const stack =
    family === 'amiri'
      ? 'Amiri, "Scheherazade New", "Traditional Arabic", serif'
      : 'Cairo, "Segoe UI", sans-serif';
  ctx.font = `${weight} ${size}px ${stack}`;
}

async function ensureFonts(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  const jobs = [
    document.fonts.load('400 40px Cairo', 'شهادة'),
    document.fonts.load('700 40px Cairo', 'شهادة'),
    document.fonts.load('800 40px Cairo', 'شهادة'),
    document.fonts.load('400 40px Amiri', 'بسم الله'),
    document.fonts.load('700 40px Amiri', 'بسم الله'),
  ];
  try {
    await Promise.all(jobs);
    await document.fonts.ready;
  } catch {
    /* إن تعذر تحميل خط، سيستخدم المتصفح البديل */
  }
}

/** يرسم الشهادة ويعيد Blob بصيغة PNG. */
export async function renderCertificate(data: CertificateData): Promise<Blob> {
  await ensureFonts();

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas-unsupported');

  /* الخلفية */
  const bg = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  bg.addColorStop(0, '#FFFDF8');
  bg.addColorStop(0.5, COLORS.ivory);
  bg.addColorStop(1, COLORS.ivoryDark);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  /* نقشة خفيفة مقصوصة داخل الإطار الداخلي */
  ctx.save();
  roundRect(ctx, 84, 84, WIDTH - 168, HEIGHT - 168, 12);
  ctx.clip();
  ctx.globalAlpha = 0.045;
  ctx.strokeStyle = COLORS.emerald;
  ctx.lineWidth = 1.5;
  for (let x = 60; x < WIDTH; x += 96) {
    for (let y = 60; y < HEIGHT; y += 96) {
      drawStar(ctx, x, y, 10, COLORS.emerald, 0.5);
    }
  }
  ctx.restore();

  /* الإطار الخارجي */
  ctx.strokeStyle = COLORS.emerald;
  ctx.lineWidth = 18;
  roundRect(ctx, 34, 34, WIDTH - 68, HEIGHT - 68, 26);
  ctx.stroke();

  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  roundRect(ctx, 62, 62, WIDTH - 124, HEIGHT - 124, 18);
  ctx.stroke();

  ctx.strokeStyle = COLORS.goldLight;
  ctx.lineWidth = 1.5;
  roundRect(ctx, 78, 78, WIDTH - 156, HEIGHT - 156, 14);
  ctx.stroke();

  /* زخارف الأركان */
  drawCorner(ctx, 96, 96, 1, 1);
  drawCorner(ctx, WIDTH - 96, 96, -1, 1);
  drawCorner(ctx, 96, HEIGHT - 96, 1, -1);
  drawCorner(ctx, WIDTH - 96, HEIGHT - 96, -1, -1);

  /* الشعار */
  const logoY = 200;
  ctx.save();
  ctx.beginPath();
  ctx.arc(WIDTH / 2, logoY, 62, 0, Math.PI * 2);
  const logoGradient = ctx.createLinearGradient(WIDTH / 2 - 62, logoY - 62, WIDTH / 2 + 62, logoY + 62);
  logoGradient.addColorStop(0, COLORS.emeraldLight);
  logoGradient.addColorStop(1, COLORS.emeraldDeep);
  ctx.fillStyle = logoGradient;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.goldPale;
  setFont(ctx, 700, 74, 'amiri');
  ctx.fillText('ت', WIDTH / 2, logoY + 4);

  /* العنوان */
  ctx.fillStyle = COLORS.emeraldDeep;
  setFont(ctx, 800, 62, 'cairo');
  ctx.fillText('شهادة إتمام', WIDTH / 2, 344);

  /* فاصل ذهبي */
  ctx.save();
  const divider = ctx.createLinearGradient(WIDTH / 2 - 280, 0, WIDTH / 2 + 280, 0);
  divider.addColorStop(0, 'rgba(201,162,39,0)');
  divider.addColorStop(0.5, COLORS.gold);
  divider.addColorStop(1, 'rgba(201,162,39,0)');
  ctx.fillStyle = divider;
  ctx.fillRect(WIDTH / 2 - 280, 392, 560, 2);
  drawStar(ctx, WIDTH / 2, 393, 9, COLORS.gold, 1);
  ctx.restore();

  ctx.fillStyle = COLORS.muted;
  setFont(ctx, 400, 30, 'cairo');
  ctx.fillText('تُمنح هذه الشهادة بكل فخر واعتزاز إلى', WIDTH / 2, 450);

  /* الاسم */
  const name = (data.name || 'طالب العلم').trim().slice(0, 48);
  let nameSize = 92;
  setFont(ctx, 700, nameSize, 'amiri');
  while (ctx.measureText(name).width > 1080 && nameSize > 46) {
    nameSize -= 4;
    setFont(ctx, 700, nameSize, 'amiri');
  }
  ctx.fillStyle = COLORS.emeraldDeep;
  ctx.fillText(name, WIDTH / 2, 548);

  ctx.strokeStyle = 'rgba(201,162,39,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(WIDTH / 2 - 330, 606);
  ctx.lineTo(WIDTH / 2 + 330, 606);
  ctx.stroke();

  /* المستوى */
  ctx.fillStyle = COLORS.muted;
  setFont(ctx, 400, 28, 'cairo');
  ctx.fillText('وذلك لإتمامه بنجاح مستوى', WIDTH / 2, 670);

  ctx.fillStyle = COLORS.gold;
  setFont(ctx, 800, 54, 'cairo');
  ctx.fillText(`«${data.levelTitle}»`, WIDTH / 2, 742);

  ctx.fillStyle = COLORS.muted;
  setFont(ctx, 400, 26, 'cairo');
  ctx.fillText(
    `في تطبيق «تجويد» لتعلم الحروف ومخارجها وصفاتها وأحكام التلاوة — المستوى ${arabicNumber.format(data.levelNumber)}`,
    WIDTH / 2,
    806,
  );

  /* التفاصيل */
  ctx.fillStyle = COLORS.emerald;
  setFont(ctx, 700, 26, 'cairo');
  ctx.fillText(`مجموع نقاط الخبرة: ${arabicNumber.format(data.xp)} XP`, WIDTH / 2, 862);

  /* التذييل */
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.muted;
  setFont(ctx, 400, 24, 'cairo');
  ctx.fillText('التاريخ', WIDTH - 220, 962);
  ctx.fillStyle = COLORS.night;
  setFont(ctx, 700, 28, 'cairo');
  ctx.fillText(data.date, WIDTH - 220, 1000);

  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.muted;
  setFont(ctx, 400, 24, 'cairo');
  ctx.fillText('فريق تجويد', 220, 962);
  ctx.strokeStyle = 'rgba(26,26,46,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(150, 980);
  ctx.lineTo(330, 980);
  ctx.stroke();
  ctx.fillStyle = COLORS.emerald;
  setFont(ctx, 400, 24, 'amiri');
  ctx.fillText('رحلة إتقان التلاوة', 220, 1012);

  /* ختم */
  ctx.textAlign = 'center';
  ctx.save();
  ctx.translate(WIDTH / 2, 970);
  ctx.beginPath();
  ctx.arc(0, 0, 58, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(11,110,79,0.06)';
  ctx.fill();
  ctx.strokeStyle = COLORS.emerald;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 47, 0, Math.PI * 2);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();
  ctx.fillStyle = COLORS.emerald;
  setFont(ctx, 700, 21, 'cairo');
  ctx.fillText('تجويد', 0, -7);
  setFont(ctx, 400, 15, 'cairo');
  ctx.fillStyle = COLORS.muted;
  ctx.fillText('معتمد', 0, 20);
  ctx.restore();

  /* علامة النموذج */
  if (data.demo) {
    ctx.save();
    ctx.translate(WIDTH / 2, HEIGHT / 2);
    ctx.rotate(-Math.PI / 9);
    ctx.globalAlpha = 0.09;
    ctx.fillStyle = COLORS.emerald;
    setFont(ctx, 800, 190, 'cairo');
    ctx.fillText('نموذج', 0, 0);
    ctx.restore();
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('png-encoding-failed'));
    }, 'image/png');
  });
}

/** تنزيل Blob كملف. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/** مشاركة الشهادة إن دعم المتصفح مشاركة الملفات، وإلا يعيد false. */
export async function shareCertificate(blob: Blob, filename: string, title: string): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.share) return false;
  const file = new File([blob], filename, { type: 'image/png' });
  const payload: ShareData = { title, text: 'شهادة إتمام من تطبيق تجويد', files: [file] };
  if (navigator.canShare && !navigator.canShare(payload)) return false;
  try {
    await navigator.share(payload);
    return true;
  } catch {
    return false;
  }
}

export function certificateFileName(name: string): string {
  const safe = (name || 'شهادة').trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '-');
  return `شهادة-تجويد-${safe || 'طالب'}.png`;
}

/** تاريخ عربي منسق للشهادة. */
export function arabicCertificateDate(date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('ar-SA', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toLocaleDateString('ar');
  }
}
