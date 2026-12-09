const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { criarBanco } = require('../src/db/database');
const { criarApp } = require('../src/app');

function criarPayloadPaciente(sobrescrever = {}) {
  return {
    nome: 'Ana Paula Souza',
    cpf: '529.982.247-25',
    data_nascimento: '1990-05-14',
    telefone: '(11) 98765-4321',
    cep: '01001-000',
    logradouro: 'Praça da Sé',
    numero: '100',
    complemento: 'Sala 2',
    bairro: 'Sé',
    cidade: 'São Paulo',
    uf: 'SP',
    ...sobrescrever,
  };
}

describe('API de Pacientes (Express + SQLite)', () => {
  let db;
  let server;
  let baseUrl;

  beforeEach(async () => {
    db = criarBanco(':memory:');
    const { app } = criarApp(db);

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  afterEach(async () => {
    await new Promise((resolve) => server.close(resolve));
    db.close();
  });

  it('deve iniciar com lista vazia de pacientes', async () => {
    const resp = await fetch(`${baseUrl}/api/pacientes`);
    assert.equal(resp.status, 200);
    const body = await resp.json();
    assert.deepEqual(body.pacientes, []);
  });

  it('deve cadastrar um paciente válido e listá-lo em seguida', async () => {
    const respCriar = await fetch(`${baseUrl}/api/pacientes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(criarPayloadPaciente()),
    });

    assert.equal(respCriar.status, 201);
    const criado = await respCriar.json();
    assert.equal(criado.paciente.nome, 'Ana Paula Souza');
    assert.equal(criado.paciente.cpf, '52998224725');
    assert.equal(criado.paciente.cep, '01001000');

    const respListar = await fetch(`${baseUrl}/api/pacientes`);
    assert.equal(respListar.status, 200);
    const listado = await respListar.json();
    assert.equal(listado.pacientes.length, 1);
    assert.equal(listado.pacientes[0].nome, 'Ana Paula Souza');
  });

  it('deve recusar cadastro com CPF inválido ou repetido', async () => {
    const respInvalido = await fetch(`${baseUrl}/api/pacientes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(criarPayloadPaciente({ cpf: '111.111.111-11' })),
    });

    assert.equal(respInvalido.status, 400);
    const body = await respInvalido.json();
    assert.match(body.erro, /CPF inválido/i);
  });

  it('deve impedir CPF duplicado com mensagem clara (409 Conflict)', async () => {
    const primeiro = await fetch(`${baseUrl}/api/pacientes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(criarPayloadPaciente({ cpf: '529.982.247-25' })),
    });
    assert.equal(primeiro.status, 201);

    // Tenta cadastrar novamente o mesmo CPF sem máscara
    const duplicado = await fetch(`${baseUrl}/api/pacientes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        criarPayloadPaciente({
          nome: 'Outro Paciente',
          cpf: '52998224725',
        })
      ),
    });

    assert.equal(duplicado.status, 409);
    const body = await duplicado.json();
    assert.equal(body.erro, 'Já existe um paciente cadastrado com este CPF.');
  });
});
