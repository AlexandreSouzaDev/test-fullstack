import { useLayoutEffect, useRef } from 'react';
import { soNumeros } from '../clientes/formatacao.js';
import { Campo } from './Campo.jsx';

/** Posição logo depois do enésimo número do texto. */
function posicaoAposNumeros(texto, quantidade) {
  if (quantidade === 0) return 0;
  let vistos = 0;
  for (let i = 0; i < texto.length; i += 1) {
    if (/\d/.test(texto[i])) vistos += 1;
    if (vistos === quantidade) return i + 1;
  }
  return texto.length;
}

/** `formatar` é opcional e aplica uma máscara numérica enquanto a pessoa digita. */
export function CampoTexto({ nome, rotulo, valor, erro, aoMudar, aoSair, formatar, ...props }) {
  const ref = useRef(null);
  const numerosAntesDoCursor = useRef(null);

  // A máscara troca o texto e o navegador joga o cursor para o fim.
  // Aqui ele volta para onde estava, senão corrigir um número no meio fica impossível.
  useLayoutEffect(() => {
    if (numerosAntesDoCursor.current === null) return;
    const posicao = posicaoAposNumeros(valor, numerosAntesDoCursor.current);
    ref.current.setSelectionRange(posicao, posicao);
    numerosAntesDoCursor.current = null;
  }, [valor]);

  function mudar({ target }) {
    if (!formatar) return aoMudar(nome, target.value);
    numerosAntesDoCursor.current = soNumeros(target.value.slice(0, target.selectionStart)).length;
    aoMudar(nome, formatar(target.value));
  }

  return (
    <Campo nome={nome} rotulo={rotulo} erro={erro}>
      {(acessibilidade) => (
        <input
          {...props}
          {...acessibilidade}
          ref={ref}
          name={nome}
          value={valor}
          placeholder=" "
          autoComplete="off"
          onChange={mudar}
          onBlur={() => aoSair(nome)}
        />
      )}
    </Campo>
  );
}
