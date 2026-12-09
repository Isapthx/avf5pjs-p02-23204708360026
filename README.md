# Ficha de Cadastro de Pacientes

Aplicação web full-stack para cadastro e listagem de pacientes desenvolvida com **Node.js**, **Express** e **SQLite** (`node:sqlite`), com preenchimento automático de endereço via **ViaCEP**, validação algorítmica de **CPF** sem bibliotecas externas e prevenção de duplicidade.

Aluno: Isaac Emanuel Pires de Almeida.  
Matrícula: 23204708360026  
Projeto: P02 - Ficha de Cadastro de Paciente com Endereço Automático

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

## Minha contribuição manual

Depois da implementação inicial gerada no Antigravity, fiz uma alteração no
comportamento do preenchimento automático de endereço. Ela foi feita **fora do
agente do Antigravity**, com apoio de um assistente de IA (Claude) para a escrita da seção de contribuição manual do README.md.

### Problema

Na versão inicial, os campos de endereço (logradouro, bairro, cidade e UF)
podiam ser editados livremente, mesmo depois de preenchidos pelo ViaCEP. Isso
permitia endereços incoerentes com o CEP informado, que é justamente o erro
que o sistema deveria evitar.

### O que alterei

Os quatro campos agora são **somente leitura** e só são preenchidos pelo
ViaCEP. Eles são liberados para digitação manual apenas nestes casos:

| Situação | Comportamento |
|---|---|
| CEP com formato válido, mas inexistente (ViaCEP responde HTTP 200 com `{"erro": true}`) | Limpa os campos, mostra mensagem e libera os quatro campos |
| Falha de rede ou ViaCEP fora do ar | Libera os quatro campos e orienta o preenchimento manual |
| CEP genérico de cidade pequena (ViaCEP devolve logradouro ou bairro vazio) | Libera **somente** os campos que vieram vazios; os preenchidos continuam bloqueados |

Além disso, ao alterar o CEP, clicar em "Limpar" ou salvar com sucesso, o
endereço anterior é apagado e os campos voltam a ficar bloqueados.

### Arquivos e trechos alterados

**`public/index.html`**: atributo `readonly` nos quatro campos.

```html
<!-- antes -->
<input id="logradouro" name="logradouro" type="text" placeholder="Rua, Avenida..." required />
<!-- depois -->
<input id="logradouro" name="logradouro" type="text" placeholder="Preenchido pelo CEP" readonly required />
```

**`public/app.js`**: nova função `definirEdicaoEndereco(liberar)`, que trava ou
libera os campos (todos ou só uma lista deles).

```js
function definirEdicaoEndereco(liberar) {
  camposEndereco.forEach((c) => {
    const livre = Array.isArray(liberar) ? liberar.includes(c) : liberar;
    c.readOnly = !livre;
    c.classList.toggle('manual', livre);
  });
}
```

Tratamento do retorno `{"erro": true}` do ViaCEP:

```js
// antes
limparCamposEnderecoAutomaticos();
definirStatus(cepStatus, 'CEP não encontrado. Apague e digite novamente.', 'erro');
return;

// depois
limparCamposEnderecoAutomaticos();
definirEdicaoEndereco(true);
definirStatus(cepStatus, 'CEP não encontrado. Preencha o endereço manualmente.', 'erro');
campos.logradouro.focus();
return;
```

Tratamento de CEP genérico (libera só os campos vazios):

```js
const vazios = camposEndereco.filter((c) => !c.value.trim());
definirEdicaoEndereco(vazios);
```

Tratamento de falha de rede (bloco `catch`):

```js
limparCamposEnderecoAutomaticos();
definirEdicaoEndereco(true);
definirStatus(cepStatus, 'Não foi possível consultar o CEP. Preencha o endereço manualmente.', 'erro');
campos.logradouro.focus();
```

**`public/styles.css`**: campo bloqueado com fundo cinza e cursor
`not-allowed`; campo liberado com fundo branco e borda laranja.

### Como testei

- CEP válido (ex.: `26032-661`): campos preenchidos e bloqueados, foco em "Número".
- CEP inexistente (`99999-999`): mensagem exibida e campos liberados.
- Internet desligada: mensagem de falha e campos liberados.
- CEP genérico de município pequeno: só os campos vazios liberados.
- Alterar o CEP depois de uma consulta: endereço apagado e campos bloqueados de novo.

## Limitações conhecidas

- **Bloqueio dos campos de endereço só no navegador.** Logradouro, bairro,
  cidade e UF são `readonly` no front-end, mas o back-end não confere se o
  endereço enviado corresponde ao CEP. Quem editar o HTML pelo DevTools ou
  chamar `POST /api/pacientes` diretamente pode gravar um endereço
  incoerente.
- **Endereço digitado manualmente não é verificado.** Quando o CEP não existe,
  o ViaCEP está fora do ar ou o CEP é genérico, o endereço é aceito como o
  usuário digitou, sem nenhuma checagem de existência.
- **Sem timeout na consulta ao ViaCEP.** A chamada `fetch` é feita direto do
  navegador e não tem limite de tempo. Com a conexão muito lenta, o campo
  mostra "Buscando endereço..." até o navegador desistir. Só falhas
  explícitas de rede ou HTTP liberam a digitação manual.
- **Dependência de serviço externo.** O ViaCEP pode limitar requisições ou
  mudar o formato da resposta. Não há cache nem plano alternativo (como outra
  API de CEP).
- **Validação de campos incompleta no servidor.** O back-end valida
  obrigatoriedade, CPF, CEP (8 dígitos) e UF (2 letras). Não valida:
  data de nascimento (pode ser futura ou muito antiga), formato do telefone,
  tamanho mínimo do nome, nem se a UF é uma sigla de estado existente.
- **Dados pessoais sem proteção adequada para produção.** CPF, telefone e
  endereço ficam em texto puro no SQLite. Não há autenticação, controle de
  acesso, criptografia, HTTPS, registro de consentimento nem política de
  retenção, o que seria exigido pela LGPD.
- **Funcionalidades de gestão ausentes.** Não há edição, exclusão, busca,
  filtro nem paginação na lista de pacientes. Um cadastro com dado errado só
  pode ser corrigido direto no banco.
- **Cobertura de testes.** Os testes automatizados cobrem a validação de CPF e
  a API (incluindo CPF duplicado). A lógica do formulário (consulta ao ViaCEP
  e bloqueio e liberação dos campos de endereço) foi testada apenas
  manualmente no navegador.
- **Requisito de versão do Node.** O projeto usa o módulo nativo `node:sqlite`,
  que exige Node.js 22.5 ou superior e ainda é considerado experimental.
- **Banco local único.** O SQLite grava em arquivo (`data/pacientes.db`), sem
  backup nem suporte a múltiplas instâncias do servidor.