const CACHE = "my-wireless-mic-v1";
const ASSETS = [
  "./", "./index.html", "./manifest.json", "./css/style.css",
  "./js/audio-engine.js", "./js/app.js",
  "./assets/icons/mic-192.png", "./assets/icons/mic-512.png"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
});
