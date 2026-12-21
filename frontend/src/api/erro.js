export class ErroDaApi extends Error {
  constructor(mensagem, { status, campos = {} } = {}) {
    super(mensagem);
    this.status = status;
    this.campos = campos;
  }
}
