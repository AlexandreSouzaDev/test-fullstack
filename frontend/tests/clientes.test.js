import { cpfValido } from '../src/clientes/cpf.js';
import { formatarCpf, formatarTelefone } from '../src/clientes/formatacao.js';
import { telefoneValido } from '../src/clientes/telefone.js';
import { validarCliente } from '../src/clientes/validacao.js';

describe('formatarCpf', () => {
  it.each([
    ['', ''],
    ['123', '123'],
    ['1234', '123.4'],
    ['12345678909', '123.456.789-09'],
    ['123.456.789-0999', '123.456.789-09'],
    ['abc', ''],
  ])('%j vira %j', (entrada, saida) => expect(formatarCpf(entrada)).toBe(saida));
});

describe('formatarTelefone', () => {
  it.each([
    ['', ''],
    ['1', '(1'],
    ['11', '(11'],
    ['119', '(11) 9'],
    ['1139988745', '(11) 3998-8745'],
    ['11999988745', '(11) 99998-8745'],
    ['+55 11 99998-8745', '(11) 99998-8745'],
    ['55999988745', '(55) 99998-8745'],
  ])('%j vira %j', (entrada, saida) => expect(formatarTelefone(entrada)).toBe(saida));
});

describe('cpfValido', () => {
  it.each(['12345678909', '52998224725'])('aceita %s', (cpf) => expect(cpfValido(cpf)).toBe(true));
  it.each(['12345678900', '11111111111', '1234567890', ''])('recusa %j', (cpf) => expect(cpfValido(cpf)).toBe(false));
});

describe('telefoneValido', () => {
  it.each(['11999988745', '2733334444'])('aceita %s', (t) => expect(telefoneValido(t)).toBe(true));
  it.each(['20999988745', '1199988745', '999988745', ''])('recusa %j', (t) => expect(telefoneValido(t)).toBe(false));
});

describe('validarCliente', () => {
  const valido = {
    nome: 'Ana',
    email: 'ana@example.com',
    cpf: '123.456.789-09',
    telefone: '(11) 99998-8745',
    status: 'ativo',
  };

  it('não aponta erro em dados certos', () => expect(validarCliente(valido)).toEqual({}));

  it.each([
    ['nome', '   '],
    ['email', 'ana@'],
    ['email', 'ana@exemplo'],
    ['cpf', '123.456.789-00'],
    ['telefone', '(11) 9999'],
    ['status', ''],
  ])('aponta só o campo %s quando vale %j', (campo, valor) => {
    expect(Object.keys(validarCliente({ ...valido, [campo]: valor }))).toEqual([campo]);
  });
});
