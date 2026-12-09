# Plano de Implementação: Ficha de Cadastro de Pacientes

Aplicação web full-stack para cadastro e listagem de pacientes construída com **Node.js (v24)**, **Express** e **SQLite** (`node:sqlite` nativo), com preenchimento automático de endereço via **ViaCEP**, validação algorítmica de **CPF** sem bibliotecas externas, prevenção de duplicidade e suíte de testes automatizados.

---

## Arquitetura e Estrutura de Arquivos

```text
├── package.json              # Dependências (express), scripts start e test
├── .gitignore                # Ignorar node_modules e banco SQLite local (*.db)
├── README.md                 # Documentação completa em português
├── src/
│   ├── server.js             # Inicialização do servidor HTTP Express
│   ├── app.js                # Configuração do app Express, middlewares e rotas
│   ├── db/
│   │   └── database.js       # Conexão SQLite (node:sqlite) e criação da tabela pacientes
│   ├── routes/
│   │   └── pacientes.js      # Rotas GET /api/pacientes e POST /api/pacientes
│   └── utils/
│       └── cpf.js            # Validador e formatador puro de CPF (compatível Node + Browser)
├── public/
│   ├── index.html            # Ficha de cadastro de pacientes + tabela de listagem
│   ├── styles.css            # Estilização limpa e responsiva com feedback visual
│   └── app.js                # Máscaras, evento blur no CEP (ViaCEP), envio e renderização da tabela
└── tests/
    ├── cpf.test.js           # Testes unitários do validador de CPF (mínimo 5 casos exigidos)
    └── pacientes.test.js     # Testes de integração da API (cadastro, CPF duplicado, listagem)
```

---

## Mudanças Propostas

### 1. Configuração do Projeto e Persistência SQLite
- **[NEW] [package.json](file:///c:/Estudos/avf5pjs-p02-23204708360026/package.json)**: Configurar projeto CommonJS com dependência `express` e scripts:
  - `"start": "node src/server.js"`
  - `"test": "node --test"` (usando o runner nativo `node:test`)
- **[NEW] [.gitignore](file:///c:/Estudos/avf5pjs-p02-23204708360026/.gitignore)**: Ignorar `node_modules/` e `data/*.db`.
- **[NEW] [database.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/src/db/database.js)**:
  - Utilizar `DatabaseSync` do módulo nativo `node:sqlite` (disponível nativamente no Node v24.19.0, sem necessidade de compilação nativa).
  - Criar a tabela `pacientes` caso não exista com as colunas:
    - `id` (`INTEGER PRIMARY KEY AUTOINCREMENT`)
    - `nome` (`TEXT NOT NULL`)
    - `cpf` (`TEXT NOT NULL UNIQUE` — armazenado normalizado com 11 dígitos)
    - `data_nascimento` (`TEXT NOT NULL`)
    - `telefone` (`TEXT NOT NULL`)
    - `cep` (`TEXT NOT NULL`)
    - `logradouro` (`TEXT NOT NULL`)
    - `numero` (`TEXT NOT NULL`)
    - `complemento` (`TEXT`)
    - `bairro` (`TEXT NOT NULL`)
    - `cidade` (`TEXT NOT NULL`)
    - `uf` (`TEXT NOT NULL`)
    - `criado_em` (`TEXT DEFAULT CURRENT_TIMESTAMP`)

### 2. Validação Pura de CPF (Sem Bibliotecas Externas)
- **[NEW] [cpf.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/src/utils/cpf.js)**:
  - Implementado em JavaScript puro (compatível com CommonJS no Node.js e também exposto via rota/estático ou UMD para o front-end, evitando duplicação de lógica).
  - Funções:
    - `limparCpf(cpf)`: remove caracteres não numéricos (`\D`).
    - `formatarCpf(cpf)`: formata 11 dígitos como `000.000.000-00`.
    - `validarCpf(cpf)`:
      1. Verifica se é string não vazia e contém exatamente 11 dígitos após limpeza.
      2. Recusa sequências com todos os dígitos repetidos (ex.: `00000000000`, `111.111.111-11`, etc.) usando `/^(\d)\1{10}$/`.
      3. Calcula o 1º dígito verificador (pesos de 10 a 2) e o 2º dígito verificador (pesos de 11 a 2), aplicando a regra do módulo 11.

### 3. Back-end Express e Regras de Negócio
- **[NEW] [pacientes.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/src/routes/pacientes.js)**:
  - `GET /api/pacientes`: retorna lista JSON de todos os pacientes cadastrados ordenados por `id DESC`.
  - `POST /api/pacientes`:
    - Valida presença dos campos obrigatórios (`nome`, `cpf`, `data_nascimento`, `telefone`, `cep`, `logradouro`, `numero`, `bairro`, `cidade`, `uf`) e formato básico (CEP com 8 dígitos, UF com 2 letras).
    - Valida o CPF com `validarCpf`; caso inválido, retorna HTTP `400` com mensagem clara.
    - Normaliza o CPF (11 dígitos) e verifica duplicidade no SQLite; caso já exista (ou ocorra erro de constraint `UNIQUE`), retorna HTTP `409 Conflict` com mensagem clara: `"Já existe um paciente cadastrado com este CPF."`.
    - Insere o paciente e retorna HTTP `201 Created` com os dados salvos.
- **[NEW] [app.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/src/app.js)** e **[NEW] [server.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/src/server.js)**:
  - Servir arquivos estáticos da pasta `public/` e expor `src/utils/cpf.js` em `/js/cpf.js`.
  - Permitir injeção da instância de banco de dados em `createApp(db)` para facilitar testes de integração isolados em `:memory:`.

### 4. Front-end: Ficha de Cadastro, ViaCEP e Tabela
- **[NEW] [index.html](file:///c:/Estudos/avf5pjs-p02-23204708360026/public/index.html)**, **[NEW] [styles.css](file:///c:/Estudos/avf5pjs-p02-23204708360026/public/styles.css)** e **[NEW] [app.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/public/app.js)**:
  - Formulário organizado com todos os campos solicitados:
    - `nome`, `cpf`, `data_nascimento`, `telefone`, `cep`, `logradouro`, `numero`, `complemento`, `bairro`, `cidade`, `uf`.
  - Máscaras de digitação amigáveis para CPF (`000.000.000-00`), telefone e CEP (`00000-000`).
  - **Integração ViaCEP (`blur` no campo CEP)**:
    - Ao perder o foco (`blur`), se o CEP possuir 8 dígitos, consulta `https://viacep.com.br/ws/${cep}/json/`.
    - Exibe indicador de carregamento e bloqueia brevemente ou sinaliza a consulta.
    - Se a resposta contiver `{"erro": true}` (ou `"erro": "true"`), exibe alerta claro de CEP não encontrado e limpa os campos de endereço preenchidos automaticamente (`logradouro`, `bairro`, `cidade`, `uf`), **mantendo intacto o campo `cep` informado pelo usuário** para que ele mesmo possa apagar e redigitar o CEP.
    - Se encontrado com sucesso, preenche `logradouro`, `bairro`, `cidade` (`localidade`) e `uf`, e move o foco (`element.focus()`) diretamente para o campo `numero`.
  - **Validação e envio**:
    - Valida o CPF antes do envio usando `validarCpf` (mesma lógica pura do back-end).
    - Exibe mensagens claras de sucesso ou erro (incluindo erro de CPF duplicado vindo do back-end).
  - **Tabela de Pacientes Cadastrados**:
    - Carrega via `GET /api/pacientes` ao abrir a página e atualiza imediatamente após cada cadastro bem-sucedido.
    - Exibe Nome, CPF formatado, Data de Nascimento (formato `DD/MM/AAAA`), Telefone e Endereço completo.

### 5. Testes Automatizados e Documentação
- **[NEW] [cpf.test.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/tests/cpf.test.js)**:
  - Usando `node:test` e `node:assert/strict` (sem bibliotecas externas), cobrindo explicitamente os 5 cenários mínimos e variações:
    1. CPF válido sem máscara
    2. CPF inválido (dígito verificador errado / quantidade incorreta de dígitos)
    3. CPF com dígitos repetidos (`111.111.111-11`, `00000000000`, etc.)
    4. CPF válido com máscara (`xxx.xxx.xxx-xx`)
    5. CPF vazio (`""`, espaços, `null`, `undefined`)
- **[NEW] [pacientes.test.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/tests/pacientes.test.js)**:
  - Testes de integração HTTP contra o Express + SQLite em memória (`:memory:`):
    - Cadastro de paciente válido (`201`).
    - Rejeição de CPF inválido (`400`).
    - Rejeição de CPF duplicado com e sem máscara (`409` e mensagem clara).
    - Listagem dos pacientes cadastrados (`200`).
- **[MODIFY] [README.md](file:///c:/Estudos/avf5pjs-p02-23204708360026/README.md)**:
  - Documentação completa em português com visão geral, tecnologias, instalação, como executar, como rodar os testes e descrição da API.

---

## Plano de Verificação

### Testes Automatizados
- Executar `npm test` (`node --test`) após a implementação para garantir que todos os testes unitários de CPF e testes de integração da API Express + SQLite passem sem falhas.

### Verificação Manual / Browser
- Iniciar o servidor localmente e verificar no navegador (ou via subagente `browser`):
  - Preenchimento automático via ViaCEP ao sair do campo CEP e verificação de que o foco vai para o campo `numero`.
  - Tratamento de CEP inexistente (`{"erro": true}`, ex.: `00000-000` ou `99999-999`).
  - Cadastro de paciente válido e exibição imediata na tabela.
  - Tentativa de recadastro com o mesmo CPF exibindo mensagem clara de CPF duplicado.
