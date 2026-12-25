/* نظام آمنة سيرف — عامل الخدمة: يحفظ واجهة الفتح فقط (الشعار والصفحة)، ولا يحفظ أي بيانات من النظام.
 * النظام نفسه يُحمَّل دائماً من Google مباشرة، فلا تظهر بيانات قديمة. */
var CACHE = 'as-shell-v1';
var SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/favicon-48.png', 'fonts/tajawal-500.woff', 'fonts/tajawal-800.woff'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return; /* طلبات النظام (Google) لا تمر من هنا */
  if (e.request.mode === 'navigate') {
    /* الصفحة: من الشبكة أولاً، ومن الحفظ عند انقطاع الإنترنت */
    e.respondWith(fetch(e.request).then(function (r) { var c = r.clone(); caches.open(CACHE).then(function (x) { x.put('index.html', c); }); return r; })
      .catch(function () { return caches.match('index.html'); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function (hit) { return hit || fetch(e.request); }));
});
