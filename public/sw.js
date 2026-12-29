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

function dadosDoPush(evento) {
  try {
    return evento.data ? evento.data.json() : {};
  } catch {
    return { corpo: evento.data ? evento.data.text() : "" };
  }
}

function caminhoDoAviso(url) {
  try {
    return new URL(url, self.location.origin).pathname;
  } catch {
    return "/";
  }
}

self.addEventListener("push", (evento) => {
  const dados = dadosDoPush(evento);
  evento.waitUntil(
    (async () => {
      const url = typeof dados.url === "string" && dados.url ? dados.url : "/";
      const caminho = caminhoDoAviso(url);
      const clientes = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const visivel = clientes.some((cliente) => {
        try {
          return cliente.visibilityState === "visible" && new URL(cliente.url).pathname === caminho;
        } catch {
          return false;
        }
      });
      if (visivel) {
        for (const cliente of clientes) {
          try {
            if (new URL(cliente.url).pathname === caminho) {
              cliente.postMessage({ tipo: "push-evento", url });
            }
          } catch {
            /* A aba segue com o sino, se a mensagem não chegar. */
          }
        }
        return;
      }
      await self.registration.showNotification(dados.titulo || "DaGalera", {
        body: dados.corpo || "",
        icon: "/icone-192.png",
        badge: "/icone-192.png",
        tag: dados.tag || undefined,
        data: { url },
      });
    })(),
  );
});

self.addEventListener("notificationclick", (evento) => {
  evento.notification.close();
  const url = evento.notification.data && evento.notification.data.url ? evento.notification.data.url : "/";
  evento.waitUntil(
    (async () => {
      const destino = new URL(url, self.location.origin);
      const clientes = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const cliente of clientes) {
        try {
          if (new URL(cliente.url).pathname === destino.pathname && "focus" in cliente) {
            await cliente.focus();
            if ("navigate" in cliente) await cliente.navigate(destino.href);
            else cliente.postMessage({ tipo: "abrir-aviso", url: destino.href });
            return;
          }
        } catch {
          /* Tenta a próxima aba. */
        }
      }
      await self.clients.openWindow(destino.href);
    })(),
  );
});
