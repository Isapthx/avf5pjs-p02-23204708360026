# Walkthrough — Ficha de Cadastro de Pacientes

Este documento resume a implementação da aplicação de cadastro e listagem de pacientes construída com **Node.js (v24)**, **Express** e **SQLite** (`node:sqlite`).

---

## Visão Geral da Arquitetura

```mermaid
flowchart LR
    UI["Navegador (index.html + app.js)"] -->|blur no CEP| ViaCEP["ViaCEP API (viacep.com.br)"]
    UI -->|GET / POST /api/pacientes| Express["Express (app.js / pacientes.js)"]
    UI -->|Validação local| CPF["cpf.js (UMD compartilhado)"]
    Express -->|Validação no servidor| CPF
    Express -->|SQLite nativo| DB["data/pacientes.db (node:sqlite)"]
```

---

## Componentes Implementados

### 1. Validação Pura de CPF (Node.js + Navegador)
- Arquivo: [cpf.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/src/utils/cpf.js)
- Implementado no padrão UMD sem nenhuma biblioteca externa, exposto no back-end via `require` e no front-end pela rota `/js/cpf.js` configurada em [app.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/src/app.js).
- Principais funções:
  - `limparCpf`: remove caracteres não numéricos (`\D`).
  - `formatarCpf`: aplica a máscara `000.000.000-00` para exibição na tabela.
  - `validarCpf`: recusa entradas não string, tamanhos diferentes de 11 dígitos e sequências repetidas (`/^(\d)\1{10}$/`), além de validar os dois dígitos verificadores pelo módulo 11 usando `calcularDigitoVerificador`.

### 2. Persistência SQLite e API REST
- Banco de dados: [database.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/src/db/database.js) utiliza `DatabaseSync` de `node:sqlite` (nativo do Node v24.19.0) e cria a tabela `pacientes` com restrição `UNIQUE` na coluna `cpf`.
- Rotas: [pacientes.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/src/routes/pacientes.js)
  - `GET /api/pacientes`: retorna os pacientes ordenados por `id DESC`.
  - `POST /api/pacientes`: valida campos obrigatórios, verifica o CPF via `validarCpf`, normaliza CPF (11 dígitos) e CEP (8 dígitos), verifica UF com 2 letras e impede CPF duplicado tanto por consulta prévia quanto pelo tratamento de violação `UNIQUE` do SQLite, respondendo com HTTP `409 Conflict` e `{ erro: "Já existe um paciente cadastrado com este CPF." }`.

### 3. Formulário, Consulta ViaCEP e Listagem em Tabela
- Marcação e estilos: [index.html](file:///c:/Estudos/avf5pjs-p02-23204708360026/public/index.html) e [styles.css](file:///c:/Estudos/avf5pjs-p02-23204708360026/public/styles.css)
- Comportamento no cliente: [app.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/public/app.js)
  - **ViaCEP (`blur` em `#cep`)**: ao sair do campo CEP com 8 dígitos, consulta `https://viacep.com.br/ws/${cepLimpo}/json/`.
    - Em caso de sucesso, preenche `logradouro`, `bairro`, `cidade` e `uf` e chama `campos.numero.focus()`.
    - Quando a resposta contém `{"erro": true}` (ou `"erro": "true"` / `error: true`), executa `limparCamposEnderecoAutomaticos()` para limpar `logradouro`, `bairro`, `cidade` e `uf`, exibindo alerta de CEP não encontrado e **mantendo intacto o campo `cep`** para o usuário apagar e redigitar.
  - **Tabela de pacientes**: carregada na inicialização e após cada `POST` bem-sucedido, exibindo Nome, CPF formatado, Data de Nascimento (`DD/MM/AAAA`), Telefone, Endereço completo e Cidade/UF.

### 4. Documentação
- [README.md](file:///c:/Estudos/avf5pjs-p02-23204708360026/README.md) redigido em português com instruções de instalação, execução, testes, endpoints e estrutura do projeto.

---

## Verificação Realizada

### Testes Automatizados (`npm test`)
Executados com o runner nativo `node --test`, resultando em **10 testes aprovados e 0 falhas** em 2 suítes:
- [cpf.test.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/tests/cpf.test.js) (**6/6 aprovados**):
  - CPF válido sem máscara (`52998224725`, `11144477735`, `00000000191`)
  - CPF válido com máscara (`529.982.247-25`, `111.444.777-35`)
  - CPF inválido (dígito verificador incorreto, tamanho incorreto e caracteres não numéricos)
  - Sequências com dígitos repetidos (`00000000000` até `999.999.999-99`)
  - CPF vazio, espaços, `null` e `undefined`
  - Limpeza e formatação (`limparCpf` e `formatarCpf`)
- [pacientes.test.js](file:///c:/Estudos/avf5pjs-p02-23204708360026/tests/pacientes.test.js) (**4/4 aprovados**, com SQLite `:memory:`):
  - Lista inicial vazia (`GET /api/pacientes`)
  - Cadastro de paciente válido (`201`) seguido de listagem (`200`)
  - Recusa de CPF inválido/repetido (`400`)
  - Bloqueio de CPF duplicado com e sem máscara (`409` e mensagem `"Já existe um paciente cadastrado com este CPF."`)

### Verificação de Rotas Estáticas
- Teste rápido de inicialização com `criarApp` e `criarBanco(':memory:')` confirmou status HTTP `200` para `/`, `/js/cpf.js` e `/app.js`.
