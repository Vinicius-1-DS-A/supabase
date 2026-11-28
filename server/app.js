const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("./db");

const app = express();

app.use(express.json({ limit: "10kb" }));

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    throw new Error("JWT_SECRET não foi configurado no .env");
}

const COOKIE_NAME = "taskflow_token";

function criarCookie(token) {
    const secure = process.env.NODE_ENV === "production";

    return `${COOKIE_NAME}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=86400${secure ? "; Secure" : ""}`;
}

function limparCookie() {
    const secure = process.env.NODE_ENV === "production";

    return `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secure ? "; Secure" : ""}`;
}

function lerCookie(req, nome) {
    const cookies = req.headers.cookie || "";

    const item = cookies
        .split(";")
        .map(c => c.trim())
        .find(c => c.startsWith(nome + "="));

    return item ? item.substring(nome.length + 1) : null;
}

// AUTENTICAÇÃO
function autenticar(req, res, next) {
    try {
        const token = lerCookie(req, COOKIE_NAME);

        if (!token) {
            return res.status(401).json({
                erro: "Faça login para continuar."
            });
        }

        const dados = jwt.verify(token, JWT_SECRET);

        req.usuario = {
            id: dados.id,
            nome: dados.nome
        };

        next();
    } catch {
        res.setHeader("Set-Cookie", limparCookie());

        return res.status(401).json({
            erro: "Sessão inválida ou expirada."
        });
    }
}

// STATUS
app.get("/api/status", async (req, res) => {
    try {
        await db.query("SELECT NOW()");

        res.json({
            conectado: true,
            mensagem: "Banco conectado"
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            conectado: false,
            erro: "Não foi possível conectar ao banco."
        });
    }
});

// CADASTRO
app.post("/api/auth/cadastro", async (req, res) => {
    try {
        const { nome, email, senha } = req.body;

        if (!nome || !email || !senha) {
            return res.status(400).json({
                erro: "Preencha nome, e-mail e senha."
            });
        }

        const nomeLimpo = nome.trim();
        const emailLimpo = email.trim().toLowerCase();

        if (nomeLimpo.length < 2 || nomeLimpo.length > 120) {
            return res.status(400).json({
                erro: "O nome deve ter entre 2 e 120 caracteres."
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
            return res.status(400).json({
                erro: "E-mail inválido."
            });
        }

        if (senha.length < 8 || senha.length > 72) {
            return res.status(400).json({
                erro: "A senha deve ter entre 8 e 72 caracteres."
            });
        }

        const existente = await db.query(
            "SELECT id FROM public.usuarios WHERE email = $1",
            [emailLimpo]
        );

        if (existente.rowCount > 0) {
            return res.status(409).json({
                erro: "Este e-mail já está cadastrado."
            });
        }

        const senhaHash = await bcrypt.hash(senha, 12);

        const resultado = await db.query(
            `INSERT INTO public.usuarios (nome, email, senha_hash)
             VALUES ($1, $2, $3)
             RETURNING id, nome, email`,
            [nomeLimpo, emailLimpo, senhaHash]
        );

        res.status(201).json({
            mensagem: "Cadastro realizado com sucesso!",
            usuario: resultado.rows[0]
        });
    } catch (error) {
        console.error("Erro no cadastro:", error);

        res.status(500).json({
            erro: "Erro ao realizar cadastro."
        });
    }
});

// LOGIN
app.post("/api/auth/login", async (req, res) => {
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).json({
                erro: "Informe e-mail e senha."
            });
        }

        const emailLimpo = email.trim().toLowerCase();

        const resultado = await db.query(
            `SELECT id, nome, email, senha_hash
             FROM public.usuarios
             WHERE email = $1`,
            [emailLimpo]
        );

        if (resultado.rowCount === 0) {
            return res.status(401).json({
                erro: "E-mail ou senha incorretos."
            });
        }

        const usuario = resultado.rows[0];

        const senhaCorreta = await bcrypt.compare(
            senha,
            usuario.senha_hash || ""
        );

        if (!senhaCorreta) {
            return res.status(401).json({
                erro: "E-mail ou senha incorretos."
            });
        }

        const token = jwt.sign(
            {
                id: usuario.id,
                nome: usuario.nome
            },
            JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.setHeader("Set-Cookie", criarCookie(token));

        res.json({
            mensagem: "Login realizado!",
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email
            }
        });
    } catch (error) {
        console.error("Erro no login:", error);

        res.status(500).json({
            erro: "Erro ao realizar login."
        });
    }
});

// VERIFICAR SESSÃO
app.get("/api/auth/me", autenticar, async (req, res) => {
    try {
        const resultado = await db.query(
            `SELECT id, nome, email
             FROM public.usuarios
             WHERE id = $1`,
            [req.usuario.id]
        );

        if (!resultado.rowCount) {
            return res.status(401).json({
                erro: "Usuário não encontrado."
            });
        }

        res.json({
            usuario: resultado.rows[0]
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            erro: "Erro ao verificar sessão."
        });
    }
});

// LOGOUT
app.post("/api/auth/logout", (req, res) => {
    res.setHeader("Set-Cookie", limparCookie());

    res.json({
        mensagem: "Logout realizado."
    });
});

// LISTAR TAREFAS DO USUÁRIO
app.get("/api/tarefas", autenticar, async (req, res) => {
    try {
        const resultado = await db.query(
            `SELECT id, titulo, descricao, concluida, created_at
             FROM public.tarefas
             WHERE usuario_id = $1
             ORDER BY id DESC`,
            [req.usuario.id]
        );

        res.json(resultado.rows);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            erro: "Erro ao listar tarefas."
        });
    }
});

// CADASTRAR TAREFA
app.post("/api/tarefas", autenticar, async (req, res) => {
    try {
        const { titulo, descricao } = req.body;

        if (typeof titulo !== "string" || !titulo.trim()) {
            return res.status(400).json({
                erro: "O título é obrigatório."
            });
        }

        if (titulo.trim().length > 200) {
            return res.status(400).json({
                erro: "O título é muito longo."
            });
        }

        const resultado = await db.query(
            `INSERT INTO public.tarefas
                (titulo, descricao, usuario_id)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [
                titulo.trim(),
                typeof descricao === "string" ? descricao.trim() : null,
                req.usuario.id
            ]
        );

        res.status(201).json(resultado.rows[0]);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            erro: "Erro ao cadastrar tarefa."
        });
    }
});

// EDITAR TAREFA
app.put("/api/tarefas/:id", autenticar, async (req, res) => {
    try {
        const { titulo, descricao, concluida } = req.body;
        const id = req.params.id;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                erro: "ID inválido."
            });
        }

        if (typeof titulo !== "string" || !titulo.trim()) {
            return res.status(400).json({
                erro: "O título é obrigatório."
            });
        }

        const resultado = await db.query(
            `UPDATE public.tarefas
             SET titulo = $1,
                 descricao = $2,
                 concluida = $3
             WHERE id = $4 AND usuario_id = $5
             RETURNING *`,
            [
                titulo.trim(),
                typeof descricao === "string" ? descricao.trim() : null,
                Boolean(concluida),
                id,
                req.usuario.id
            ]
        );

        if (!resultado.rowCount) {
            return res.status(404).json({
                erro: "Tarefa não encontrada."
            });
        }

        res.json(resultado.rows[0]);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            erro: "Erro ao atualizar tarefa."
        });
    }
});

// EXCLUIR TAREFA
app.delete("/api/tarefas/:id", autenticar, async (req, res) => {
    try {
        const id = req.params.id;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                erro: "ID inválido."
            });
        }

        const resultado = await db.query(
            `DELETE FROM public.tarefas
             WHERE id = $1 AND usuario_id = $2
             RETURNING id`,
            [id, req.usuario.id]
        );

        if (!resultado.rowCount) {
            return res.status(404).json({
                erro: "Tarefa não encontrada."
            });
        }

        res.json({
            mensagem: "Tarefa excluída."
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            erro: "Erro ao excluir tarefa."
        });
    }
});

// TRATAR ERROS DE JSON
app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400) {
        return res.status(400).json({
            erro: "JSON inválido."
        });
    }

    next(error);
});

module.exports = app;