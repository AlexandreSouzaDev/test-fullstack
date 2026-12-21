import { criarApp } from './app.js';
import { criarRepositorio } from './clientes/repositorio.js';
import { config } from './config.js';
import { abrirBanco } from './database/conexao.js';

const db = abrirBanco(config.caminhoBanco);
const app = criarApp(criarRepositorio(db));

const servidor = app.listen(config.porta, config.host, (erro) => {
  if (erro) throw erro;
  console.log(`API rodando em http://${config.host}:${config.porta}/api/clientes`);
});

function encerrar() {
  servidor.close(() => {
    db.close();
    process.exit(0);
  });
  servidor.closeIdleConnections();
}

process.on('SIGINT', encerrar);
process.on('SIGTERM', encerrar);
