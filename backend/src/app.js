import express from 'express';
import { rotasDeClientes } from './clientes/rotas.js';
import { ErroDaAplicacao } from './erros.js';

// Os 4 parâmetros são obrigatórios: é assim que o Express reconhece um tratador de erros.
function tratarErros(erro, req, res, next) {
  if (res.headersSent) return next(erro);

  if (erro instanceof ErroDaAplicacao) {
    return res.status(erro.status).json({ mensagem: erro.message, campos: erro.campos });
  }

  // Erros do próprio Express, como JSON quebrado ou corpo grande demais.
  if (erro.status >= 400 && erro.status < 500) {
    return res.status(erro.status).json({ mensagem: 'Requisição inválida.' });
  }

  console.error(`${req.method} ${req.path}`, erro);
  res.status(500).json({ mensagem: 'Erro interno. Tente novamente em instantes.' });
}

export function criarApp(repositorio) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '10kb' }));

  app.use('/api/clientes', rotasDeClientes(repositorio));

  app.use((req, res) => {
    res.status(404).json({ mensagem: 'Rota não encontrada.' });
  });
  app.use(tratarErros);

  return app;
}
