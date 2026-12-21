import { fileURLToPath } from 'node:url';

export const config = {
  porta: Number(process.env.PORT ?? 3001),
  host: process.env.HOST ?? '127.0.0.1',
  caminhoBanco: process.env.DB_PATH ?? fileURLToPath(new URL('../clientes.sqlite', import.meta.url)),
};
