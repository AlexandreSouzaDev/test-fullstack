import { useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { atualizarCliente, buscarCliente } from '../api/clientes.js';
import { FalhaAoCarregar } from '../components/FalhaAoCarregar.jsx';
import { FormularioDeCliente } from '../components/FormularioDeCliente.jsx';
import { TituloDaPagina } from '../components/TituloDaPagina.jsx';
import { useBusca } from '../hooks/useBusca.js';

export function EditarCliente() {
  const { id } = useParams();
  const navigate = useNavigate();
  const buscar = useCallback((signal) => buscarCliente(id, signal), [id]);
  const { dados: cliente, erro, carregando, tentarDeNovo } = useBusca(buscar);

  async function salvar(dados) {
    const { nome } = await atualizarCliente(id, dados);
    navigate('/', { state: { aviso: `Os dados de ${nome} foram salvos.` } });
  }

  return (
    <>
      <TituloDaPagina titulo="Editar usuário" descricao="Altere os campos que quiser e salve:" />

      {carregando && <p role="status">Carregando cliente…</p>}
      {erro?.status === 404 && (
        <div role="alert" className="aviso aviso-erro">
          <p>Cliente não encontrado.</p>
          <Link to="/" className="botao">
            Voltar
          </Link>
        </div>
      )}
      {erro && erro.status !== 404 && <FalhaAoCarregar mensagem={erro.message} aoTentarDeNovo={tentarDeNovo} />}
      {cliente && <FormularioDeCliente key={cliente.id} cliente={cliente} textoDoBotao="Salvar" aoSalvar={salvar} />}
    </>
  );
}
