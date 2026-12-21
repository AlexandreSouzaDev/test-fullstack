import { atualizarCliente, buscarCliente, criarCliente, listarClientes } from '../src/api/demonstracao.js';

const elisa = {
  nome: 'Elisa Prado',
  email: 'Elisa@example.com',
  cpf: '39053344705',
  telefone: '27998887766',
  status: 'ativo',
};

beforeEach(() => localStorage.clear());

describe('modo demonstração', () => {
  it('começa com exemplos e guarda o que for criado', async () => {
    expect(await listarClientes()).toHaveLength(4);
    const { id } = await criarCliente(elisa);
    expect(await buscarCliente(String(id))).toMatchObject({ nome: 'Elisa Prado', email: 'elisa@example.com' });
    expect(await listarClientes()).toHaveLength(5);
  });

  it('atualiza sem acusar o próprio cliente de repetido', async () => {
    const ana = await buscarCliente('1');
    await atualizarCliente('1', { ...ana, nome: 'Ana Lima' });
    expect((await buscarCliente('1')).nome).toBe('Ana Lima');
  });

  it('recusa CPF e e-mail de outro cliente, como a API', async () => {
    const repetido = { ...elisa, cpf: '12345678909', email: 'ANA.souza@example.com' };
    await expect(criarCliente(repetido)).rejects.toMatchObject({
      status: 409,
      campos: { cpf: expect.any(String), email: expect.any(String) },
    });
  });

  it('responde 404 para cliente que não existe', async () => {
    await expect(buscarCliente('99')).rejects.toMatchObject({ status: 404 });
  });
});
