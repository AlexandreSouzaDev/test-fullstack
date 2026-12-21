import { useCallback, useEffect, useState } from 'react';

const CARREGANDO = { dados: null, erro: null, carregando: true };

/** Executa `buscar(signal)` ao montar e sempre que ela mudar. Use useCallback se ela depender de props. */
export function useBusca(buscar) {
  const [estado, setEstado] = useState(CARREGANDO);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controle = new AbortController();
    setEstado(CARREGANDO);

    buscar(controle.signal).then(
      (dados) => {
        if (!controle.signal.aborted) setEstado({ dados, erro: null, carregando: false });
      },
      (erro) => {
        if (!controle.signal.aborted) setEstado({ dados: null, erro, carregando: false });
      },
    );

    return () => controle.abort();
  }, [buscar, tentativa]);

  const tentarDeNovo = useCallback(() => setTentativa((n) => n + 1), []);

  return { ...estado, tentarDeNovo };
}
