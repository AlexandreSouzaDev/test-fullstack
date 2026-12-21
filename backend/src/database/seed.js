import { criarRepositorio } from '../clientes/repositorio.js';
import { validarCliente } from '../clientes/validacao.js';
import { config } from '../config.js';
import { ClienteDuplicado } from '../erros.js';
import { abrirBanco } from './conexao.js';

// Dados fictícios, um para cada status do layout.
const CLIENTES = [
  { nome: 'Ana Souza', email: 'ana.souza@example.com', cpf: '123.456.789-09', telefone: '(11) 99998-8745', status: 'ativo' },
  { nome: 'Bruno Lima', email: 'bruno.lima@example.com', cpf: '987.654.321-00', telefone: '(27) 99998-8743', status: 'inativo' },
  { nome: 'Carla Dias', email: 'carla.dias@example.com', cpf: '111.444.777-35', telefone: '(21) 3998-8742', status: 'aguardando_ativacao' },
  { nome: 'Diego Alves', email: 'diego.alves@example.com', cpf: '529.982.247-25', telefone: '(31) 99998-8741', status: 'desativado' },
];

const db = abrirBanco(config.caminhoBanco);
const repositorio = criarRepositorio(db);

let criados = 0;
for (const cliente of CLIENTES) {
  try {
    repositorio.criar(validarCliente(cliente));
    criados += 1;
  } catch (erro) {
    // Rodar o seed de novo não duplica nem quebra.
    if (!(erro instanceof ClienteDuplicado)) throw erro;
  }
}

db.close();
console.log(`${criados} cliente(s) de exemplo criado(s).`);
