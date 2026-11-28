const form = document.getElementById("form-tarefa");
const tituloInput = document.getElementById("titulo");
const descricaoInput = document.getElementById("descricao");
const lista = document.getElementById("lista-tarefas");
const contador = document.getElementById("contador");
const status = document.getElementById("status");

// LISTAR
async function carregarTarefas() {
    try {
        const resposta = await fetch("/api/tarefas");

        if (!resposta.ok) throw new Error("Falha ao carregar tarefas");

        const tarefas = await resposta.json();

        lista.innerHTML = "";

        contador.textContent =
            `${tarefas.length} ${tarefas.length === 1 ? "tarefa" : "tarefas"}`;

        if (tarefas.length === 0) {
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

            btnConcluir.onclick = () => alterarTarefa(tarefa);

            const btnExcluir = document.createElement("button");
            btnExcluir.className = "btn-excluir";
            btnExcluir.textContent = "Excluir";

            btnExcluir.onclick = () => excluirTarefa(tarefa.id);

            acoes.append(btnConcluir, btnExcluir);
            div.append(info, acoes);
            lista.appendChild(div);
        });

    } catch (error) {
        console.error(error);
        lista.innerHTML = `<div class="empty">Erro ao carregar tarefas.</div>`;
    }
}

// CADASTRAR
form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const titulo = tituloInput.value.trim();
    const descricao = descricaoInput.value.trim();

    if (!titulo) return;

    try {
        const resposta = await fetch("/api/tarefas", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ titulo, descricao })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || "Erro ao cadastrar");
        }

        form.reset();
        carregarTarefas();

    } catch (error) {
        alert(error.message);
    }
});

// EDITAR / CONCLUIR
async function alterarTarefa(tarefa) {
    try {
        const resposta = await fetch(`/api/tarefas/${tarefa.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                titulo: tarefa.titulo,
                descricao: tarefa.descricao,
                concluida: !tarefa.concluida
            })
        });

        if (!resposta.ok) throw new Error("Erro ao atualizar");

        carregarTarefas();

    } catch (error) {
        alert(error.message);
    }
}

// EXCLUIR
async function excluirTarefa(id) {
    if (!confirm("Deseja excluir esta tarefa?")) return;

    try {
        const resposta = await fetch(`/api/tarefas/${id}`, {
            method: "DELETE"
        });

        if (!resposta.ok) throw new Error("Erro ao excluir");

        carregarTarefas();

    } catch (error) {
        alert(error.message);
    }
}

// TESTAR CONEXÃO
async function verificarBanco() {
    try {
        const resposta = await fetch("/api/status");
        const dados = await resposta.json();

        status.textContent = dados.conectado
            ? "Banco de dados conectado"
            : "Banco de dados desconectado";

    } catch (error) {
        status.textContent = "Não foi possível conectar ao servidor";
    }
}

carregarTarefas();
verificarBanco();