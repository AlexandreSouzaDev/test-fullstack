import { STATUS } from '../clientes/status.js';
import { Campo } from './Campo.jsx';

export function CampoStatus({ valor, erro, aoMudar, aoSair }) {
  return (
    <Campo nome="status" rotulo="Status" erro={erro}>
      {(acessibilidade) => (
        <select
          {...acessibilidade}
          name="status"
          value={valor}
          data-vazio={valor === '' || undefined}
          onChange={({ target }) => aoMudar('status', target.value)}
          onBlur={() => aoSair('status')}
        >
          <option value="" disabled hidden />
          {STATUS.map((status) => (
            <option key={status.valor} value={status.valor}>
              {status.rotulo}
            </option>
          ))}
        </select>
      )}
    </Campo>
  );
}
