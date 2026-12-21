import { useEffect, useRef } from 'react';
import { useNavigationType } from 'react-router';

export function TituloDaPagina({ titulo, descricao }) {
  const ref = useRef(null);
  const tipo = useNavigationType();

  // Ao trocar de tela, leva o foco para o título. Sem isso o leitor de tela não avisa a mudança.
  // POP é o primeiro carregamento ou o botão voltar, em que o navegador já cuida disso.
  // Sem dependências de propósito: só vale ao entrar na tela.
  useEffect(() => {
    if (tipo !== 'POP') ref.current.focus();
  }, []);

  return (
    <div>
      <title>{`${titulo} | Painel de clientes`}</title>
      <h2 ref={ref} tabIndex={-1} className="titulo-pagina">
        {titulo}
      </h2>
      {descricao && <p className="descricao">{descricao}</p>}
    </div>
  );
}
