const CACHE_NAME = "stamp-rally-v2";
const SHELL_URLS = ["/", "/user", "/user/stamps", "/admin", "/manifest.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_URLS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  // API リクエストはキャッシュしない
  if (event.request.url.includes("/api/")) return;

  // ネットワーク優先。キャッシュ優先にするとデプロイ後も古い画面が出続けるため、
  // キャッシュはオフライン時のフォールバックとしてのみ使う。
  event.respondWith(
    fetch(event.request).catch(async () => {
      const cached = await caches.match(event.request);
      return cached ?? caches.match("/");
    })
  );
});
