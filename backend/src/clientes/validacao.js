import { DadosInvalidos } from '../erros.js';
import { cpfValido } from './cpf.js';
import { telefoneValido } from './telefone.js';

export const STATUS = ['ativo', 'inativo', 'aguardando_ativacao', 'desativado'];

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '');
const semMascara = (valor) => texto(valor).replace(/[\s().-]/g, '');

function normalizar(dados) {
  return {
    nome: texto(dados?.nome).replace(/\s+/g, ' '),
    email: texto(dados?.email).toLowerCase(),
    cpf: semMascara(dados?.cpf),
    telefone: semMascara(dados?.telefone),
    status: texto(dados?.status),
  };
}

function buscarErros({ nome, email, cpf, telefone, status }) {
  const erros = {};

  if (!nome) erros.nome = 'Informe o nome.';
  else if (nome.length > 120) erros.nome = 'Use no máximo 120 caracteres.';

  if (!email) erros.email = 'Informe o e-mail.';
  else if (email.length > 254 || !EMAIL.test(email)) erros.email = 'E-mail inválido. Exemplo: nome@email.com.';

  if (!cpf) erros.cpf = 'Informe o CPF.';
  else if (!cpfValido(cpf)) erros.cpf = 'CPF inválido. Confira os números.';

  if (!telefone) erros.telefone = 'Informe o telefone.';
  else if (!telefoneValido(telefone)) {
    erros.telefone = 'Telefone inválido. Use DDD + número, como (11) 99998-8745.';
  }

  if (!STATUS.includes(status)) erros.status = 'Escolha um status.';

  return erros;
}

/** Devolve só os campos conhecidos, já limpos, ou lança DadosInvalidos. */
export function validarCliente(dados) {
  const cliente = normalizar(dados);
  const erros = buscarErros(cliente);
  if (Object.keys(erros).length > 0) throw new DadosInvalidos(erros);
  return cliente;
}
