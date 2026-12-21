export class ErroDaAplicacao extends Error {
  constructor(status, mensagem, campos) {
    super(mensagem);
    this.status = status;
    this.campos = campos;
  }
}

export class DadosInvalidos extends ErroDaAplicacao {
  constructor(campos) {
    super(422, 'Alguns campos precisam de correção.', campos);
  }
}

export class ClienteNaoEncontrado extends ErroDaAplicacao {
  constructor() {
    super(404, 'Cliente não encontrado.');
  }
}

export class ClienteDuplicado extends ErroDaAplicacao {
  constructor(campos) {
    super(409, 'Já existe um cliente com esses dados.', campos);
  }
}
