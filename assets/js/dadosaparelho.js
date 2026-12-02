import { getApp, getApps, initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getDatabase, ref, get, push, update, remove } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyDaECV1hUPXM8IxkY5dY153eyNcJFmv76Q",
    authDomain: "votacaosite-db29b.firebaseapp.com",
    databaseURL: "https://votacaosite-db29b-default-rtdb.firebaseio.com",
    projectId: "votacaosite-db29b",
    storageBucket: "votacaosite-db29b.firebasestorage.app",
    messagingSenderId: "144073471347",
    appId: "1:144073471347:web:67baf0d6aea77dd76e8106"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

const FOTO_PADRAO_ELETRO = "https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?auto=format&fit=crop&w=600&q=80";

const containerAparelhos = document.getElementById("lista-meus-aparelhos");
const formularioAparelho = document.getElementById("form-aparelho");
const campoNomeAparelho = document.getElementById("input-nome-aparelho");
const campoVoltagem = document.getElementById("input-voltagem-aparelho");
const campoPreco = document.getElementById("input-preco-aparelho");
const campoFoto = document.getElementById("input-foto-aparelho");
const mensagem = document.getElementById("mensagem-aparelho");
const botaoSalvar = document.getElementById("btn-salvar-aparelho");
const botaoExcluir = document.getElementById("btn-excluir-aparelho");
const idAparelho = new URLSearchParams(window.location.search).get("id");

let usuarioAtual = null;
let aparelhoCarregado = false;

if (botaoSalvar) botaoSalvar.disabled = true;
if (botaoExcluir) botaoExcluir.disabled = true;

onAuthStateChanged(auth, async (usuario) => {
    if (!usuario) {
        window.location.href = "login.html";
        return;
    }

    usuarioAtual = usuario;

    if (formularioAparelho) {
        if (idAparelho) {
            await carregarAparelhoParaEdicao();
        } else {
            botaoSalvar.disabled = false;
        }
    }
});

if (formularioAparelho) {
    formularioAparelho.addEventListener("submit", salvarAparelho);
}

if (botaoExcluir && idAparelho) {
    botaoExcluir.addEventListener("click", async () => {
        const confirmou = window.confirm("Tem certeza de que deseja excluir este anúncio?");
        if (!confirmou) return;
        botaoExcluir.disabled = true;
        await excluirAparelho(idAparelho, botaoExcluir);
    });
}

if (containerAparelhos) {
    containerAparelhos.addEventListener("click", excluirAparelhoDoCard);
}

function mostrarMensagem(texto, tipo = "") {
    if (!mensagem) return;
    mensagem.textContent = texto;
    mensagem.className = `aviso-tela ${tipo}`.trim();
}

function usuarioPodeEditar(aparelho) {
    return aparelho && (
        aparelho.usuarioId === usuarioAtual.uid ||
        aparelho.usuarioEmail === usuarioAtual.email
    );
}

async function carregarAparelhoParaEdicao() {
    mostrarMensagem("Carregando os dados do eletrodoméstico...");

    try {
        const snapshot = await get(ref(db, `catalogo_eletro/${idAparelho}`));
        const item = snapshot.val();

        if (!usuarioPodeEditar(item)) {
            mostrarMensagem("Este anúncio não existe ou não pertence à sua conta.", "erro");
            return;
        }

        campoNomeAparelho.value = item.nomeAparelho || "";
        campoVoltagem.value = item.voltagem || "110V";
        campoPreco.value = item.preco || "";
        campoFoto.value = item.foto_url || "";
        aparelhoCarregado = true;
        botaoSalvar.disabled = false;
        if (botaoExcluir) botaoExcluir.disabled = false;
        mostrarMensagem("");
    } catch (erro) {
        mostrarMensagem("Não foi possível carregar o anúncio. Tente novamente.", "erro");
        console.error("Erro ao carregar o aparelho:", erro);
    }
}

async function salvarAparelho(evento) {
    evento.preventDefault();

    if (!usuarioAtual) {
        mostrarMensagem("Sua sessão não está ativa. Entre novamente.", "erro");
        return;
    }

    const nomeAparelho = campoNomeAparelho.value.trim();
    const voltagem = campoVoltagem.value;
    const preco = campoPreco.value.trim();
    const foto_url = campoFoto.value.trim() || FOTO_PADRAO_ELETRO;

    if (!nomeAparelho || !voltagem || !preco) {
        mostrarMensagem("Preencha aparelho, voltagem e preço.", "erro");
        return;
    }

    botaoSalvar.disabled = true;
    mostrarMensagem("Salvando anúncio...");

    try {
        if (idAparelho) {
            if (!aparelhoCarregado) {
                mostrarMensagem("Os dados ainda não foram carregados.", "erro");
                return;
            }

            await update(ref(db, `catalogo_eletro/${idAparelho}`), {
                nomeAparelho,
                voltagem,
                preco,
                foto_url
            });
        } else {
            await push(ref(db, "catalogo_eletro"), {
                usuarioId: usuarioAtual.uid,
                usuarioEmail: usuarioAtual.email || "",
                usuarioNome: usuarioAtual.displayName || "",
                usuarioCelular: "",
                nomeAparelho,
                voltagem,
                preco,
                foto_url
            });
        }

        window.location.href = "menu-aparelho.html";
    } catch (erro) {
        mostrarMensagem("Não foi possível salvar. Verifique sua conexão e as permissões do banco.", "erro");
        console.error("Erro ao salvar o aparelho:", erro);
    } finally {
        botaoSalvar.disabled = false;
    }
}

async function excluirAparelhoDoCard(evento) {
    const botao = evento.target.closest("[data-id-aparelho]");
    if (!botao || !usuarioAtual) return;

    const confirmou = window.confirm("Tem certeza de que deseja excluir este eletrodoméstico?");
    if (!confirmou) return;

    botao.disabled = true;
    await excluirAparelho(botao.dataset.idAparelho, botao);
}

async function excluirAparelho(id, botao = null) {
    try {
        const caminhoAparelho = ref(db, `catalogo_eletro/${id}`);
        const snapshot = await get(caminhoAparelho);
        const item = snapshot.val();

        if (!usuarioPodeEditar(item)) {
            window.alert("Este anúncio não existe ou não pertence à sua conta.");
            if (botao) botao.disabled = false;
            return;
        }

        /* [DESAFIO JS 6] Descomente APENAS a função correta do Firebase para apagar o registro no banco */
        /*await remove(caminhoAparelho);*/
        /*await deletarRegistro(caminhoAparelho);*/
        /*await apagarDoBanco(caminhoAparelho);*/

        if (formularioAparelho) {
            window.location.href = "menu-aparelho.html";
        }
    } catch (erro) {
        if (formularioAparelho) {
            mostrarMensagem("Não foi possível excluir o anúncio.", "erro");
            if (botaoExcluir) botaoExcluir.disabled = false;
        } else {
            window.alert("Não foi possível excluir o anúncio.");
            if (botao) botao.disabled = false;
        }
        console.error("Erro ao excluir o aparelho:", erro);
    }
}
