import Database from 'better-sqlite3';

// As regras que não podem ser quebradas ficam também no banco,
// para valer mesmo se algum código novo esquecer de validar.
const ESQUEMA = `
  CREATE TABLE IF NOT EXISTS clientes (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    nome          TEXT NOT NULL CHECK (length(nome) BETWEEN 1 AND 120),
    email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
    cpf           TEXT NOT NULL UNIQUE CHECK (length(cpf) = 11),
    telefone      TEXT NOT NULL CHECK (length(telefone) IN (10, 11)),
    status        TEXT NOT NULL CHECK (status IN ('ativo', 'inativo', 'aguardando_ativacao', 'desativado')),
    criado_em     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    atualizado_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  ) STRICT;
`;

export function abrirBanco(caminho) {
  const db = new Database(caminho);
  db.pragma('journal_mode = WAL');
  db.exec(ESQUEMA);
  return db;
}
