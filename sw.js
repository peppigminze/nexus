// NEXUS Service Worker – App offline startbar. Eigene Dateien: Netzwerk zuerst, Cache als Rückfall.
// Firebase-SDK (www.gstatic.com, feste Version) wird beim ersten Laden mitgespeichert, damit das Konto offline startet.
const CACHE = 'nexus-v1';
const ASSETS = [
  "./",
  "./css/fonts.css",
  "./css/hub.css",
  "./css/nexus.css",
  "./favicon.svg",
  "./fonts/jetbrains-mono-latin-wght-normal.woff2",
  "./fonts/sora-latin-wght-normal.woff2",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/icon.svg",
  "./index.html",
  "./js/core.js",
  "./js/egg.js",
  "./js/hub.js",
  "./js/icons.js",
  "./js/nets/claude-chat.js",
  "./js/theme.js",
  "./manifest.webmanifest",
  "./map.html",
  "./pm-cloud.js",
  "./pm-kit.js",
  "./vendor/three-r147/build/three.min.js",
  "./vendor/three-r147/examples/js/controls/OrbitControls.js",
  "./vendor/three-r147/examples/js/postprocessing/EffectComposer.js",
  "./vendor/three-r147/examples/js/postprocessing/RenderPass.js",
  "./vendor/three-r147/examples/js/postprocessing/ShaderPass.js",
  "./vendor/three-r147/examples/js/postprocessing/UnrealBloomPass.js",
  "./vendor/three-r147/examples/js/shaders/CopyShader.js",
  "./vendor/three-r147/examples/js/shaders/LuminosityHighPassShader.js"
];
const SDK = 'https://www.gstatic.com/firebasejs/';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(ASSETS.map((a) => c.add(a).catch(() => {})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('nexus-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.href.startsWith(SDK)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    })));
    return;
  }
  if (url.origin !== self.location.origin) return;
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))));
});
