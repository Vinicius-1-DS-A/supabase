
# GUIA BASE — PROCESSO DE DESENVOLVIMENTO, CONFIGURAÇÃO E DEPLOY WEB

Este documento estabelece um processo-base para iniciar projetos web, preparar o ambiente, instalar dependências, configurar serviços, integrar frontend, backend e banco de dados, testar, versionar e publicar aplicações.

---

# 1. PREPARAÇÃO DO AMBIENTE

## 1.1. Ferramentas necessárias

Antes de iniciar, instalar as ferramentas necessárias:

- Node.js: https://nodejs.org/
- Git: https://git-scm.com/
- GitHub: https://github.com/
- Editor de código: https://code.visualstudio.com/
- Plataforma de banco de dados: conforme o projeto.
- Plataforma de hospedagem: conforme o projeto.

## 1.2. Verificar as instalações

Abrir o terminal ou PowerShell e executar:

```bash
node -v
npm -v
git --version
```

Verificar se cada ferramenta retorna uma versão.

Se algum comando não funcionar, verificar a instalação e o PATH do sistema.

---

# 2. CONFIGURAR O GIT

Configurar o nome e o email que serão utilizados nos commits.

```bash
git config --global user.name "Seu Nome"
git config --global user.email "seu-email@example.com"
```

Verificar:

```bash
git config --global --list
```

---

# 3. CRIAR E INICIALIZAR O PROJETO

Criar uma pasta para o projeto.

```bash
mkdir nome-do-projeto
cd nome-do-projeto
```

Inicializar o projeto Node.js:

```bash
npm init -y
```

O comando cria o arquivo `package.json`, responsável por registrar as informações do projeto, dependências e scripts.

---

# 4. INSTALAÇÃO DOS PACOTES

As dependências devem ser instaladas de acordo com as tecnologias e funcionalidades utilizadas.

## 4.1. Pacotes comuns para backend Node.js

Para projetos que utilizam Express, PostgreSQL e autenticação:

```bash
npm install express pg dotenv bcryptjs jsonwebtoken
```

Função dos pacotes:

- `express`: criação do servidor e das rotas.
- `pg`: conexão e consultas ao PostgreSQL.
- `dotenv`: carregamento de variáveis de ambiente.
- `bcryptjs`: geração e comparação de hashes de senhas.
- `jsonwebtoken`: criação e validação de tokens.

## 4.2. Pacotes para hospedagem serverless

Quando a aplicação Express precisar funcionar em uma plataforma serverless compatível:

```bash
npm install serverless-http
```

O `serverless-http` adapta aplicações HTTP para ambientes que executam funções serverless.

## 4.3. Ferramentas de desenvolvimento

Quando utilizar Netlify para desenvolvimento local:

```bash
npm install -D netlify-cli
```

Quando utilizar outras ferramentas de desenvolvimento, instalá-las de acordo com as necessidades do projeto.

## 4.4. Instalação de dependências adicionais

Instalar pacotes individualmente:

```bash
npm install nome-do-pacote
```

Instalar pacotes somente para desenvolvimento:

```bash
npm install -D nome-do-pacote
```

Evitar instalar dependências desnecessárias.

---

# 5. ORGANIZAÇÃO DOS ARQUIVOS

Separar o projeto por responsabilidades.

Organização recomendada:

- Interface.
- Estilização.
- Scripts do frontend.
- Backend.
- API.
- Banco de dados.
- Configurações.
- Funções serverless, quando aplicável.
- Documentação.

Cada parte deve possuir uma responsabilidade clara, evitando concentrar toda a lógica em um único arquivo.

---

# 6. CONFIGURAÇÃO DAS VARIÁVEIS DE AMBIENTE

## 6.1. Criar o arquivo `.env`

Criar um arquivo `.env` na raiz do projeto.

Exemplo:

```env
DATABASE_URL=
JWT_SECRET=
```

Preencher com os valores necessários para o ambiente.

## 6.2. Criar o `.gitignore`

Criar um arquivo `.gitignore`:

```gitignore
node_modules/
.env
.netlify/
dist/
build/
```

O `.gitignore` evita o envio de arquivos privados e arquivos que não devem ser versionados.

Ajustar a lista conforme o projeto.

## 6.3. Criar um `.env.example`

Criar um arquivo de exemplo sem credenciais reais:

```env
DATABASE_URL=
JWT_SECRET=
```

O arquivo deve indicar quais variáveis são necessárias para configurar o projeto.

Nunca colocar credenciais reais no `.env.example`.

---

# 7. CONFIGURAR O BANCO DE DADOS

## 7.1. Criar o banco

Utilizar a plataforma de banco de dados escolhida.

Configurar:

- Nome.
- Região.
- Credenciais.
- Tipo de conexão.
- Permissões.
- Disponibilidade.

## 7.2. Criar as tabelas

Definir a estrutura do banco antes de desenvolver as funcionalidades.

Planejar:

- Tabelas.
- Colunas.
- Tipos de dados.
- Chaves primárias.
- Chaves estrangeiras.
- Índices.
- Restrições.
- Relacionamentos.
- Regras de integridade.

## 7.3. Obter os dados de conexão

Obter a URL ou os parâmetros de conexão fornecidos pela plataforma.

Verificar:

- Host.
- Porta.
- Usuário.
- Senha.
- Banco.
- SSL.
- Compatibilidade com o ambiente.

## 7.4. Configurar a conexão no backend

Utilizar as credenciais armazenadas em variáveis de ambiente.

Evitar:

- Credenciais diretamente no código.
- Credenciais no frontend.
- Credenciais em commits.
- Conexões desnecessárias.
- Exposição de erros internos.

## 7.5. Testar o banco

Executar uma consulta simples para verificar a conexão.

Confirmar que o backend consegue acessar o banco antes de desenvolver as operações principais.

---

# 8. DESENVOLVER O BACKEND

O backend deve centralizar a lógica de negócio e as operações que precisam de processamento ou acesso protegido.

## 8.1. Configurar o servidor

Utilizar o framework escolhido para:

- Criar o servidor.
- Receber requisições.
- Interpretar JSON.
- Definir rotas.
- Aplicar middlewares.
- Tratar erros.

## 8.2. Definir a API

Organizar os endpoints conforme as funcionalidades.

Cada rota deve possuir:

- Método HTTP.
- URL.
- Finalidade.
- Validação.
- Autorização, quando necessária.
- Resposta.
- Tratamento de erros.

## 8.3. Implementar operações

Implementar as operações necessárias:

- Criar registros.
- Listar registros.
- Consultar registros.
- Atualizar registros.
- Excluir registros.

## 8.4. Validar dados

Validar os dados recebidos no backend.

Verificar:

- Campos obrigatórios.
- Tipos de dados.
- Formatos.
- Limites.
- Valores permitidos.
- Duplicidade.
- Permissões.

Não confiar somente na validação do frontend.

## 8.5. Tratar erros

Utilizar respostas HTTP apropriadas.

- `200`: operação concluída.
- `201`: registro criado.
- `400`: requisição inválida.
- `401`: autenticação necessária.
- `403`: acesso proibido.
- `404`: recurso não encontrado.
- `500`: erro interno.

Não disponibilizar detalhes sensíveis de erros internos ao usuário.

---

# 9. AUTENTICAÇÃO E SEGURANÇA

Quando o sistema possuir usuários, implementar autenticação e autorização.

## 9.1. Cadastro

O cadastro deve:

- Validar os dados.
- Verificar duplicidade.
- Armazenar hashes de senhas.
- Evitar armazenar senhas em texto puro.
- Retornar respostas controladas.

## 9.2. Login

O login deve:

- Validar os dados.
- Verificar o usuário.
- Comparar a senha com o hash.
- Criar uma sessão ou token.
- Retornar as informações necessárias.

## 9.3. Sessões

Utilizar mecanismos adequados ao ambiente.

Quando utilizar cookies:

- Preferir `HttpOnly`.
- Utilizar `Secure` em HTTPS.
- Configurar `SameSite`.
- Definir validade.
- Implementar logout.
- Validar sessões no backend.

## 9.4. Autorização

A autenticação identifica o usuário.

A autorização define quais recursos ele pode acessar.

Todas as operações protegidas devem verificar as permissões no backend.

## 9.5. Proteção

- Não expor credenciais.
- Não armazenar senhas em texto puro.
- Não confiar em IDs enviados pelo navegador.
- Validar dados.
- Proteger rotas.
- Utilizar HTTPS.
- Limitar permissões.
- Evitar exposição de informações internas.

---

# 10. DESENVOLVER O FRONTEND

O frontend é responsável pela interface e pela interação com o usuário.

## 10.1. Organizar

Separar:

- HTML.
- CSS.
- JavaScript.
- Componentes.
- Formulários.
- Navegação.
- Mensagens.
- Estados de carregamento.

## 10.2. Comunicação com a API

Utilizar requisições HTTP para comunicar com o backend.

Utilizar:

- `fetch`.
- JSON.
- Métodos HTTP.
- Tratamento de erros.
- Estados de carregamento.
- Mensagens.

## 10.3. Tratar respostas

A interface deve tratar:

- Sucesso.
- Erros.
- Dados inválidos.
- Falta de autenticação.
- Falta de autorização.
- Registros inexistentes.
- Falhas de conexão.

## 10.4. Responsividade

Adaptar a interface para:

- Computadores.
- Tablets.
- Celulares.

Testar diferentes tamanhos de tela.

---

# 11. INTEGRAÇÃO

A integração entre frontend, backend e banco deve ser realizada de forma gradual.

## 11.1. Testar cada camada

Antes de integrar completamente:

1. Testar a interface.
2. Testar a API.
3. Testar o banco.
4. Testar a conexão.
5. Testar as operações.
6. Testar autenticação.
7. Testar autorização.

## 11.2. Testar operações

Verificar:

- Criação.
- Listagem.
- Consulta.
- Atualização.
- Exclusão.

## 11.3. Testar persistência

Após uma operação:

1. Consultar o banco.
2. Verificar o registro.
3. Atualizar a página.
4. Consultar novamente.
5. Confirmar que os dados permanecem.

## 11.4. Testar isolamento

Quando houver múltiplos usuários:

- Verificar acesso aos dados.
- Verificar permissões.
- Verificar operações protegidas.
- Verificar consultas no backend.

Não utilizar somente controles visuais para proteger informações.

---

# 12. DESENVOLVIMENTO LOCAL

## 12.1. Executar o projeto

Utilizar o comando ou script definido no projeto.

Exemplo:

```bash
npm start
```

Quando utilizar uma ferramenta de desenvolvimento local específica da hospedagem, utilizar o comando correspondente.

## 12.2. Testar endpoints

Testar individualmente.

Verificar:

- URL.
- Método.
- Dados.
- Resposta.
- Código HTTP.
- Logs.
- Conexão.

## 12.3. Testar funcionalidades

Testar:

- Cadastro.
- Login.
- Logout.
- Sessão.
- Operações de dados.
- Validação.
- Permissões.
- Responsividade.
- Erros.

## 12.4. Corrigir

Corrigir os problemas encontrados antes de publicar.

---

# 13. CONFIGURAR O GIT

## 13.1. Inicializar

```bash
git init
```

## 13.2. Adicionar arquivos

```bash
git add .
```

## 13.3. Criar commit

```bash
git commit -m "feat: implementa funcionalidade"
```

## 13.4. Mensagens de commit

Exemplos:

- `feat: adiciona funcionalidade`
- `fix: corrige erro`
- `docs: atualiza documentação`
- `refactor: reorganiza código`
- `style: ajusta interface`

## 13.5. Verificar arquivos

Antes de enviar:

- Verificar `.env`.
- Verificar credenciais.
- Verificar arquivos desnecessários.
- Verificar dependências.
- Verificar estrutura.

---

# 14. CONECTAR AO GITHUB

## 14.1. Criar o repositório

Criar um repositório remoto no GitHub.

## 14.2. Conectar

Adicionar a URL do repositório remoto.

## 14.3. Enviar

```bash
git branch -M main
git push -u origin main
```

## 14.4. Verificar

Confirmar que os arquivos estão no repositório e que não existem credenciais expostas.

---

# 15. CONFIGURAR A HOSPEDAGEM

## 15.1. Criar o projeto

Criar um projeto na plataforma de hospedagem e conectar ao repositório.

## 15.2. Configurar

Definir:

- Repositório.
- Branch.
- Diretório de publicação.
- Diretório de funções.
- Comando de build.
- Configurações de execução.

## 15.3. Variáveis de ambiente

Adicionar as variáveis necessárias na plataforma.

Não depender de arquivos `.env` locais em produção.

## 15.4. Rotas

Quando a hospedagem utilizar funções serverless:

- Configurar funções.
- Configurar redirecionamentos.
- Verificar caminhos.
- Verificar métodos HTTP.
- Verificar respostas.
- Verificar integração com frontend.

## 15.5. Publicar

Executar o deploy.

Verificar os logs e confirmar que a publicação foi concluída.

---

# 16. DEPLOY E INTEGRAÇÃO CONTÍNUA

Quando o repositório estiver conectado à hospedagem, alterações enviadas à branch configurada poderão iniciar deploys automaticamente.

Fluxo:

1. Modificar o código.
2. Testar localmente.
3. Verificar arquivos.
4. Criar commit.
5. Enviar ao GitHub.
6. Aguardar o deploy.
7. Verificar logs.
8. Testar em produção.

Exemplo:

```bash
git add .
git commit -m "fix: corrige funcionalidade"
git push
```

---

# 17. DIAGNÓSTICO DE PROBLEMAS

## 17.1. Erros de instalação

Verificar:

- Node.js.
- npm.
- Dependências.
- `package.json`.
- Compatibilidade.
- Logs.

## 17.2. Erros de conexão

Verificar:

- URL.
- Host.
- Porta.
- Credenciais.
- SSL.
- Disponibilidade.
- Permissões.
- Rede.

## 17.3. Erros 404

Verificar:

- URL.
- Endpoint.
- Método.
- Prefixo.
- Redirecionamentos.
- Configuração.
- Caminho da função.

## 17.4. Erros 401 e 403

Verificar:

- Sessão.
- Token.
- Cookie.
- Autenticação.
- Permissões.
- Middleware.

## 17.5. Erros 500

Verificar:

- Logs do backend.
- Logs das funções.
- Variáveis de ambiente.
- Banco.
- Consultas.
- Dependências.
- Configuração.
- Caminhos.

## 17.6. Erros de deploy

Verificar:

- Logs.
- Dependências.
- Diretórios.
- Build.
- Variáveis de ambiente.
- Arquivos de configuração.
- Secrets scanning.
- Compatibilidade.

## 17.7. Secrets scanning

Quando a plataforma identificar possíveis segredos:

- Verificar o arquivo sinalizado.
- Identificar o valor detectado.
- Confirmar se é realmente uma credencial.
- Remover credenciais expostas.
- Rotacionar credenciais quando necessário.
- Utilizar exclusões específicas somente para valores comprovadamente não sensíveis.

Não desativar indiscriminadamente as verificações de segurança.

---

# 18. BOAS PRÁTICAS

- Manter código organizado.
- Separar responsabilidades.
- Validar dados no backend.
- Utilizar variáveis de ambiente.
- Proteger credenciais.
- Evitar duplicação.
- Documentar processos.
- Testar antes de publicar.
- Monitorar erros.
- Utilizar versionamento.
- Manter dependências atualizadas.
- Aplicar permissões adequadas.
- Não confiar no frontend para segurança.
- Evitar exposição de erros internos.
- Criar backups quando necessário.
- Revisar configurações de produção.

---

# 19. CHECKLIST DE PUBLICAÇÃO

- [ ] Ferramentas instaladas.
- [ ] Git configurado.
- [ ] Projeto inicializado.
- [ ] Dependências instaladas.
- [ ] Estrutura organizada.
- [ ] Variáveis de ambiente configuradas.
- [ ] Arquivos sensíveis protegidos.
- [ ] Banco configurado.
- [ ] Conexão testada.
- [ ] Backend funcionando.
- [ ] API testada.
- [ ] Frontend funcionando.
- [ ] Autenticação testada.
- [ ] Autorização testada.
- [ ] Operações testadas.
- [ ] Persistência verificada.
- [ ] Repositório criado.
- [ ] Código enviado.
- [ ] Hospedagem configurada.
- [ ] Variáveis de produção configuradas.
- [ ] Deploy concluído.
- [ ] Logs verificados.
- [ ] Aplicação publicada testada.

---

# 20. FLUXO GERAL

```text
PREPARAÇÃO
    |
    v
INSTALAÇÃO DAS FERRAMENTAS
    |
    v
CONFIGURAÇÃO DO GIT
    |
    v
CRIAÇÃO DO PROJETO
    |
    v
INSTALAÇÃO DAS DEPENDÊNCIAS
    |
    v
ORGANIZAÇÃO DOS ARQUIVOS
    |
    v
CONFIGURAÇÃO DO AMBIENTE
    |
    v
CONFIGURAÇÃO DO BANCO
    |
    v
DESENVOLVIMENTO DO BACKEND
    |
    v
DESENVOLVIMENTO DO FRONTEND
    |
    v
INTEGRAÇÃO
    |
    v
TESTES LOCAIS
    |
    v
VERSIONAMENTO
    |
    v
GITHUB
    |
    v
CONFIGURAÇÃO DA HOSPEDAGEM
    |
    v
DEPLOY
    |
    v
TESTES EM PRODUÇÃO
    |
    v
MANUTENÇÃO
```

---

# 21. MANUTENÇÃO

Após a publicação:

- Monitorar logs.
- Corrigir erros.
- Atualizar dependências.
- Revisar permissões.
- Verificar disponibilidade.
- Manter documentação.
- Fazer backups.
- Testar alterações.
- Versionar mudanças.
- Revisar segurança.

---

# CONCLUSÃO

O desenvolvimento de uma aplicação web deve seguir um processo estruturado, desde a preparação do ambiente até a publicação e manutenção.

A separação entre interface, backend, banco de dados, configuração, versionamento e hospedagem facilita o desenvolvimento, a manutenção, a correção de problemas e a evolução da aplicação.
