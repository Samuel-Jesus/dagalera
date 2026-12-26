const CACHE = "dagalera-casca-v1";
const OFFLINE = "/offline.html";

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll([OFFLINE, "/icone-192.png", "/icone-512.png"])),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys().then((chaves) =>
      Promise.all(chaves.filter((chave) => chave !== CACHE).map((chave) => caches.delete(chave))),
    ).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (evento) => {
  if (evento.request.method !== "GET") return;

  if (evento.request.mode === "navigate") {
    evento.respondWith(
      fetch(evento.request).catch(async () => {
        const offline = await caches.match(OFFLINE);
        return (
          offline ??
          new Response("Sem internet", {
            status: 503,
            headers: { "content-type": "text/plain; charset=utf-8" },
          })
        );
      }),
    );
    return;
  }

  evento.respondWith(fetch(evento.request));
});
