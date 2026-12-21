/**
 * Troca o fetch por respostas combinadas. As chaves são "MÉTODO /caminho" e o valor é
 * [status, corpo] ou uma função que devolve isso.
 */
export function simularApi(rotas) {
  const fetchFalso = vi.fn(async (url, { method = 'GET', body } = {}) => {
    const rota = rotas[`${method} ${url}`];
    if (!rota) throw new Error(`Rota não simulada: ${method} ${url}`);
    const [status, corpo] = typeof rota === 'function' ? rota(body && JSON.parse(body)) : rota;
    return new Response(typeof corpo === 'string' ? corpo : JSON.stringify(corpo), { status });
  });
  vi.stubGlobal('fetch', fetchFalso);

  return {
    /** Corpos enviados com esse método. */
    enviados: (metodo) =>
      fetchFalso.mock.calls.filter(([, o]) => o?.method === metodo).map(([, o]) => JSON.parse(o.body)),
  };
}

export const ana = {
  id: 1,
  nome: 'Ana Souza',
  email: 'ana@example.com',
  cpf: '12345678909',
  telefone: '11999988745',
  status: 'ativo',
};
