const path = require('node:path');
const express = require('express');
const { criarBanco } = require('./db/database');
const { criarRotasPacientes } = require('./routes/pacientes');

/**
 * Cria a instância do aplicativo Express configurada.
 * @param {import('node:sqlite').DatabaseSync} [db]
 * @returns {{ app: import('express').Express, db: import('node:sqlite').DatabaseSync }}
 */
function criarApp(db = criarBanco()) {
  const app = express();

  app.use(express.json());
  app.use('/js/cpf.js', express.static(path.join(__dirname, 'utils', 'cpf.js')));
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.use('/api/pacientes', criarRotasPacientes(db));

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ erro: 'Erro interno no servidor.' });
  });

  return { app, db };
}

module.exports = {
  criarApp,
};
