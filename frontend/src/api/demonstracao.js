import { ErroDaApi } from './erro.js';

const CHAVE = 'clientes-demonstracao';

const EXEMPLOS = [
  { id: 1, nome: 'Ana Souza', email: 'ana.souza@example.com', cpf: '12345678909', telefone: '11999988745', status: 'ativo' },
  { id: 2, nome: 'Bruno Lima', email: 'bruno.lima@example.com', cpf: '98765432100', telefone: '27999988743', status: 'inativo' },
  { id: 3, nome: 'Carla Dias', email: 'carla.dias@example.com', cpf: '11144477735', telefone: '2139988742', status: 'aguardando_ativacao' },
  { id: 4, nome: 'Diego Alves', email: 'diego.alves@example.com', cpf: '52998224725', telefone: '31999988741', status: 'desativado' },
];

// Usada quando o navegador bloqueia o localStorage: os dados duram até recarregar a página.
let memoria = EXEMPLOS;

function ler() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE)) ?? memoria;
  } catch {
    return memoria;
  }
}

function gravar(clientes) {
  memoria = clientes;
  try {
    localStorage.setItem(CHAVE, JSON.stringify(clientes));
  } catch {
    // Segue só com a cópia em memória.
  }
}

function recusarRepetido(clientes, dados, id) {
  const outros = clientes.filter((c) => c.id !== id);
  const campos = {};
  if (outros.some((c) => c.cpf === dados.cpf)) campos.cpf = 'Este CPF já está cadastrado.';
  if (outros.some((c) => c.email === dados.email)) campos.email = 'Este e-mail já está cadastrado.';
  if (Object.keys(campos).length > 0) {
    throw new ErroDaApi('Já existe um cliente com esses dados.', { status: 409, campos });
  }
}

function encontrar(clientes, id) {
  const cliente = clientes.find((c) => c.id === Number(id));
  if (!cliente) throw new ErroDaApi('Cliente não encontrado.', { status: 404 });
  return cliente;
}

const comEmailMinusculo = (dados) => ({ ...dados, email: dados.email.toLowerCase() });

export async function listarClientes() {
  return ler().toSorted((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

export async function buscarCliente(id) {
  return encontrar(ler(), id);
}

export async function criarCliente(dados) {
  const clientes = ler();
  const novo = { ...comEmailMinusculo(dados), id: Math.max(0, ...clientes.map((c) => c.id)) + 1 };
  recusarRepetido(clientes, novo, novo.id);
  gravar([...clientes, novo]);
  return novo;
}

export async function atualizarCliente(id, dados) {
  const clientes = ler();
  const atual = encontrar(clientes, id);
  const novo = { ...comEmailMinusculo(dados), id: atual.id };
  recusarRepetido(clientes, novo, novo.id);
  gravar(clientes.map((c) => (c.id === novo.id ? novo : c)));
  return novo;
}
