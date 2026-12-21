import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { listarClientes } from '../api/clientes.js';
import { FalhaAoCarregar } from '../components/FalhaAoCarregar.jsx';
import { ItemDeCliente } from '../components/ItemDeCliente.jsx';
import { TituloDaPagina } from '../components/TituloDaPagina.jsx';
import { useBusca } from '../hooks/useBusca.js';

/** Mensagem deixada pela tela anterior. Sai do histórico para não voltar ao recarregar a página. */
function useAvisoDaNavegacao() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [aviso] = useState(state?.aviso);

  useEffect(() => {
    if (state?.aviso) navigate('.', { replace: true, state: null });
  }, [state, navigate]);

  return aviso;
}

const contar = (total) => {
  if (total === 0) return 'Nenhum cliente cadastrado ainda.';
  return total === 1 ? 'Exibindo 1 cliente' : `Exibindo ${total} clientes`;
};

export function ListaDeClientes() {
  const aviso = useAvisoDaNavegacao();
  const { dados: clientes, erro, carregando, tentarDeNovo } = useBusca(listarClientes);

  return (
    <>
      <div className="cabecalho-lista">
        <TituloDaPagina titulo="Listagem de usuários" descricao="Escolha um cliente para visualizar os detalhes" />
        <Link to="/clientes/novo" className="botao botao-cheio botao-menor">
          Novo cliente
        </Link>
      </div>

      {aviso && (
        <p role="status" className="aviso aviso-sucesso">
          {aviso}
        </p>
      )}
      {carregando && <p role="status">Carregando clientes…</p>}
      {erro && <FalhaAoCarregar mensagem={erro.message} aoTentarDeNovo={tentarDeNovo} />}
      {clientes && (
        <>
          {clientes.length > 0 && (
            <ul className="lista">
              {clientes.map((cliente) => (
                <ItemDeCliente key={cliente.id} cliente={cliente} />
              ))}
            </ul>
          )}
          <p className="descricao">{contar(clientes.length)}</p>
        </>
      )}
    </>
  );
}
