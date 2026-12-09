const express = require('express');
const { limparCpf, validarCpf } = require('../utils/cpf');

const CAMPOS_OBRIGATORIOS = [
  { campo: 'nome', rotulo: 'Nome' },
  { campo: 'cpf', rotulo: 'CPF' },
  { campo: 'data_nascimento', rotulo: 'Data de nascimento' },
  { campo: 'telefone', rotulo: 'Telefone' },
  { campo: 'cep', rotulo: 'CEP' },
  { campo: 'logradouro', rotulo: 'Logradouro' },
  { campo: 'numero', rotulo: 'Número' },
  { campo: 'bairro', rotulo: 'Bairro' },
  { campo: 'cidade', rotulo: 'Cidade' },
  { campo: 'uf', rotulo: 'UF' },
];

function textoLimpo(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

/**
 * Cria o roteador de pacientes ligado à instância SQLite fornecida.
 * @param {import('node:sqlite').DatabaseSync} db
 * @returns {import('express').Router}
 */
function criarRotasPacientes(db) {
  const router = express.Router();

  const stmtListar = db.prepare(`
    SELECT id, nome, cpf, data_nascimento, telefone, cep, logradouro,
           numero, complemento, bairro, cidade, uf, criado_em
    FROM pacientes
    ORDER BY id DESC
  `);

  const stmtBuscarPorCpf = db.prepare(`
    SELECT id FROM pacientes WHERE cpf = ?
  `);

  const stmtInserir = db.prepare(`
    INSERT INTO pacientes (
      nome, cpf, data_nascimento, telefone, cep,
      logradouro, numero, complemento, bairro, cidade, uf
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const stmtBuscarPorId = db.prepare(`
    SELECT id, nome, cpf, data_nascimento, telefone, cep, logradouro,
           numero, complemento, bairro, cidade, uf, criado_em
    FROM pacientes
    WHERE id = ?
  `);

  router.get('/', (_req, res) => {
    const pacientes = stmtListar.all();
    res.json({ pacientes });
  });

  router.post('/', (req, res) => {
    const corpo = req.body || {};

    const dados = {
      nome: textoLimpo(corpo.nome),
      cpf: textoLimpo(corpo.cpf),
      data_nascimento: textoLimpo(corpo.data_nascimento),
      telefone: textoLimpo(corpo.telefone),
      cep: textoLimpo(corpo.cep),
      logradouro: textoLimpo(corpo.logradouro),
      numero: textoLimpo(corpo.numero),
      complemento: textoLimpo(corpo.complemento),
      bairro: textoLimpo(corpo.bairro),
      cidade: textoLimpo(corpo.cidade),
      uf: textoLimpo(corpo.uf).toUpperCase(),
    };

    const faltantes = CAMPOS_OBRIGATORIOS
      .filter(({ campo }) => !dados[campo])
      .map(({ rotulo }) => rotulo);

    if (faltantes.length > 0) {
      return res.status(400).json({
        erro: `Preencha todos os campos obrigatórios: ${faltantes.join(', ')}.`,
      });
    }

    if (!validarCpf(dados.cpf)) {
      return res.status(400).json({
        erro: 'CPF inválido. Verifique os dígitos informados.',
      });
    }

    const cpfNormalizado = limparCpf(dados.cpf);
    const cepNormalizado = dados.cep.replace(/\D/g, '');

    if (cepNormalizado.length !== 8) {
      return res.status(400).json({
        erro: 'CEP inválido. Informe os 8 dígitos do CEP.',
      });
    }

    if (!/^[A-Z]{2}$/.test(dados.uf)) {
      return res.status(400).json({
        erro: 'UF inválida. Informe a sigla do estado com 2 letras.',
      });
    }

    const existente = stmtBuscarPorCpf.get(cpfNormalizado);
    if (existente) {
      return res.status(409).json({
        erro: 'Já existe um paciente cadastrado com este CPF.',
      });
    }

    try {
      const resultado = stmtInserir.run(
        dados.nome,
        cpfNormalizado,
        dados.data_nascimento,
        dados.telefone,
        cepNormalizado,
        dados.logradouro,
        dados.numero,
        dados.complemento,
        dados.bairro,
        dados.cidade,
        dados.uf
      );

      const paciente = stmtBuscarPorId.get(resultado.lastInsertRowid);
      return res.status(201).json({
        mensagem: 'Paciente cadastrado com sucesso.',
        paciente,
      });
    } catch (err) {
      if (err && typeof err.message === 'string' && err.message.includes('UNIQUE')) {
        return res.status(409).json({
          erro: 'Já existe um paciente cadastrado com este CPF.',
        });
      }
      throw err;
    }
  });

  return router;
}

module.exports = {
  criarRotasPacientes,
};
