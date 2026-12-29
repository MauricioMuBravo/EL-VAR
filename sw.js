// Service worker: guarda la app en el dispositivo para que abra sin internet.
// IMPORTANTE: cambia VERSION cada vez que publiques cambios, para que todos reciban la nueva.
const VERSION = "mesa-var-v1";
const ARCHIVOS = [
  "./",
  "./index.html",
  "./estilos.css",
  "./mesa.js",
  "./manifest.webmanifest",
  "./iconos/icono-192.png",
  "./iconos/icono-512.png",
  "./iconos/apple-touch-icon.png",
];

// Al instalarse, guarda todos los archivos de la app
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(VERSION)
      .then((c) => c.addAll(ARCHIVOS))
      .then(() => self.skipWaiting()),
  );
});

// Al activarse, borra las copias de versiones anteriores
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((nombres) => Promise.all(nombres.filter((n) => n !== VERSION).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

// Responde con la copia guardada (rápido y sin internet) y la actualiza en segundo plano
self.addEventListener("fetch", (e) => {
  const pedido = e.request;
  if (pedido.method !== "GET" || !pedido.url.startsWith("http")) return;
  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      let guardada = await cache.match(pedido, { ignoreSearch: true });
      if (!guardada && pedido.mode === "navigate") guardada = await cache.match("./index.html");
      const deRed = fetch(pedido)
        .then((r) => {
          if (r.ok || r.type === "opaque") cache.put(pedido, r.clone());
          return r;
        })
        .catch(() => guardada || Response.error());
      if (guardada) {
        e.waitUntil(deRed.catch(() => {}));
        return guardada;
      }
      return deRed;
    }),
  );
});
