import { useNavigate } from 'react-router';
import { criarCliente } from '../api/clientes.js';
import { FormularioDeCliente } from '../components/FormularioDeCliente.jsx';
import { TituloDaPagina } from '../components/TituloDaPagina.jsx';

export function NovoCliente() {
  const navigate = useNavigate();

  async function salvar(dados) {
    const { nome } = await criarCliente(dados);
    navigate('/', { state: { aviso: `Cliente ${nome} criado com sucesso.` } });
  }

  return (
    <>
      <TituloDaPagina titulo="Novo usuário" descricao="Informe os campos a seguir para criar novo usuário:" />
      <FormularioDeCliente textoDoBotao="Criar" aoSalvar={salvar} />
    </>
  );
}
