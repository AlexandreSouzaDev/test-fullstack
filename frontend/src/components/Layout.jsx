import { Link, Outlet } from 'react-router';
import logo from '../assets/logo-uol.png';

export function Layout() {
  return (
    <>
      <header className="topo">
        <Link to="/">
          <img src={logo} width="84" height="30" alt="UOL, página inicial" />
        </Link>
      </header>
      <main className="conteudo">
        <h1 className="titulo-painel">
          <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">
            <circle cx="12" cy="7" r="4" />
            <path d="M4 22v-3a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v3" />
          </svg>
          Painel de clientes
        </h1>
        <Outlet />
      </main>
    </>
  );
}
