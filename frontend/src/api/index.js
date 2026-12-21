import * as demonstracao from './demonstracao.js';
import * as servidor from './servidor.js';

// O GitHub Pages não roda a API, então a versão publicada lá guarda os dados no navegador.
export const { listarClientes, buscarCliente, criarCliente, atualizarCliente } = import.meta.env.VITE_DEMO
  ? demonstracao
  : servidor;
