import { Link } from 'react-router';
import { formatarCpf, formatarTelefone } from '../clientes/formatacao.js';
import { rotuloDoStatus } from '../clientes/status.js';

export function ItemDeCliente({ cliente }) {
  return (
    <li className="cliente">
      <div className="cliente-dados">
        <strong>{cliente.nome}</strong>
        <span>{cliente.email}</span>
      </div>
      <div className="cliente-dados">
        <strong>{formatarCpf(cliente.cpf)}</strong>
        <span>{formatarTelefone(cliente.telefone)}</span>
      </div>
      <span className="status" data-status={cliente.status}>
        {rotuloDoStatus(cliente.status)}
      </span>
      <Link to={`/clientes/${cliente.id}/editar`} className="botao" aria-label={`Editar ${cliente.nome}`}>
        Editar
      </Link>
    </li>
  );
}
