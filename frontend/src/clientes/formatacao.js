export const soNumeros = (texto) => texto.replace(/\D/g, '');

/** Formata enquanto a pessoa digita: 123.456.789-09 */
export function formatarCpf(texto) {
  const n = soNumeros(texto).slice(0, 11);
  let cpf = n.slice(0, 3);
  if (n.length > 3) cpf += `.${n.slice(3, 6)}`;
  if (n.length > 6) cpf += `.${n.slice(6, 9)}`;
  if (n.length > 9) cpf += `-${n.slice(9)}`;
  return cpf;
}

/** Formata enquanto a pessoa digita: (11) 3998-8745 ou (11) 99998-8745 */
export function formatarTelefone(texto) {
  // Quem cola "+55 11 99998-8745" não precisa apagar o código do país.
  const n = soNumeros(texto.replace(/^\s*\+55/, '')).slice(0, 11);
  if (n.length === 0) return '';
  if (n.length <= 2) return `(${n}`;

  const ddd = `(${n.slice(0, 2)}) `;
  const numero = n.slice(2);
  if (numero.length <= 4) return ddd + numero;

  const corte = numero.length - 4 > 4 ? 5 : 4;
  return `${ddd}${numero.slice(0, corte)}-${numero.slice(corte)}`;
}
