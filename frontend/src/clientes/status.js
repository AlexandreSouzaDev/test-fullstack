export const STATUS = [
  { valor: 'ativo', rotulo: 'Ativo' },
  { valor: 'inativo', rotulo: 'Inativo' },
  { valor: 'aguardando_ativacao', rotulo: 'Aguardando ativação' },
  { valor: 'desativado', rotulo: 'Desativado' },
];

export const rotuloDoStatus = (valor) => STATUS.find((s) => s.valor === valor)?.rotulo ?? valor;
