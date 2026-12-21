import { ClienteDuplicado } from '../erros.js';

const COLUNAS = `id, nome, email, cpf, telefone, status, criado_em AS criadoEm, atualizado_em AS atualizadoEm`;

const MENSAGENS_DUPLICADO = {
  cpf: 'Este CPF já está cadastrado.',
  email: 'Este e-mail já está cadastrado.',
};

// Quem garante que não há repetido é o UNIQUE do banco. Consultar antes de gravar
// deixaria passar dois cadastros feitos ao mesmo tempo.
function traduzirDuplicado(gravar) {
  try {
    return gravar();
  } catch (erro) {
    if (erro.code !== 'SQLITE_CONSTRAINT_UNIQUE') throw erro;
    const campo = erro.message.includes('clientes.cpf') ? 'cpf' : 'email';
    throw new ClienteDuplicado({ [campo]: MENSAGENS_DUPLICADO[campo] });
  }
}

export function criarRepositorio(db) {
  const listar = db.prepare(`SELECT ${COLUNAS} FROM clientes ORDER BY nome COLLATE NOCASE, id`);
  const buscar = db.prepare(`SELECT ${COLUNAS} FROM clientes WHERE id = ?`);
  const inserir = db.prepare(`
    INSERT INTO clientes (nome, email, cpf, telefone, status)
    VALUES (@nome, @email, @cpf, @telefone, @status)
    RETURNING ${COLUNAS}
  `);
  const atualizar = db.prepare(`
    UPDATE clientes
    SET nome = @nome, email = @email, cpf = @cpf, telefone = @telefone, status = @status,
        atualizado_em = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
    WHERE id = @id
    RETURNING ${COLUNAS}
  `);

  return {
    listar: () => listar.all(),
    buscarPorId: (id) => buscar.get(id),
    criar: (cliente) => traduzirDuplicado(() => inserir.get(cliente)),
    /** Devolve undefined quando o id não existe. */
    atualizar: (id, cliente) => traduzirDuplicado(() => atualizar.get({ ...cliente, id })),
  };
}
