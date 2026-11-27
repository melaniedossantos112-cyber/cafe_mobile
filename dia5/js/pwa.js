
/* ==========================================================
   CAFÉ MOBILE - PWA
========================================================== */

if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker.register("./sw.js")
            .then(() => console.log("Service Worker registrado."))
            .catch(erro => console.log("Erro no Service Worker:", erro));

    });

}
