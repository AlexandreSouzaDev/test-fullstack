import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { App } from '../src/App.jsx';
import { ana, simularApi } from './apiFalsa.js';

function abrir(caminho) {
  const usuario = userEvent.setup();
  const tela = render(
    <MemoryRouter initialEntries={[caminho]}>
      <App />
    </MemoryRouter>,
  );
  return { usuario, ...tela };
}

// jsdom não calcula cores, então contraste fica de fora.
async function semProblemasDeAcessibilidade(container) {
  const { violations } = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  expect(violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

const campo = (nome) => screen.getByLabelText(nome);

async function preencher(usuario, valores = {}) {
  const dados = {
    Nome: 'Ana Souza',
    'E-mail': 'ana@example.com',
    CPF: '12345678909',
    Telefone: '11999988745',
    ...valores,
  };
  for (const [nome, valor] of Object.entries(dados)) await usuario.type(campo(nome), valor);
  await usuario.selectOptions(campo('Status'), 'Ativo');
}

describe('listagem', () => {
  it('mostra todos os dados de cada cliente e o total', async () => {
    simularApi({ 'GET /api/clientes': [200, [ana, { ...ana, id: 2, nome: 'Bruno', status: 'aguardando_ativacao' }]] });
    const { container } = abrir('/');

    const [primeiro, segundo] = await screen.findAllByRole('listitem');
    for (const texto of ['Ana Souza', 'ana@example.com', '123.456.789-09', '(11) 99998-8745', 'Ativo']) {
      expect(primeiro).toHaveTextContent(texto);
    }
    expect(segundo).toHaveTextContent('Aguardando ativação');
    expect(screen.getByText('Exibindo 2 clientes')).toBeInTheDocument();
    await semProblemasDeAcessibilidade(container);
  });

  it('avisa quando não há clientes', async () => {
    simularApi({ 'GET /api/clientes': [200, []] });
    abrir('/');
    expect(await screen.findByText('Nenhum cliente cadastrado ainda.')).toBeInTheDocument();
  });

  it('permite tentar de novo quando a API está fora', async () => {
    let foraDoAr = true;
    simularApi({ 'GET /api/clientes': () => (foraDoAr ? [500, ''] : [200, [ana]]) });
    const { usuario } = abrir('/');

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível falar com o servidor');
    foraDoAr = false;
    await usuario.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(await screen.findByRole('link', { name: 'Editar Ana Souza' })).toBeInTheDocument();
  });
});

describe('novo cliente', () => {
  it('formata, envia só os números e volta para a lista com um aviso', async () => {
    const api = simularApi({ 'POST /api/clientes': [201, ana], 'GET /api/clientes': [200, [ana]] });
    const { usuario } = abrir('/clientes/novo');

    await preencher(usuario);
    expect(campo('CPF')).toHaveValue('123.456.789-09');
    expect(campo('Telefone')).toHaveValue('(11) 99998-8745');
    await usuario.click(screen.getByRole('button', { name: 'Criar' }));

    expect(await screen.findByText('Cliente Ana Souza criado com sucesso.')).toBeInTheDocument();
    const { id, ...dados } = ana;
    expect(api.enviados('POST')).toEqual([dados]);
  });

  it('alerta sobre os campos vazios, foca o primeiro e não chama a API', async () => {
    const api = simularApi({});
    const { usuario, container } = abrir('/clientes/novo');

    await usuario.click(screen.getByRole('button', { name: 'Criar' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Confira os campos destacados.');
    expect(campo('Nome')).toHaveFocus();
    for (const nome of ['Nome', 'E-mail', 'CPF', 'Telefone', 'Status']) expect(campo(nome)).toBeInvalid();
    expect(api.enviados('POST')).toEqual([]);
    await semProblemasDeAcessibilidade(container);
  });

  it('avisa do CPF inválido ao sair do campo e tira o aviso ao corrigir', async () => {
    simularApi({});
    const { usuario } = abrir('/clientes/novo');

    await usuario.type(campo('CPF'), '12345678900');
    expect(campo('CPF')).not.toHaveAccessibleDescription();
    await usuario.tab();
    expect(campo('CPF')).toHaveAccessibleDescription('CPF inválido. Confira os números.');

    await usuario.type(campo('CPF'), '{Backspace}9');
    expect(campo('CPF')).toBeValid();
  });

  it('mantém o cursor no lugar ao corrigir um número no meio', async () => {
    simularApi({});
    const { usuario } = abrir('/clientes/novo');

    await usuario.type(campo('CPF'), '12345678909');
    // Apaga o 5 e digita 7: 123.4[5]6.789-09
    await usuario.type(campo('CPF'), '{Backspace}7', { initialSelectionStart: 6, initialSelectionEnd: 6 });
    expect(campo('CPF')).toHaveValue('123.476.789-09');
    expect(campo('CPF').selectionStart).toBe(6);
  });

  it('mostra no campo o erro que veio da API e mantém o que foi digitado', async () => {
    const mensagem = 'Este CPF já está cadastrado.';
    simularApi({ 'POST /api/clientes': [409, { mensagem: 'Já existe um cliente com esses dados.', campos: { cpf: mensagem } }] });
    const { usuario } = abrir('/clientes/novo');

    await preencher(usuario);
    await usuario.click(screen.getByRole('button', { name: 'Criar' }));

    await waitFor(() => expect(campo('CPF')).toHaveAccessibleDescription(mensagem));
    expect(campo('CPF')).toHaveFocus();
    expect(campo('Nome')).toHaveValue('Ana Souza');
    expect(screen.getByRole('button', { name: 'Criar' })).toBeInTheDocument();
  });
});

describe('editar cliente', () => {
  it('carrega os dados, salva a alteração e volta para a lista', async () => {
    const api = simularApi({
      'GET /api/clientes/1': [200, ana],
      'PUT /api/clientes/1': (dados) => [200, { id: 1, ...dados }],
      'GET /api/clientes': [200, [ana]],
    });
    const { usuario } = abrir('/clientes/1/editar');

    expect(await screen.findByLabelText('CPF')).toHaveValue('123.456.789-09');
    await usuario.clear(campo('Nome'));
    await usuario.type(campo('Nome'), 'Ana Lima');
    await usuario.selectOptions(campo('Status'), 'Inativo');
    await usuario.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(await screen.findByText('Os dados de Ana Lima foram salvos.')).toBeInTheDocument();
    expect(api.enviados('PUT')[0]).toMatchObject({ nome: 'Ana Lima', status: 'inativo' });
  });

  it('não salva com telefone inválido', async () => {
    const api = simularApi({ 'GET /api/clientes/1': [200, ana] });
    const { usuario } = abrir('/clientes/1/editar');

    await usuario.type(await screen.findByLabelText('Telefone'), '{Backspace}{Backspace}');
    await usuario.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(campo('Telefone')).toHaveAccessibleDescription(/Telefone inválido/);
    expect(api.enviados('PUT')).toEqual([]);
  });

  it('avisa quando o cliente não existe', async () => {
    simularApi({ 'GET /api/clientes/99': [404, { mensagem: 'Cliente não encontrado.' }] });
    abrir('/clientes/99/editar');
    expect(await screen.findByRole('alert')).toHaveTextContent('Cliente não encontrado.');
  });
});

it('mostra uma página própria para endereço desconhecido', () => {
  simularApi({});
  abrir('/nada');
  expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument();
});
