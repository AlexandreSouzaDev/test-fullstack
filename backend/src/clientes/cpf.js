function calcularDigito(numeros) {
  const pesoInicial = numeros.length + 1;
  const soma = numeros.reduce((total, numero, i) => total + numero * (pesoInicial - i), 0);
  const resto = (soma * 10) % 11;
  return resto === 10 ? 0 : resto;
}

/** Recebe o CPF só com números e confere os dois dígitos verificadores. */
export function cpfValido(cpf) {
  if (!/^\d{11}$/.test(cpf)) return false;
  // 111.111.111-11 e parecidos passam na conta, mas não existem.
  if (/^(\d)\1{10}$/.test(cpf)) return false;

  const numeros = [...cpf].map(Number);
  return (
    calcularDigito(numeros.slice(0, 9)) === numeros[9] &&
    calcularDigito(numeros.slice(0, 10)) === numeros[10]
  );
}
