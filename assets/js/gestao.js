import { getApp, getApps, initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getDatabase, ref, onValue, get, update } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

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

const FOTO_PADRAO_ELETRO = "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&w=600&q=80";

const estaNaPastaPages = window.location.pathname.includes("/pages/");
const caminhoIndex = estaNaPastaPages ? "../index.html" : "index.html";
const caminhoPagina = (arquivo) => `${estaNaPastaPages ? "" : "pages/"}${arquivo}`;

let usuarioAtual = null;

// CONTROLE DA GAVETA LATERAL
const btnAbrirMenu = document.getElementById("btn-abrir-menu");
const btnFecharMenu = document.getElementById("btn-fechar-menu");
const gaveta = document.getElementById("gaveta-menu");
const overlay = document.getElementById("overlay-gaveta");

function abrirGaveta() {
    if (gaveta && overlay) {
        /* [DESAFIO JS 4] Descomente APENAS o método correto para adicionar a classe "aberta" na gaveta */
        /*gaveta.classList.add("aberta");*/
        /*gaveta.classList.adicionar("aberta");*/
        /*gaveta.classes.push("aberta");*/
        overlay.classList.add("ativo");
    }
}

function fecharGaveta() {
    if (gaveta && overlay) {
        gaveta.classList.remove("aberta");
        overlay.classList.remove("ativo");
    }
}

if (btnAbrirMenu) btnAbrirMenu.addEventListener("click", abrirGaveta);
if (btnFecharMenu) btnFecharMenu.addEventListener("click", fecharGaveta);
if (overlay) overlay.addEventListener("click", fecharGaveta);

// NAVEGAÇÃO DA GAVETA
document.getElementById("menu-vitrine")?.addEventListener("click", () => {
    fecharGaveta();
    window.location.href = caminhoIndex;
});

document.getElementById("menu-painel-aparelho")?.addEventListener("click", () => {
    fecharGaveta();
    window.location.href = caminhoPagina("menu-aparelho.html");
});

document.getElementById("menu-editar-usuario")?.addEventListener("click", () => {
    fecharGaveta();
    window.location.href = caminhoPagina("editar-usuario.html");
});

// DESLOGAR (LOGOUT)
document.getElementById("menu-sair-usuario")?.addEventListener("click", async () => {
    fecharGaveta();
    try {
        /* [DESAFIO JS 5] Descomente APENAS a função correta do Firebase para encerrar a sessão */
        /*await signOut(auth);*/
        /*await deslogarUsuario(auth);*/
        /*await logOutFirebase(auth);*/
        window.location.href = caminhoPagina("login.html");
    } catch (erro) {
        console.error("Erro ao encerrar a sessão:", erro);
        alert("Erro ao sair da conta. Tente novamente.");
    }
});

const containerMeusAparelhos = document.getElementById("lista-meus-aparelhos");
const formularioEditarUsuario = document.getElementById("form-editar-usuario");
const campoNomeUsuario = document.getElementById("input-nome-usuario");
const campoCelularUsuario = document.getElementById("input-celular-usuario");
const campoEmailUsuario = document.getElementById("input-email-usuario");
const mensagemPerfil = document.getElementById("mensagem");
const botaoSalvarPerfil = document.getElementById("btn-salvar-perfil");

onAuthStateChanged(auth, (user) => {
    if (user) {
        usuarioAtual = user;
        if (formularioEditarUsuario) carregarPerfilUsuario(user);
        if (containerMeusAparelhos) {
            carregarMeusAparelhos(user.uid, user.email);
        }
    } else {
        const paginaAtual = window.location.pathname;
        if (paginaAtual.includes("menu-aparelho.html") || paginaAtual.includes("editar-usuario.html")) {
            window.location.href = caminhoPagina("login.html");
        }
    }
});

async function carregarPerfilUsuario(user) {
    mensagemPerfil.textContent = "Carregando seus dados...";
    mensagemPerfil.className = "";
    botaoSalvarPerfil.disabled = true;

    try {
        const snapshot = await get(ref(db, `usuarios/${user.uid}`));
        const perfil = snapshot.val() || {};
        campoNomeUsuario.value = perfil.nome || user.displayName || "";
        campoCelularUsuario.value = perfil.celular || "";
        campoEmailUsuario.value = perfil.email || user.email || "";
        mensagemPerfil.textContent = "";
    } catch (erro) {
        mensagemPerfil.textContent = "Não foi possível carregar seus dados. Tente atualizar a página.";
        mensagemPerfil.className = "erro";
        console.error("Erro ao carregar o perfil:", erro);
    } finally {
        botaoSalvarPerfil.disabled = false;
    }
}

if (formularioEditarUsuario) {
    formularioEditarUsuario.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        if (!usuarioAtual) {
            mensagemPerfil.textContent = "Sua sessão não está ativa. Entre novamente.";
            mensagemPerfil.className = "erro";
            return;
        }

        const nome = campoNomeUsuario.value.trim();
        const celular = campoCelularUsuario.value.trim();

        if (!nome) {
            mensagemPerfil.textContent = "Informe seu nome para continuar.";
            mensagemPerfil.className = "erro";
            return;
        }

        botaoSalvarPerfil.disabled = true;
        mensagemPerfil.textContent = "Salvando alterações...";
        mensagemPerfil.className = "";

        try {
            await update(ref(db, `usuarios/${usuarioAtual.uid}`), { nome, celular });
            mensagemPerfil.textContent = "Perfil atualizado com sucesso.";
            mensagemPerfil.className = "sucesso";
        } catch (erro) {
            mensagemPerfil.textContent = "Não foi possível salvar. Verifique sua conexão e permissões.";
            mensagemPerfil.className = "erro";
            console.error("Erro ao atualizar o perfil:", erro);
        } finally {
            botaoSalvarPerfil.disabled = false;
        }
    });
}

function carregarMeusAparelhos(uid, email) {
    const catalogoRef = ref(db, "catalogo_eletro");

    onValue(catalogoRef, (snapshot) => {
        if (!containerMeusAparelhos) return;

        const dados = snapshot.val();
        containerMeusAparelhos.innerHTML = "";

        if (!dados) {
            containerMeusAparelhos.innerHTML = "<p>Você ainda não possui eletrodomésticos anunciados.</p>";
            adicionarCardNovoAparelho();
            return;
        }

        let totalEncontrados = 0;

        for (const idAparelho in dados) {
            const item = dados[idAparelho];

            if (item.usuarioId === uid || item.usuarioEmail === email) {
                totalEncontrados++;

                const card = document.createElement("div");
                card.className = "card-aparelho";
                card.innerHTML = `
                    <img src="${item.foto_url || FOTO_PADRAO_ELETRO}" alt="${item.nomeAparelho}">
                    <h3>${item.nomeAparelho}</h3>
                    <p class="detalhe-voltagem">Voltagem: ${item.voltagem}</p>
                    <p class="preco">R$ ${Number(item.preco).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</p>
                    <div class="acoes-card-aparelho">
                        <a class="botao-icone-aparelho" href="editar-aparelho.html?id=${encodeURIComponent(idAparelho)}" aria-label="Editar anúncio" title="Editar">
                            <i class="fas fa-pen" aria-hidden="true"></i>
                        </a>
                        <button class="botao-icone-aparelho botao-excluir-aparelho" type="button" data-id-aparelho="${idAparelho}" aria-label="Excluir anúncio" title="Excluir">
                            <i class="fas fa-trash" aria-hidden="true"></i>
                        </button>
                    </div>
                `;
                containerMeusAparelhos.appendChild(card);
            }
        }

        if (totalEncontrados === 0) {
            containerMeusAparelhos.innerHTML = "<p>Nenhum eletrodoméstico encontrado para a sua conta.</p>";
        }

        adicionarCardNovoAparelho();
    });
}

function adicionarCardNovoAparelho() {
    const cardAdicionar = document.createElement("a");
    cardAdicionar.className = "card-adicionar-aparelho";
    cardAdicionar.href = "novo-aparelho.html";
    cardAdicionar.setAttribute("aria-label", "Anunciar novo eletrodoméstico");
    cardAdicionar.innerHTML = `
        <i class="fas fa-plus" aria-hidden="true"></i>
        <span>Anunciar Eletrodoméstico</span>
    `;
    containerMeusAparelhos.appendChild(cardAdicionar);
}
