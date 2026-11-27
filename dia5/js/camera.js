
/* ==========================================================
   CAFÉ MOBILE
   camera.js - câmera, escolha de fotos e galeria
========================================================== */

const videoCamera = document.getElementById("videoCamera");
const canvasCamera = document.getElementById("canvasCamera");
const previewFoto = document.getElementById("previewFoto");
const mensagemCamera = document.getElementById("mensagemCamera");
const btnAbrirCamera = document.getElementById("btnAbrirCamera");
const btnTirarFoto = document.getElementById("btnTirarFoto");
const inputFoto = document.getElementById("inputFoto");
const btnSalvarFoto = document.getElementById("btnSalvarFoto");
const btnFecharCamera = document.getElementById("btnFecharCamera");
const legendaFoto = document.getElementById("legendaFoto");
const listaGaleria = document.getElementById("listaGaleria");
const contadorGaleria = document.getElementById("contadorGaleria");

let fluxoCamera = null;
let fotoSelecionada = null;


/* GALERIA */

function obterGaleria() {

    try {
        const dados = JSON.parse(localStorage.getItem("cafe_galeria")) || [];
        return Array.isArray(dados) ? dados : [];
    } catch {
        return [];
    }

}

function mostrarGaleria() {

    if (!listaGaleria) return;

    const galeria = obterGaleria();

    listaGaleria.innerHTML = "";

    if (contadorGaleria) {
        contadorGaleria.textContent = galeria.length;
    }

    if (galeria.length === 0) {

        listaGaleria.innerHTML = `
            <div class="mensagem-vazia">
                <p>Nenhuma foto salva.</p>
            </div>
        `;

        return;
    }

    galeria.forEach(foto => {

        const div = document.createElement("div");

        div.className = "foto-galeria";

        const img = document.createElement("img");
        img.src = foto.imagem;
        img.alt = foto.legenda || "Foto da galeria";

        const p = document.createElement("p");
        p.textContent = foto.legenda || "Sem legenda";

        const btn = document.createElement("button");
        btn.className = "btn-secundario";
        btn.type = "button";
        btn.textContent = "Excluir foto";

        btn.addEventListener("click", () => {
            excluirFoto(foto.id);
        });

        div.appendChild(img);
        div.appendChild(p);
        div.appendChild(btn);

        listaGaleria.appendChild(div);

    });

}

function excluirFoto(id) {

    const galeria = obterGaleria().filter(foto => foto.id !== id);

    localStorage.setItem("cafe_galeria", JSON.stringify(galeria));

    mostrarGaleria();

}


/* CÂMERA */

async function abrirCamera() {

    fecharCamera();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        mensagemCamera.textContent = "Câmera não disponível neste navegador.";
        return;
    }

    try {

        fluxoCamera = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "environment" },
            audio: false
        });

        videoCamera.srcObject = fluxoCamera;
        videoCamera.style.display = "block";

        previewFoto.style.display = "none";

        mensagemCamera.textContent = "Câmera aberta.";

    } catch (erro) {

        mensagemCamera.textContent = "Não foi possível abrir a câmera. Verifique a permissão.";

    }

}

function tirarFoto() {

    if (!fluxoCamera || !videoCamera.videoWidth) {
        mensagemCamera.textContent = "Abra a câmera primeiro.";
        return;
    }

    canvasCamera.width = videoCamera.videoWidth;
    canvasCamera.height = videoCamera.videoHeight;

    const contexto = canvasCamera.getContext("2d");

    contexto.drawImage(
        videoCamera,
        0,
        0,
        canvasCamera.width,
        canvasCamera.height
    );

    fotoSelecionada = canvasCamera.toDataURL("image/jpeg", 0.90);

    previewFoto.src = fotoSelecionada;
    previewFoto.style.display = "block";

    mensagemCamera.textContent = "Foto capturada.";

}

function escolherFoto(evento) {

    const arquivo = evento.target.files[0];

    if (!arquivo) return;

    if (!arquivo.type.startsWith("image/")) {
        mensagemCamera.textContent = "Selecione um arquivo de imagem.";
        return;
    }

    const leitor = new FileReader();

    leitor.onload = () => {

        fotoSelecionada = leitor.result;

        previewFoto.src = fotoSelecionada;
        previewFoto.style.display = "block";

        mensagemCamera.textContent = "Foto selecionada.";

        fecharCamera();

    };

    leitor.readAsDataURL(arquivo);

}

function salvarFoto() {

    if (!fotoSelecionada) {
        mensagemCamera.textContent = "Escolha ou tire uma foto antes de salvar.";
        return;
    }

    const galeria = obterGaleria();

    const novaFoto = {
        id: Date.now(),
        imagem: fotoSelecionada,
        legenda: legendaFoto.value.trim(),
        data: new Date().toLocaleDateString("pt-BR")
    };

    galeria.push(novaFoto);

    try {

        localStorage.setItem("cafe_galeria", JSON.stringify(galeria));

        mensagemCamera.textContent = "Foto salva na galeria!";

        fotoSelecionada = null;
        legendaFoto.value = "";
        inputFoto.value = "";

        previewFoto.style.display = "none";

        mostrarGaleria();

    } catch (erro) {

        mensagemCamera.textContent = "Não foi possível salvar. O armazenamento pode estar cheio.";

    }

}

function fecharCamera() {

    if (fluxoCamera) {

        fluxoCamera.getTracks().forEach(track => track.stop());

        fluxoCamera = null;

    }

    if (videoCamera) {

        videoCamera.srcObject = null;
        videoCamera.style.display = "none";

    }

}


/* EVENTOS */

if (btnAbrirCamera) {
    btnAbrirCamera.addEventListener("click", abrirCamera);
}

if (btnTirarFoto) {
    btnTirarFoto.addEventListener("click", tirarFoto);
}

if (inputFoto) {
    inputFoto.addEventListener("change", escolherFoto);
}

if (btnSalvarFoto) {
    btnSalvarFoto.addEventListener("click", salvarFoto);
}

if (btnFecharCamera) {
    btnFecharCamera.addEventListener("click", fecharCamera);
}

mostrarGaleria();
