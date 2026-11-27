
/* ==========================================================
   CAFÉ MOBILE
   app.js - navegação, cardápio, pedidos e tema
========================================================== */

let carrinho = [];

try {
    carrinho = JSON.parse(localStorage.getItem("cafe_carrinho")) || [];
    if (!Array.isArray(carrinho)) carrinho = [];
} catch {
    carrinho = [];
}

const listaProdutos = document.getElementById("listaProdutos");
const listaPedidos = document.getElementById("listaPedidos");
const subtotalPedido = document.getElementById("subtotalPedido");
const totalPedido = document.getElementById("totalPedido");
const btnFinalizar = document.getElementById("btnFinalizar");
const btnTema = document.getElementById("btnTema");


/* FORMATAÇÃO */

function formatarPreco(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}


/* NAVEGAÇÃO */

function trocarTela(nomeTela) {

    document.querySelectorAll(".tela").forEach(tela => {
        tela.classList.remove("ativa");
    });

    document.querySelectorAll(".nav-btn").forEach(botao => {
        botao.classList.remove("ativo");
    });

    const telaSelecionada = document.getElementById("tela-" + nomeTela);

    const botaoSelecionado = document.querySelector(
        `.nav-btn[data-tela="${nomeTela}"]`
    );

    if (telaSelecionada) telaSelecionada.classList.add("ativa");

    if (botaoSelecionado) botaoSelecionado.classList.add("ativo");

}

document.querySelectorAll(".nav-btn").forEach(botao => {
    botao.addEventListener("click", () => {
        trocarTela(botao.dataset.tela);
    });
});


/* CARDÁPIO */

function mostrarProdutos() {

    if (!listaProdutos) return;

    listaProdutos.innerHTML = "";

    produtos.forEach(produto => {

        const card = document.createElement("article");

        card.className = "produto";

        card.innerHTML = `
            <div class="produto-conteudo">
                <h3>${produto.nome}</h3>
                <p>${produto.descricao}</p>
                <div class="preco">${formatarPreco(produto.preco)}</div>
                <button class="btn-principal" type="button">
                    Adicionar ao pedido
                </button>
            </div>
        `;

        card.querySelector("button").addEventListener("click", () => {
            adicionarPedido(produto.id);
        });

        listaProdutos.appendChild(card);

    });

}


/* ADICIONAR PEDIDO */

function adicionarPedido(id) {

    const produto = produtos.find(item => item.id === id);

    if (!produto) return;

    const existente = carrinho.find(item => item.id === id);

    if (existente) {
        existente.quantidade++;
    } else {
        carrinho.push({
            id: produto.id,
            nome: produto.nome,
            preco: produto.preco,
            quantidade: 1
        });
    }

    salvarCarrinho();
    mostrarPedidos();

    alert(`${produto.nome} adicionado ao pedido!`);

}


/* REMOVER */

function removerPedido(id) {

    carrinho = carrinho.filter(item => item.id !== id);

    salvarCarrinho();
    mostrarPedidos();

}


/* QUANTIDADE */

function alterarQuantidade(id, alteracao) {

    const item = carrinho.find(item => item.id === id);

    if (!item) return;

    item.quantidade += alteracao;

    if (item.quantidade <= 0) {
        removerPedido(id);
        return;
    }

    salvarCarrinho();
    mostrarPedidos();

}


/* SALVAR */

function salvarCarrinho() {
    localStorage.setItem("cafe_carrinho", JSON.stringify(carrinho));
}


/* PEDIDOS */

function mostrarPedidos() {

    if (!listaPedidos) return;

    listaPedidos.innerHTML = "";

    if (carrinho.length === 0) {

        listaPedidos.innerHTML = `
            <div class="mensagem-vazia">
                <p>Seu pedido está vazio.</p>
                <p>Escolha algo delicioso no cardápio!</p>
            </div>
        `;

        subtotalPedido.textContent = formatarPreco(0);
        totalPedido.textContent = formatarPreco(0);

        return;
    }

    let subtotal = 0;

    carrinho.forEach(item => {

        const valorItem = item.preco * item.quantidade;

        subtotal += valorItem;

        const div = document.createElement("div");

        div.className = "item-pedido";

        div.innerHTML = `
            <div>
                <h3>${item.nome}</h3>
                <p>${formatarPreco(item.preco)} cada</p>
                <p>Total: ${formatarPreco(valorItem)}</p>
            </div>

            <div class="controles-pedido">
                <button type="button" class="menos" aria-label="Diminuir">−</button>
                <strong>${item.quantidade}</strong>
                <button type="button" class="mais" aria-label="Aumentar">+</button>
                <button type="button" class="remover" aria-label="Remover">✕</button>
            </div>
        `;

        div.querySelector(".menos").addEventListener("click", () => {
            alterarQuantidade(item.id, -1);
        });

        div.querySelector(".mais").addEventListener("click", () => {
            alterarQuantidade(item.id, 1);
        });

        div.querySelector(".remover").addEventListener("click", () => {
            removerPedido(item.id);
        });

        listaPedidos.appendChild(div);

    });

    subtotalPedido.textContent = formatarPreco(subtotal);
    totalPedido.textContent = formatarPreco(subtotal);

}


/* FINALIZAR */

if (btnFinalizar) {

    btnFinalizar.addEventListener("click", () => {

        if (carrinho.length === 0) {
            alert("Seu pedido está vazio!");
            return;
        }

        const valorTotal = carrinho.reduce(
            (total, item) => total + item.preco * item.quantidade,
            0
        );

        const resumo = carrinho.map(item => {
            return `${item.quantidade}x ${item.nome} - ${formatarPreco(item.preco * item.quantidade)}`;
        }).join("\n");

        alert(
            "Pedido realizado!\n\n" +
            resumo +
            "\n\nTotal: " + formatarPreco(valorTotal)
        );

        carrinho = [];

        salvarCarrinho();
        mostrarPedidos();
        trocarTela("cardapio");

    });

}


/* TEMA */

function aplicarTema(tema) {

    const escuro = tema === "escuro";

    document.body.classList.toggle("tema-escuro", escuro);

    if (btnTema) {
        btnTema.textContent = escuro ? "☀️" : "🌙";
    }

    localStorage.setItem("cafe_tema", tema);

}

function alternarTema() {

    const temaAtual = document.body.classList.contains("tema-escuro")
        ? "escuro"
        : "claro";

    aplicarTema(temaAtual === "escuro" ? "claro" : "escuro");

}

if (btnTema) {
    btnTema.addEventListener("click", alternarTema);
}


/* INICIALIZAÇÃO */

aplicarTema(localStorage.getItem("cafe_tema") || "claro");

mostrarProdutos();
mostrarPedidos();
