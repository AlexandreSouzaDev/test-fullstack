import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cpfValido } from '../src/clientes/cpf.js';
import { telefoneValido } from '../src/clientes/telefone.js';
import { validarCliente } from '../src/clientes/validacao.js';

describe('cpfValido', () => {
  for (const cpf of ['12345678909', '52998224725', '11144477735', '98765432100']) {
    it(`aceita ${cpf}`, () => assert.equal(cpfValido(cpf), true));
  }

  const invalidos = {
    'primeiro dígito verificador errado': '12345678919',
    'segundo dígito verificador errado': '12345678900',
    'todos os números iguais': '11111111111',
    'números a menos': '1234567890',
    'números a mais': '123456789090',
    letras: '1234567890a',
    vazio: '',
  };
  for (const [motivo, cpf] of Object.entries(invalidos)) {
    it(`recusa ${motivo}`, () => assert.equal(cpfValido(cpf), false));
  }
});

describe('telefoneValido', () => {
  it('aceita celular', () => assert.equal(telefoneValido('11999988745'), true));
  it('aceita fixo', () => assert.equal(telefoneValido('2733334444'), true));

  const invalidos = {
    'DDD que não existe': '20999988745',
    'celular sem o nono dígito': '1199988745',
    'celular que não começa com 9': '11899988745',
    'sem DDD': '999988745',
    vazio: '',
  };
  for (const [motivo, telefone] of Object.entries(invalidos)) {
    it(`recusa ${motivo}`, () => assert.equal(telefoneValido(telefone), false));
  }
});

describe('validarCliente', () => {
  it('limpa máscaras e espaços e ignora campos desconhecidos', () => {
    const cliente = validarCliente({
      id: 99,
      nome: '  Ana   Souza ',
      email: ' Ana@Example.com ',
      cpf: '123.456.789-09',
      telefone: '(11) 99998-8745',
      status: 'ativo',
    });

    assert.deepEqual(cliente, {
      nome: 'Ana Souza',
      email: 'ana@example.com',
      cpf: '12345678909',
      telefone: '11999988745',
      status: 'ativo',
    });
  });

  it('aponta todos os campos com problema de uma vez', () => {
    for (const dados of [undefined, null, [], {}, { nome: 1, email: {}, cpf: 12345678909, telefone: [], status: true }]) {
      assert.throws(
        () => validarCliente(dados),
        (erro) => {
          assert.deepEqual(Object.keys(erro.campos), ['nome', 'email', 'cpf', 'telefone', 'status']);
          return true;
        },
      );
    }
  });
});
