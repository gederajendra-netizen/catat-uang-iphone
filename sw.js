// Menyimpan salinan aplikasi supaya tetap bisa dibuka tanpa internet.
// Versi baru diambil di belakang layar dan terpakai saat aplikasi dibuka berikutnya.
const SIMPANAN = 'catat-uang';
const FILE = ['./', 'manifest.webmanifest', 'ikon-180.png', 'ikon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SIMPANAN).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const kunci = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(SIMPANAN).then(async c => {
    const lama = await c.match(kunci);
    const baru = fetch(e.request, { cache: 'no-cache' }).then(r => {
      if (r.ok) return c.put(kunci, r.clone()).then(() => r);
      return r;
    });
    if (!lama) return baru;
    e.waitUntil(baru.catch(() => {}));
    return lama;
  }));
});
