-- Tabela de usuários
CREATE TABLE IF NOT EXISTS usuarios (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(180) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de tarefas
CREATE TABLE IF NOT EXISTS tarefas (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    descricao TEXT,
    concluida BOOLEAN DEFAULT FALSE,
    usuario_id BIGINT REFERENCES usuarios(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Adicionar campo de hash da senha
ALTER TABLE public.usuarios
ADD COLUMN IF NOT EXISTS senha_hash TEXT;

-- Garantir campo de descrição
ALTER TABLE public.tarefas
ADD COLUMN IF NOT EXISTS descricao TEXT;

-- Garantir campo de conclusão
ALTER TABLE public.tarefas
ADD COLUMN IF NOT EXISTS concluida BOOLEAN DEFAULT FALSE;

-- Garantir campo de vínculo
ALTER TABLE public.tarefas
ADD COLUMN IF NOT EXISTS usuario_id BIGINT REFERENCES public.usuarios(id)
ON DELETE CASCADE;

-- Índice para tarefas por usuário
CREATE INDEX IF NOT EXISTS idx_tarefas_usuario_id
ON public.tarefas(usuario_id);