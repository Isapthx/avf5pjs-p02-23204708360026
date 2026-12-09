# Lista de Tarefas — Ficha de Cadastro de Pacientes

- [x] **Configuração inicial e dependências**
  - [x] Criar [package.json](file:///c:/Estudos/avf5pjs-p02-23204708360026/package.json) com `express` e scripts `start` / `test`
  - [x] Configurar [.gitignore](file:///c:/Estudos/avf5pjs-p02-23204708360026/.gitignore) para ignorar `node_modules/` e bancos SQLite locais (`data/*.db`)
  - [x] Instalar dependências com `npm install`

- [x] **Validação pura de CPF (sem bibliotecas externas)**
  - [x] Implementar `limparCpf`, `formatarCpf` e `validarCpf` em [cpf.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/src/utils/cpf.js)
  - [x] Validar os dois dígitos verificadores via módulo 11
  - [x] Recusar sequências com todos os dígitos repetidos (ex.: `111.111.111-11`) e valores vazios/inválidos
  - [x] Compartilhar o mesmo módulo entre Node.js e navegador (UMD)

- [x] **Persistência SQLite e API Express**
  - [x] Configurar banco SQLite nativo (`node:sqlite`) e tabela `pacientes` com `cpf TEXT NOT NULL UNIQUE` em [database.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/src/db/database.js)
  - [x] Implementar rotas `GET /api/pacientes` e `POST /api/pacientes` em [pacientes.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/src/routes/pacientes.js)
  - [x] Impedir cadastro de CPF duplicado retornando HTTP `409 Conflict` com mensagem clara
  - [x] Configurar aplicativo Express e servidor HTTP em [app.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/src/app.js) e [server.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/src/server.js)

- [x] **Front-end (Formulário, ViaCEP e Tabela)**
  - [x] Criar formulário completo (`nome`, `cpf`, `data_nascimento`, `telefone`, `cep`, `logradouro`, `numero`, `complemento`, `bairro`, `cidade`, `uf`) e tabela de listagem em [index.html](file:///c:/Estudos/avf5pjs-p02-23204708360026/public/index.html) e [styles.css](file:///c:/Estudos/avf5pjs-p02-23204708360026/public/styles.css)
  - [x] Implementar máscaras, consulta ao ViaCEP no evento `blur` do `cep` e foco automático no campo `numero` em [app.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/public/app.js)
  - [x] Tratar resposta `{"erro": true}` do ViaCEP limpando apenas `logradouro`, `bairro`, `cidade` e `uf` sem apagar o `cep` informado pelo usuário
  - [x] Atualizar a tabela automaticamente após cada cadastro bem-sucedido

- [x] **Testes automatizados e documentação**
  - [x] Escrever testes unitários de CPF (6 casos, cobrindo válido, com máscara, inválido, repetido e vazio) em [cpf.test.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/tests/cpf.test.js)
  - [x] Escrever testes de integração da API Express + SQLite em [pacientes.test.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/tests/pacientes.test.js)
  - [x] Redigir documentação completa em português em [README.md](file:///c:/Estudos/avf5pjs-p02-23204708360026/README.md)
  - [x] Executar `npm test` (10/10 testes aprovados) e validar o carregamento das rotas estáticas do Express
