import { Link } from 'react-router';
import { TituloDaPagina } from '../components/TituloDaPagina.jsx';

export function PaginaNaoEncontrada() {
  return (
    <>
      <TituloDaPagina titulo="Página não encontrada" descricao="O endereço pode ter mudado ou estar incompleto." />
      <Link to="/" className="botao">
        Ver clientes
      </Link>
    </>
  );
}
