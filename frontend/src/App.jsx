import { Route, Routes } from 'react-router';
import { Layout } from './components/Layout.jsx';
import { EditarCliente } from './pages/EditarCliente.jsx';
import { ListaDeClientes } from './pages/ListaDeClientes.jsx';
import { NovoCliente } from './pages/NovoCliente.jsx';
import { PaginaNaoEncontrada } from './pages/PaginaNaoEncontrada.jsx';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<ListaDeClientes />} />
        <Route path="clientes/novo" element={<NovoCliente />} />
        <Route path="clientes/:id/editar" element={<EditarCliente />} />
        <Route path="*" element={<PaginaNaoEncontrada />} />
      </Route>
    </Routes>
  );
}
