# Ficha de Cadastro de Pacientes

Aplicação web full-stack para cadastro e listagem de pacientes desenvolvida com **Node.js**, **Express** e **SQLite** (`node:sqlite`), com preenchimento automático de endereço via **ViaCEP**, validação algorítmica de **CPF** sem bibliotecas externas e prevenção de duplicidade.

## Funcionalidades

- **Formulário completo de paciente**:
  - Nome completo, CPF, Data de nascimento, Telefone, CEP, Logradouro, Número, Complemento, Bairro, Cidade e UF.
  - Máscaras automáticas para CPF (`000.000.000-00`), CEP (`00000-000`) e telefone.
- **Busca automática de endereço via ViaCEP**:
  - Ao sair do campo **CEP** (`blur`), consulta `https://viacep.com.br/ws/{cep}/json/`.
  - Preenche automaticamente logradouro, bairro, cidade e UF e move o foco para o campo **Número**.
  - Trata respostas com `{"erro": true}`, exibindo alerta claro e limpando os campos de endereço preenchidos automaticamente sem apagar o CEP digitado pelo usuário.
- **Validação de CPF sem bibliotecas externas**:
  - Implementação própria em JavaScript puro (`src/utils/cpf.js`) compartilhada entre front-end e back-end.
  - Valida ambos os dígitos verificadores (módulo 11) e recusa sequências com dígitos repetidos (ex.: `111.111.111-11`).
- **Prevenção de CPF duplicado**:
  - O banco SQLite armazena o CPF normalizado com restrição `UNIQUE` e o back-end retorna HTTP `409 Conflict` com a mensagem clara `"Já existe um paciente cadastrado com este CPF."`.
- **Persistência e listagem**:
  - Os pacientes são salvos em banco SQLite (`data/pacientes.db`) e exibidos em uma tabela atualizada automaticamente após cada cadastro.

## Pré-requisitos

- **Node.js 22.5+** (testado em Node.js v24, que inclui o módulo nativo `node:sqlite` e o executor `node --test`).
- **npm**.

## Instalação

```bash
npm install
```

## Como executar

Inicie o servidor Express:

```bash
npm start
```

Depois acesse no navegador:

```text
http://localhost:3000
```

O banco SQLite será criado automaticamente em `data/pacientes.db` na primeira execução.

## Testes automatizados

Execute a suíte de testes unitários (validação de CPF) e de integração (API Express + SQLite):

```bash
npm test
```

Os testes de CPF cobrem, entre outros cenários:
1. CPF válido sem máscara
2. CPF válido com máscara (`000.000.000-00`)
3. CPF inválido (dígitos verificadores ou tamanho incorreto)
4. CPF com dígitos repetidos (ex.: `111.111.111-11`)
5. CPF vazio, nulo ou indefinido

## Endpoints da API

- `GET /api/pacientes` — Lista todos os pacientes cadastrados (ordenados do mais recente para o mais antigo).
- `POST /api/pacientes` — Valida os campos, verifica o CPF e cadastra um novo paciente no SQLite.

## Estrutura do projeto

```text
├── public/
│   ├── index.html          # Formulário de cadastro e tabela de pacientes
│   ├── styles.css          # Estilos da aplicação
│   └── app.js              # Máscaras, integração ViaCEP, envio e listagem
├── src/
│   ├── db/
│   │   └── database.js     # Inicialização do SQLite (node:sqlite)
│   ├── routes/
│   │   └── pacientes.js    # Rotas REST de pacientes
│   ├── utils/
│   │   └── cpf.js          # Validador e formatador puro de CPF
│   ├── app.js              # Configuração do Express
│   └── server.js           # Ponto de entrada do servidor HTTP
└── tests/
    ├── cpf.test.js         # Testes unitários da validação de CPF
    └── pacientes.test.js   # Testes de integração da API e duplicidade
```
