/** Rótulo, controle e mensagem de erro já ligados entre si. */
export function Campo({ nome, rotulo, erro, children }) {
  const idErro = `${nome}-erro`;

  return (
    <div className="campo">
      <div className="campo-caixa">
        {children({
          id: nome,
          required: true,
          'aria-invalid': erro ? true : undefined,
          'aria-describedby': erro ? idErro : undefined,
        })}
        <label htmlFor={nome}>{rotulo}</label>
      </div>
      {erro && (
        <p id={idErro} className="campo-erro">
          {erro}
        </p>
      )}
    </div>
  );
}
