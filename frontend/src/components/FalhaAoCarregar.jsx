export function FalhaAoCarregar({ mensagem, aoTentarDeNovo }) {
  return (
    <div role="alert" className="aviso aviso-erro">
      <p>{mensagem}</p>
      <button type="button" className="botao" onClick={aoTentarDeNovo}>
        Tentar novamente
      </button>
    </div>
  );
}
