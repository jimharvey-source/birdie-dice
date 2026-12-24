// Birdie Dice offline copy.
// Change VERSION on every release so phones pick up the new files.
var VERSION = "birdie-dice-2026-12-24g";
var FILES = [
  "/",
  "/play",
  "/privacy.html",
  "/rules.html",
  "/terms.html",
  "/consent.js",
  "/manifest.webmanifest",
  "/icons/favicon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
  "/img/birdiedice-banner.png",
  "/fonts/fraunces-latin-700-normal.woff2",
  "/fonts/ibm-plex-sans-latin-400-normal.woff2",
  "/fonts/oswald-latin-500-normal.woff2",
  "/fonts/oswald-latin-600-normal.woff2",
  "/fonts/ibm-plex-sans-latin-500-normal.woff2",
  "/fonts/ibm-plex-sans-latin-600-normal.woff2"
];

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(VERSION).then(function (cache) { return cache.addAll(FILES); }));
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname.indexOf("/_vercel/") === 0 || url.pathname.indexOf("/api/") === 0) return;

  // Pages: try the network for three seconds, then fall back to the saved copy. The game is /play.
  if (req.mode === "navigate") {
    var key = url.pathname;
    event.respondWith(new Promise(function (resolve) {
      var done = false;
      var fallback = function () {
        if (done) return;
        done = true;
        caches.match(key).then(function (hit) {
          resolve(hit || caches.match("/play"));
        });
      };
      var timer = setTimeout(fallback, 3000);
      fetch(req).then(function (res) {
        if (done) return;
        clearTimeout(timer);
        done = true;
        if (res.ok && !res.redirected) {
          var copy = res.clone();
          caches.open(VERSION).then(function (cache) { cache.put(key, copy); });
        }
        resolve(res);
      }).catch(function () { clearTimeout(timer); fallback(); });
    }));
    return;
  }

  // Fonts, icons and the rest: the saved copy first, the network if it is missing.
  event.respondWith(caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    });
  }));
});
