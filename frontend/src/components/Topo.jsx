import { Link } from 'react-router';
import logo from '../assets/logo-uol.png';

// A versão pública não usa a marca, para ninguém confundir com uma página oficial.
export function Topo() {
  if (import.meta.env.VITE_DEMO) {
    return (
      <header>
        <div className="topo">
          <Link to="/">Gerenciamento de clientes</Link>
        </div>
        <p className="faixa-demonstracao">
          Demonstração de um desafio técnico. Os dados ficam só neste navegador; use dados fictícios.
        </p>
      </header>
    );
  }

  return (
    <header className="topo">
      <Link to="/">
        <img src={logo} width="84" height="30" alt="UOL, página inicial" />
      </Link>
    </header>
  );
}
