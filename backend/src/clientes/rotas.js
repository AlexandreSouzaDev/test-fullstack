import { Router } from 'express';
import { ClienteNaoEncontrado } from '../erros.js';
import { validarCliente } from './validacao.js';

function lerId(req) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) throw new ClienteNaoEncontrado();
  return id;
}

function ouNaoEncontrado(cliente) {
  if (!cliente) throw new ClienteNaoEncontrado();
  return cliente;
}

export function rotasDeClientes(repositorio) {
  const rotas = Router();

  rotas.get('/', (req, res) => {
    res.json(repositorio.listar());
  });

  rotas.get('/:id', (req, res) => {
    res.json(ouNaoEncontrado(repositorio.buscarPorId(lerId(req))));
  });

  rotas.post('/', (req, res) => {
    const cliente = repositorio.criar(validarCliente(req.body));
    res.status(201).location(`/api/clientes/${cliente.id}`).json(cliente);
  });

  rotas.put('/:id', (req, res) => {
    const id = lerId(req);
    res.json(ouNaoEncontrado(repositorio.atualizar(id, validarCliente(req.body))));
  });

  return rotas;
}
