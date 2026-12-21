import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { criarApp } from '../src/app.js';
import { criarRepositorio } from '../src/clientes/repositorio.js';
import { abrirBanco } from '../src/database/conexao.js';

const ana = {
  nome: 'Ana Souza',
  email: 'ana@example.com',
  cpf: '123.456.789-09',
  telefone: '(11) 99998-8745',
  status: 'ativo',
};
const bruno = { ...ana, nome: 'Bruno Lima', email: 'bruno@example.com', cpf: '529.982.247-25' };

let api;

beforeEach(() => {
  api = request(criarApp(criarRepositorio(abrirBanco(':memory:'))));
});

const criar = async (cliente) => (await api.post('/api/clientes').send(cliente).expect(201)).body;

describe('GET /api/clientes', () => {
  it('começa vazia', async () => {
    const { body } = await api.get('/api/clientes').expect(200);
    assert.deepEqual(body, []);
  });

  it('lista em ordem alfabética', async () => {
    await criar(bruno);
    await criar(ana);
    const { body } = await api.get('/api/clientes').expect(200);
    assert.deepEqual(body.map((c) => c.nome), ['Ana Souza', 'Bruno Lima']);
  });
});

describe('GET /api/clientes/:id', () => {
  it('devolve o cliente', async () => {
    const cliente = await criar(ana);
    const { body } = await api.get(`/api/clientes/${cliente.id}`).expect(200);
    assert.deepEqual(body, cliente);
  });

  for (const id of ['999', 'abc', '0', '-1', '1.5']) {
    it(`responde 404 para o id ${id}`, async () => {
      await criar(ana);
      await api.get(`/api/clientes/${id}`).expect(404);
    });
  }
});

describe('POST /api/clientes', () => {
  it('cria e guarda CPF e telefone só com números', async () => {
    const resposta = await api.post('/api/clientes').send(ana).expect(201);
    assert.equal(resposta.headers.location, `/api/clientes/${resposta.body.id}`);
    assert.equal(resposta.body.cpf, '12345678909');
    assert.equal(resposta.body.telefone, '11999988745');
  });

  it('responde 422 com o erro de cada campo e não grava nada', async () => {
    const { body } = await api
      .post('/api/clientes')
      .send({ ...ana, cpf: '123.456.789-00', telefone: '123' })
      .expect(422);
    assert.deepEqual(Object.keys(body.campos), ['cpf', 'telefone']);
    assert.deepEqual((await api.get('/api/clientes')).body, []);
  });

  it('responde 409 para CPF repetido, mesmo sem máscara', async () => {
    await criar(ana);
    const { body } = await api.post('/api/clientes').send({ ...bruno, cpf: '12345678909' }).expect(409);
    assert.deepEqual(Object.keys(body.campos), ['cpf']);
  });

  it('responde 409 para e-mail repetido, mesmo com maiúsculas', async () => {
    await criar(ana);
    const { body } = await api.post('/api/clientes').send({ ...bruno, email: 'ANA@example.com' }).expect(409);
    assert.deepEqual(Object.keys(body.campos), ['email']);
  });

  it('responde 400 para JSON quebrado', async () => {
    const { body } = await api
      .post('/api/clientes')
      .set('Content-Type', 'application/json')
      .send('{"nome":')
      .expect(400);
    assert.equal(body.mensagem, 'Requisição inválida.');
  });

  it('responde 422 quando não vem corpo', async () => {
    await api.post('/api/clientes').expect(422);
  });
});

describe('PUT /api/clientes/:id', () => {
  it('atualiza e o novo valor aparece na consulta', async () => {
    const { id } = await criar(ana);
    await api.put(`/api/clientes/${id}`).send({ ...ana, nome: 'Ana Lima', status: 'inativo' }).expect(200);
    const { body } = await api.get(`/api/clientes/${id}`);
    assert.equal(body.nome, 'Ana Lima');
    assert.equal(body.status, 'inativo');
  });

  it('não deixa usar o CPF de outro cliente', async () => {
    await criar(ana);
    const { id } = await criar(bruno);
    await api.put(`/api/clientes/${id}`).send({ ...bruno, cpf: ana.cpf }).expect(409);
  });

  it('responde 422 para dados inválidos', async () => {
    const { id } = await criar(ana);
    await api.put(`/api/clientes/${id}`).send({ ...ana, status: 'outro' }).expect(422);
  });

  it('responde 404 quando o cliente não existe', async () => {
    await api.put('/api/clientes/999').send(ana).expect(404);
  });
});

describe('persistência', () => {
  it('mantém os clientes depois de fechar e abrir o banco', () => {
    const pasta = mkdtempSync(join(tmpdir(), 'clientes-'));
    const caminho = join(pasta, 'teste.sqlite');
    try {
      const antes = abrirBanco(caminho);
      criarRepositorio(antes).criar({ ...ana, cpf: '12345678909', telefone: '11999988745' });
      antes.close();

      const depois = abrirBanco(caminho);
      assert.equal(criarRepositorio(depois).listar().length, 1);
      depois.close();
    } finally {
      rmSync(pasta, { recursive: true });
    }
  });
});

describe('erros inesperados', () => {
  it('responde 500 sem vazar detalhes', async (t) => {
    const log = t.mock.method(console, 'error', () => {});
    const quebrado = { listar: () => { throw new Error('detalhe interno'); } };
    const { body } = await request(criarApp(quebrado)).get('/api/clientes').expect(500);
    assert.doesNotMatch(JSON.stringify(body), /detalhe interno/);
    assert.equal(log.mock.callCount(), 1);
  });

  it('responde 404 em JSON para rota desconhecida', async () => {
    const { body } = await api.get('/api/nada').expect(404);
    assert.equal(body.mensagem, 'Rota não encontrada.');
  });
});
