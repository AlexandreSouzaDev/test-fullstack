const URL_BASE = '/api/clientes';
const SEM_CONEXAO = 'Não foi possível falar com o servidor. Tente novamente em instantes.';

export class ErroDaApi extends Error {
  constructor(mensagem, { status, campos = {} } = {}) {
    super(mensagem);
    this.status = status;
    this.campos = campos;
  }
}

async function requisitar(caminho, opcoes) {
  let resposta;
  try {
    resposta = await fetch(`${URL_BASE}${caminho}`, opcoes);
  } catch (erro) {
    if (erro.name === 'AbortError') throw erro;
    throw new ErroDaApi(SEM_CONEXAO);
  }

  // Com o backend desligado, o proxy responde um erro que não é JSON.
  const corpo = await resposta.json().catch(() => null);
  if (!resposta.ok || corpo === null) {
    throw new ErroDaApi(corpo?.mensagem ?? SEM_CONEXAO, { status: resposta.status, campos: corpo?.campos });
  }
  return corpo;
}

const enviar = (caminho, method, dados) =>
  requisitar(caminho, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados),
  });

export const listarClientes = (signal) => requisitar('', { signal });
export const buscarCliente = (id, signal) => requisitar(`/${encodeURIComponent(id)}`, { signal });
export const criarCliente = (dados) => enviar('', 'POST', dados);
export const atualizarCliente = (id, dados) => enviar(`/${encodeURIComponent(id)}`, 'PUT', dados);
