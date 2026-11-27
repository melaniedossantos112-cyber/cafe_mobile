
/* ==========================================================
   CAFÉ MOBILE - SERVICE WORKER
========================================================== */

const CACHE_NAME = "cafe-mobile-v3";

const ARQUIVOS = [
    "./",
    "./index.html",
    "./css/style.css",
    "./js/dados.js",
    "./js/app.js",
    "./js/camera.js",
    "./js/pwa.js",
    "./manifest.json"
];

self.addEventListener("install", evento => {

    evento.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(ARQUIVOS))
            .then(() => self.skipWaiting())
    );

});

self.addEventListener("activate", evento => {

    evento.waitUntil(
        caches.keys().then(chaves => {

            return Promise.all(
                chaves.map(chave => {

                    if (chave !== CACHE_NAME) {
                        return caches.delete(chave);
                    }

                })
            );

        }).then(() => self.clients.claim())
    );

});

self.addEventListener("fetch", evento => {

    if (evento.request.method !== "GET") return;

    evento.respondWith(

        fetch(evento.request)
            .then(resposta => {

                if (resposta && resposta.status === 200) {

                    const copia = resposta.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(evento.request, copia);
                    });

                }

                return resposta;

            })
            .catch(() => caches.match(evento.request))

    );

});
