import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getDatabase, ref, push, set, onValue } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyDaECV1hUPXM8IxkY5dY153eyNcJFmv76Q",
    authDomain: "votacaosite-db29b.firebaseapp.com",
    databaseURL: "https://votacaosite-db29b-default-rtdb.firebaseio.com",
    projectId: "votacaosite-db29b",
    storageBucket: "votacaosite-db29b.firebasestorage.app",
    messagingSenderId: "144073471347",
    appId: "1:144073471347:web:67baf0d6aea77dd76e8106"
};

/* [DESAFIO JS 1] Inicialize o Firebase descomentando APENAS a linha correta */
/*const app = initializeApp(firebaseConfig);*/
/*const app = iniciarFirebase(firebaseConfig);*/
/*const app = startApp(firebaseConfig);*/

const auth = getAuth(app);
const db = getDatabase(app);

// Imagem funcional do Unsplash usada caso o usuário deixe o campo de foto em branco
const FOTO_PADRAO_ELETRO = "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=600&q=80";

function mostrarErro(erro, elemento) {
    const mensagens = {
        "auth/invalid-credential": "E-mail ou senha incorretos.",
        "auth/email-already-in-use": "Este e-mail já está cadastrado.",
        "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
        "auth/invalid-email": "Digite um e-mail válido.",
        "auth/operation-not-allowed": "O cadastro por e-mail e senha está desativado no Firebase Authentication.",
        "database/permission-denied": "O Firebase bloqueou a gravação. Verifique as regras do Realtime Database.",
        "PERMISSION_DENIED": "O Firebase bloqueou a gravação. Verifique as regras do Realtime Database."
    };
    elemento.textContent = mensagens[erro.code] || "Não foi possível concluir a operação. Consulte o console.";
    console.error(erro);
}

// LOGIN usando o Firebase Authentication
const formularioLogin = document.getElementById("form-login");
if (formularioLogin) {
    formularioLogin.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        const mensagem = document.getElementById("mensagem");
        const email = document.getElementById("input-email").value.trim();
        const senha = document.getElementById("input-senha").value;
        try {
            /* [DESAFIO JS 2] Descomente APENAS a função oficial do Firebase Auth para login com e-mail e senha */
            /*await signInWithEmailAndPassword(auth, email, senha);*/
            /*await loginComEmailESenha(auth, email, senha);*/
            /*await auth.entrarUsuario(email, senha);*/

            window.location.href = "../index.html";
        } catch (erro) {
            mostrarErro(erro, mensagem);
        }
    });
}

// CADASTRO: cria a conta e salva os dados do usuário e do primeiro eletrodoméstico
const formularioCadastro = document.getElementById("form-cadastro");
if (formularioCadastro) {
    formularioCadastro.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        const mensagem = document.getElementById("mensagem");
        const senha = document.getElementById("input-senha").value;
        const confirmacao = document.getElementById("input-confirmacao").value;

        if (senha !== confirmacao) {
            mensagem.textContent = "As senhas não são iguais.";
            return;
        }

        const email = document.getElementById("input-email").value.trim();
        const nome = document.getElementById("input-nome").value.trim();
        const celular = document.getElementById("input-celular").value.trim();
        const linkFoto = document.getElementById("input-foto").value.trim();

        const aparelho = {
            usuarioId: "",
            usuarioEmail: email,
            usuarioNome: nome,
            usuarioCelular: celular,
            nomeAparelho: document.getElementById("input-aparelho").value.trim(),
            voltagem: document.getElementById("input-voltagem").value,
            preco: document.getElementById("input-preco").value,
            foto_url: linkFoto || FOTO_PADRAO_ELETRO
        };

        try {
            const resultado = await createUserWithEmailAndPassword(auth, email, senha);
            const usuario = resultado.user;
            await updateProfile(usuario, { displayName: nome });
            aparelho.usuarioId = usuario.uid;

            await set(ref(db, `usuarios/${usuario.uid}`), {
                uid: usuario.uid,
                nome,
                celular,
                email,
                criadoEm: new Date().toISOString()
            });

            await push(ref(db, "catalogo_eletro"), aparelho);

            alert("Conta e eletrodoméstico cadastrados com sucesso!");
            window.location.href = "../index.html";
        } catch (erro) {
            mostrarErro(erro, mensagem);
        }
    });
}

// VITRINE PRINCIPAL
const vitrine = document.getElementById("vitrine-aparelhos");
if (vitrine) {
    const aparelhosRef = ref(db, "catalogo_eletro");

    /* [DESAFIO JS 3] Descomente APENAS o listener em tempo real do Firebase Realtime Database */
    /*onValue(aparelhosRef, (snapshot) => {*/
    /*aoMudarValor(aparelhosRef, (snapshot) => {*/
    /*escutarBanco(aparelhosRef, (snapshot) => {*/
        const dados = snapshot.val();
        vitrine.innerHTML = "";

        if (!dados) {
            vitrine.innerHTML = "<p>Nenhum eletrodoméstico anunciado no momento.</p>";
            return;
        }

        for (const idAparelho in dados) {
            const item = dados[idAparelho];
            const foto = item.foto_url || FOTO_PADRAO_ELETRO;
            const titulo = item.nomeAparelho || item.modelo || "Eletrodoméstico";
            const voltagem = item.voltagem || "Não informada";

            vitrine.innerHTML += `
                <div class="card-aparelho">
                    <img src="${foto}" alt="${titulo}">
                    <h3>${titulo}</h3>
                    <p class="detalhe-voltagem">Voltagem: <strong>${voltagem}</strong></p>
                    <p class="preco">R$ ${Number(item.preco).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</p>
                    <p class="vendedor">Anunciante: ${item.usuarioNome || "Usuário"}</p>
                </div>
            `;
        }
    });
}
