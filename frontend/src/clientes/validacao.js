import { cpfValido } from './cpf.js';
import { soNumeros } from './formatacao.js';
import { STATUS } from './status.js';
import { telefoneValido } from './telefone.js';

// Mesmas regras do backend. Aqui servem para avisar na hora; quem decide de verdade é a API.
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

const REGRAS = {
  nome(valor) {
    if (!valor.trim()) return 'Informe o nome.';
    if (valor.trim().length > 120) return 'Use no máximo 120 caracteres.';
  },
  email(valor) {
    if (!valor.trim()) return 'Informe o e-mail.';
    if (valor.trim().length > 254 || !EMAIL.test(valor.trim())) return 'E-mail inválido. Exemplo: nome@email.com.';
  },
  cpf(valor) {
    if (!valor) return 'Informe o CPF.';
    if (!cpfValido(soNumeros(valor))) return 'CPF inválido. Confira os números.';
  },
  telefone(valor) {
    if (!valor) return 'Informe o telefone.';
    if (!telefoneValido(soNumeros(valor))) return 'Telefone inválido. Use DDD + número, como (11) 99998-8745.';
  },
  status(valor) {
    if (!STATUS.some((s) => s.valor === valor)) return 'Escolha um status.';
  },
};

/** Na ordem em que aparecem no formulário. */
export const CAMPOS = Object.keys(REGRAS);

export const validarCampo = (campo, valor) => REGRAS[campo](valor);

/** Devolve um objeto só com os campos que têm erro. */
export function validarCliente(cliente) {
  const erros = {};
  for (const campo of CAMPOS) {
    const erro = validarCampo(campo, cliente[campo]);
    if (erro) erros[campo] = erro;
  }
  return erros;
}
