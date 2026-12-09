const { criarApp } = require('./app');

const PORT = Number(process.env.PORT) || 3000;
const { app } = criarApp();

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
