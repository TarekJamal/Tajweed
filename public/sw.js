/* eslint-disable no-restricted-globals */
/**
 * عامل الخدمة (Service Worker) — نسخة يدوية مستقرة تعمل دون خطوة بناء إضافية.
 * الاستراتيجيات:
 *  - صفحات التنقل: الشبكة أولًا ثم النسخة المحفوظة ثم صفحة عدم الاتصال.
 *  - أصول Next.js والخطوط والأيقونات: التخزين أولًا مع تحديث في الخلفية.
 *  - تلاوات الآيات: تخزين طويل الأمد لتشغيلها دون اتصال.
 */

const VERSION = 'tagweed-v1.1.0';
const PAGES_CACHE = `${VERSION}-pages`;
const STATIC_CACHE = `${VERSION}-static`;
const AUDIO_CACHE = `${VERSION}-audio`;
const OFFLINE_URL = '/offline.html';

const CORE_PAGES = [
  '/',
  '/levels',
  '/letters',
  '/articulation',
  '/quran',
  '/quiz',
  '/progress',
  '/settings',
  '/certificate',
  '/offline.html',
  '/manifest.webmanifest',
];

const CORE_ASSETS = [
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/maskable-512.png',
  '/icons/apple-touch-icon.png',
  '/icons/favicon.svg',
  '/fonts/fonts.css',
  '/fonts/cairo-arabic-400.woff2',
  '/fonts/cairo-arabic-700.woff2',
  '/fonts/cairo-arabic-800.woff2',
  '/fonts/amiri-arabic-400.woff2',
  '/fonts/amiri-arabic-700.woff2',
  '/fonts/scheherazade-arabic-400.woff2',
  '/fonts/scheherazade-arabic-700.woff2',
];

/** يستخرج روابط أصول Next.js من HTML لتدفئتها مسبقًا. */
async function warmStaticAssets(html) {
  if (!html) return;
  const matches = html.match(/\/_next\/static\/[^"'\s)]+?\.(?:js|css)/g) || [];
  const unique = [...new Set(matches)];
  if (!unique.length) return;
  const cache = await caches.open(STATIC_CACHE);
  await Promise.all(
    unique.slice(0, 40).map(async (url) => {
      try {
        const existing = await cache.match(url);
        if (existing) return;
        const response = await fetch(url, { cache: 'reload' });
        if (response.ok) await cache.put(url, response);
      } catch {
        /* تجاهل الأصول التي تعذر تحميلها */
      }
    }),
  );
}

async function precache() {
  const pages = await caches.open(PAGES_CACHE);
  await Promise.all(
    CORE_PAGES.map(async (url) => {
      try {
        const response = await fetch(url, { cache: 'reload' });
        if (!response.ok) return;
        await pages.put(url, response.clone());
        if (url === '/' || url.endsWith('.html') || !url.includes('.')) {
          const html = await response.clone().text();
          await warmStaticAssets(html);
        }
      } catch {
        /* استمر حتى لو فشل أحد المسارات */
      }
    }),
  );

  const assets = await caches.open(STATIC_CACHE);
  await Promise.all(
    CORE_ASSETS.map(async (url) => {
      try {
        const response = await fetch(url, { cache: 'reload' });
        if (response.ok) await assets.put(url, response);
      } catch {
        /* تجاهل */
      }
    }),
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      await precache();
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => ![PAGES_CACHE, STATIC_CACHE, AUDIO_CACHE].includes(key))
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

function isStaticAsset(url) {
  return (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/fonts/') ||
    url.pathname.startsWith('/icons/') ||
    /\.(?:css|js|woff2?|png|jpe?g|webp|avif|svg|ico)$/i.test(url.pathname)
  );
}

/** التخزين أولًا ثم تحديث النسخة في الخلفية. */
async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request, { ignoreSearch: false });
  if (cached) {
    fetch(request)
      .then((response) => {
        if (response && response.ok) cache.put(request, response.clone());
      })
      .catch(() => undefined);
    return cached;
  }
  try {
    const response = await fetch(request);
    if (response && response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const fallback = await caches.match('/');
    if (fallback) return fallback;
    throw error;
  }
}

/** يعيد أفضل نسخة محفوظة لطلب تنقل عند تعذر الشبكة. */
async function offlineFallback(request) {
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) return cached;
  if (request.mode === 'navigate') {
    const offline = await caches.match(OFFLINE_URL);
    if (offline) return offline;
    const home = await caches.match('/');
    if (home) return home;
  }
  return undefined;
}

/** الشبكة أولًا مع رجوع إلى النسخة المحفوظة. */
async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      await cache.put(request, response.clone());
      return response;
    }
    // بعض الوسطاء يعيدون 502/503 بدل رفض الطلب عند توقف الخادم؛
    // في هذه الحالة نفضّل النسخة المحفوظة على صفحة خطأ.
    if (response && response.status >= 500) {
      const fallback = await offlineFallback(request);
      if (fallback) return fallback;
    }
    return response;
  } catch (error) {
    const fallback = await offlineFallback(request);
    if (fallback) return fallback;
    throw error;
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  // طلبات النطاق الجزئي للصوت تُترك للمتصفح لتجنب مشاكل التخزين المؤقت.
  if (request.headers.has('range')) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, PAGES_CACHE));
    return;
  }

  if (url.pathname.startsWith('/audio/')) {
    event.respondWith(cacheFirst(request, AUDIO_CACHE));
    return;
  }

  if (isStaticAsset(url)) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
        }
        return response;
      })
      .catch(async () => (await caches.match(request)) || Response.error()),
  );
});
