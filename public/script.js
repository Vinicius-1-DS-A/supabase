const authSection = document.getElementById("auth-section");
const painel = document.getElementById("painel");

const formLogin = document.getElementById("form-login");
const formCadastro = document.getElementById("form-cadastro");
const formTarefa = document.getElementById("form-tarefa");

const tabLogin = document.getElementById("tab-login");
const tabCadastro = document.getElementById("tab-cadastro");

const authMensagem = document.getElementById("auth-mensagem");
const tarefaMensagem = document.getElementById("tarefa-mensagem");

const lista = document.getElementById("lista-tarefas");
const contador = document.getElementById("contador");
const statusElement = document.getElementById("status");

const nomeUsuario = document.getElementById("nome-usuario");

const btnLogin = document.getElementById("btn-login");
const btnCadastro = document.getElementById("btn-cadastro");
const btnTarefa = document.getElementById("btn-tarefa");
const btnLogout = document.getElementById("btn-logout");


// ========================================
// API
// ========================================

async function api(url, options = {}) {
    const resposta = await fetch(url, {
        ...options,
        credentials: "same-origin",
        headers: {
            ...(options.body ? {
                "Content-Type": "application/json"
            } : {}),
            ...(options.headers || {})
        }
    });

    const texto = await resposta.text();

    let dados = {};

    try {
        dados = texto ? JSON.parse(texto) : {};
    } catch {
        throw new Error("O servidor retornou uma resposta inválida.");
    }

    if (!resposta.ok) {
        throw new Error(dados.erro || "Erro na requisição.");
    }

    return dados;
}


// ========================================
// MENSAGENS
// ========================================

function mostrarMensagem(elemento, mensagem, tipo = "") {
    elemento.textContent = mensagem;
    elemento.className = "mensagem";

    if (tipo) {
        elemento.classList.add(tipo);
    }
}


// ========================================
// ALTERNAR LOGIN E CADASTRO
// ========================================

function mostrarLogin() {
    formLogin.classList.remove("hidden");
    formCadastro.classList.add("hidden");

    tabLogin.classList.add("active");
    tabCadastro.classList.remove("active");

    mostrarMensagem(authMensagem, "");
}

function mostrarCadastro() {
    formLogin.classList.add("hidden");
    formCadastro.classList.remove("hidden");

    tabLogin.classList.remove("active");
    tabCadastro.classList.add("active");

    mostrarMensagem(authMensagem, "");
}

tabLogin.addEventListener("click", mostrarLogin);
tabCadastro.addEventListener("click", mostrarCadastro);


// ========================================
// CADASTRO
// ========================================

formCadastro.addEventListener("submit", async (e) => {
    e.preventDefault();

    btnCadastro.disabled = true;
    btnCadastro.textContent = "Cadastrando...";

    try {
        const nome = document.getElementById("cadastro-nome").value.trim();
        const email = document.getElementById("cadastro-email").value.trim();
        const senha = document.getElementById("cadastro-senha").value;

        const dados = await api("/api/auth/cadastro", {
            method: "POST",
            body: JSON.stringify({
                nome,
                email,
                senha
            })
        });

        formCadastro.reset();

        mostrarMensagem(
            authMensagem,
            dados.mensagem + " Agora faça login.",
            "sucesso"
        );

        mostrarLogin();

        mostrarMensagem(
            authMensagem,
            "Cadastro realizado! Entre com sua conta.",
            "sucesso"
        );

        document.getElementById("login-email").value = email;

    } catch (error) {
        mostrarMensagem(authMensagem, error.message, "erro");
    } finally {
        btnCadastro.disabled = false;
        btnCadastro.textContent = "Criar conta";
    }
});


// ========================================
// LOGIN
// ========================================

formLogin.addEventListener("submit", async (e) => {
    e.preventDefault();

    btnLogin.disabled = true;
    btnLogin.textContent = "Entrando...";

    try {
        const email = document.getElementById("login-email").value.trim();
        const senha = document.getElementById("login-senha").value;

        const dados = await api("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({
                email,
                senha
            })
        });

        formLogin.reset();

        mostrarMensagem(authMensagem, dados.mensagem, "sucesso");

        await verificarSessao();

    } catch (error) {
        mostrarMensagem(authMensagem, error.message, "erro");
    } finally {
        btnLogin.disabled = false;
        btnLogin.textContent = "Entrar";
    }
});


// ========================================
// VERIFICAR SESSÃO
// ========================================

async function verificarSessao() {
    try {
        const dados = await api("/api/auth/me");

        authSection.classList.add("hidden");
        painel.classList.remove("hidden");

        nomeUsuario.textContent = `Olá, ${dados.usuario.nome}!`;

        await carregarTarefas();

    } catch {
        authSection.classList.remove("hidden");
        painel.classList.add("hidden");
    }
}


// ========================================
// LOGOUT
// ========================================

btnLogout.addEventListener("click", async () => {
    btnLogout.disabled = true;

    try {
        await api("/api/auth/logout", {
            method: "POST"
        });

        painel.classList.add("hidden");
        authSection.classList.remove("hidden");

        lista.innerHTML = "";
        contador.textContent = "0 tarefas";

        mostrarLogin();

    } catch (error) {
        alert(error.message);
    } finally {
        btnLogout.disabled = false;
    }
});


// ========================================
// LISTAR TAREFAS
// ========================================

async function carregarTarefas() {
    try {
        const tarefas = await api("/api/tarefas");

        lista.innerHTML = "";

        contador.textContent =
            `${tarefas.length} ${tarefas.length === 1 ? "tarefa" : "tarefas"}`;

        if (!tarefas.length) {
            lista.innerHTML = `<div class="empty">Nenhuma tarefa cadastrada.</div>`;
            return;
        }

        tarefas.forEach(tarefa => {
            const div = document.createElement("div");

            div.className = `tarefa ${tarefa.concluida ? "concluida" : ""}`;

            const info = document.createElement("div");
            info.className = "tarefa-info";

            const h3 = document.createElement("h3");
            h3.textContent = tarefa.titulo;

            const p = document.createElement("p");
            p.textContent = tarefa.descricao || "Sem descrição";

            info.append(h3, p);

            const acoes = document.createElement("div");
            acoes.className = "acoes";

            const btnConcluir = document.createElement("button");
            btnConcluir.className = "btn-concluir";
            btnConcluir.textContent = tarefa.concluida
                ? "Desmarcar"
                : "Concluir";

            btnConcluir.addEventListener("click", () => {
                alterarTarefa(tarefa);
            });

            const btnExcluir = document.createElement("button");
            btnExcluir.className = "btn-excluir";
            btnExcluir.textContent = "Excluir";

            btnExcluir.addEventListener("click", () => {
                excluirTarefa(tarefa.id);
            });

            acoes.append(btnConcluir, btnExcluir);
            div.append(info, acoes);

            lista.appendChild(div);
        });

    } catch (error) {
        lista.innerHTML = "";

        const mensagem = document.createElement("div");
        mensagem.className = "empty";
        mensagem.textContent = error.message;

        lista.appendChild(mensagem);
    }
}


// ========================================
// CADASTRAR TAREFA
// ========================================

formTarefa.addEventListener("submit", async (e) => {
    e.preventDefault();

    btnTarefa.disabled = true;
    btnTarefa.textContent = "Salvando...";

    try {
        const titulo = document.getElementById("titulo").value.trim();
        const descricao = document.getElementById("descricao").value.trim();

        await api("/api/tarefas", {
            method: "POST",
            body: JSON.stringify({
                titulo,
                descricao
            })
        });

        formTarefa.reset();

        mostrarMensagem(
            tarefaMensagem,
            "Tarefa cadastrada com sucesso!",
            "sucesso"
        );

        await carregarTarefas();

    } catch (error) {
        mostrarMensagem(tarefaMensagem, error.message, "erro");
    } finally {
        btnTarefa.disabled = false;
        btnTarefa.textContent = "Adicionar tarefa";
    }
});


// ========================================
// EDITAR / CONCLUIR
// ========================================

async function alterarTarefa(tarefa) {
    try {
        await api(`/api/tarefas/${tarefa.id}`, {
            method: "PUT",
            body: JSON.stringify({
                titulo: tarefa.titulo,
                descricao: tarefa.descricao,
                concluida: !tarefa.concluida
            })
        });

        await carregarTarefas();

    } catch (error) {
        alert(error.message);
    }
}


// ========================================
// EXCLUIR
// ========================================

async function excluirTarefa(id) {
    if (!confirm("Deseja excluir esta tarefa?")) return;

    try {
        await api(`/api/tarefas/${id}`, {
            method: "DELETE"
        });

        await carregarTarefas();

    } catch (error) {
        alert(error.message);
    }
}


// ========================================
// TESTAR BANCO
// ========================================

async function verificarBanco() {
    try {
        const dados = await api("/api/status");

        statusElement.textContent = dados.conectado
            ? "Banco de dados conectado"
            : "Banco de dados desconectado";

    } catch {
        statusElement.textContent = "Não foi possível conectar ao banco";
    }
}


// ========================================
// INICIALIZAÇÃO
// ========================================

verificarBanco();
verificarSessao();