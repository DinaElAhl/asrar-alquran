// Raise VERSION whenever any file changes, so installed apps pick up the update.
const VERSION = "asrar-v112";
const SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./fonts.css",
  "./app.js",
  "./config.js",
  "./sync.js",
  "./i18n.js",
  "./episodes.js",
  "./summaries.js",
  "./learn.js",
  "./game.js",
  "./reflect.js",
  "./titles.js",
  "./related.js",
  "./surahs.js",
  "./tr.js",
  "./reader.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-64.png",
  "./fonts/Amiri-arabic-0df4220b.woff2",
  "./fonts/Amiri-arabic-9c5c7b88.woff2",
  "./fonts/Amiri-latin-c318e872.woff2",
  "./fonts/Amiri-latin-c7292355.woff2",
  "./fonts/ArefRuqaa-arabic-77c9c539.woff2",
  "./fonts/ArefRuqaa-arabic-ac84eb6d.woff2",
  "./fonts/ArefRuqaa-latin-099ff4c4.woff2",
  "./fonts/ArefRuqaa-latin-3ee1fd95.woff2",
  "./fonts/Cairo-arabic-0d2badd4.woff2",
  "./fonts/Cairo-latin-eb4f7cda.woff2",
];

self.addEventListener("install", ev => {
  ev.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", ev => {
  ev.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Pages, scripts and styles: always try the network first, so a new version shows at once;
// fall back to the saved copy only when offline. Fonts and icons: from the cache.
// Anything else (YouTube, Supabase) goes straight to the network.
self.addEventListener("fetch", ev => {
  const req = ev.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const fresh = req.mode === "navigate" || /\.(html|js|css|webmanifest)$/.test(url.pathname) || url.pathname.endsWith("/");
  ev.respondWith(
    caches.open(VERSION).then(async cache => {
      const cached = async () => await cache.match(req, { ignoreSearch: true }) ||
        (req.mode === "navigate" ? await cache.match("./index.html") : undefined);
      if (fresh) {
        try {
          const res = await fetch(req, { cache: "no-cache" });
          if (res && res.ok && res.type === "basic") cache.put(req, res.clone());
          return res;
        } catch (e) {
          return (await cached()) || Response.error();
        }
      }
      const hit = await cached();
      if (hit) return hit;
      const res = await fetch(req);
      if (res && res.ok && res.type === "basic") cache.put(req, res.clone());
      return res;
    })
  );
});
