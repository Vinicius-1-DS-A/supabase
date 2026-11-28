const express = require("express");
const path = require("path");
require("dotenv").config({ path: __dirname + "/.env" });

const db = require("./db");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

// TESTAR CONEXÃO
app.get("/api/status", async (req, res) => {
    try {
        await db.query("SELECT NOW()");
        res.json({ conectado: true });
    } catch (error) {
        res.status(500).json({
            conectado: false,
            erro: error.message
        });
    }
});

// LISTAR TAREFAS
app.get("/api/tarefas", async (req, res) => {
    try {
        const resultado = await db.query(
            "SELECT * FROM tarefas ORDER BY id DESC"
        );

        res.json(resultado.rows);
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// CADASTRAR TAREFA
app.post("/api/tarefas", async (req, res) => {
    try {
        const { titulo, descricao } = req.body;

        if (!titulo || !titulo.trim()) {
            return res.status(400).json({
                erro: "O título é obrigatório."
            });
        }

        const resultado = await db.query(
            `INSERT INTO tarefas (titulo, descricao)
             VALUES ($1, $2)
             RETURNING *`,
            [titulo.trim(), descricao || null]
        );

        res.status(201).json(resultado.rows[0]);
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// EDITAR TAREFA
app.put("/api/tarefas/:id", async (req, res) => {
    try {
        const { titulo, descricao, concluida } = req.body;

        const resultado = await db.query(
            `UPDATE tarefas
             SET titulo = $1,
                 descricao = $2,
                 concluida = $3
             WHERE id = $4
             RETURNING *`,
            [titulo, descricao || null, !!concluida, req.params.id]
        );

        if (!resultado.rowCount) {
            return res.status(404).json({
                erro: "Tarefa não encontrada."
            });
        }

        res.json(resultado.rows[0]);
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// EXCLUIR TAREFA
app.delete("/api/tarefas/:id", async (req, res) => {
    try {
        const resultado = await db.query(
            "DELETE FROM tarefas WHERE id = $1 RETURNING id",
            [req.params.id]
        );

        if (!resultado.rowCount) {
            return res.status(404).json({
                erro: "Tarefa não encontrada."
            });
        }

        res.json({ mensagem: "Tarefa excluída." });
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// INICIAR SERVIDOR
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});