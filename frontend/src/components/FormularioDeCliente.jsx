import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { formatarCpf, formatarTelefone, soNumeros } from '../clientes/formatacao.js';
import { CAMPOS, validarCampo, validarCliente } from '../clientes/validacao.js';
import { CampoStatus } from './CampoStatus.jsx';
import { CampoTexto } from './CampoTexto.jsx';

const VAZIO = { nome: '', email: '', cpf: '', telefone: '', status: '' };

const paraFormulario = ({ nome, email, cpf, telefone, status }) => ({
  nome,
  email,
  cpf: formatarCpf(cpf),
  telefone: formatarTelefone(telefone),
  status,
});

const paraApi = (valores) => ({
  nome: valores.nome.trim(),
  email: valores.email.trim(),
  cpf: soNumeros(valores.cpf),
  telefone: soNumeros(valores.telefone),
  status: valores.status,
});

/** Usado para criar e para editar. `aoSalvar(dados)` deve lançar ErroDaApi se a API recusar. */
export function FormularioDeCliente({ cliente, textoDoBotao, aoSalvar }) {
  const [valores, setValores] = useState(() => (cliente ? paraFormulario(cliente) : VAZIO));
  const [erros, setErros] = useState({});
  const [alerta, setAlerta] = useState('');
  const [salvando, setSalvando] = useState(false);
  const formulario = useRef(null);

  const definirErro = (campo, erro) => setErros((atuais) => ({ ...atuais, [campo]: erro }));

  function mudar(campo, valor) {
    setValores((atuais) => ({ ...atuais, [campo]: valor }));
    // Se o campo já estava com erro, o aviso some assim que o valor fica certo.
    if (erros[campo]) definirErro(campo, validarCampo(campo, valor));
  }

  function sair(campo) {
    // Só passar por um campo vazio não é erro ainda; isso é cobrado ao enviar.
    if (valores[campo] && !erros[campo]) definirErro(campo, validarCampo(campo, valores[campo]));
  }

  function mostrarErros(novosErros, mensagem) {
    setErros(novosErros);
    setAlerta(mensagem);
    const primeiro = CAMPOS.find((campo) => novosErros[campo]);
    if (primeiro) formulario.current.elements[primeiro].focus();
  }

  async function enviar(evento) {
    evento.preventDefault();
    if (salvando) return;

    const encontrados = validarCliente(valores);
    if (Object.keys(encontrados).length > 0) {
      mostrarErros(encontrados, 'Confira os campos destacados.');
      return;
    }

    setAlerta('');
    setSalvando(true);
    try {
      await aoSalvar(paraApi(valores));
    } catch (erro) {
      mostrarErros(erro.campos ?? {}, erro.message);
      setSalvando(false);
    }
  }

  const props = (nome) => ({ nome, valor: valores[nome], erro: erros[nome], aoMudar: mudar, aoSair: sair });

  return (
    <form ref={formulario} className="formulario" onSubmit={enviar} noValidate>
      <div role="alert">{alerta && <p className="aviso aviso-erro">{alerta}</p>}</div>

      <CampoTexto {...props('nome')} rotulo="Nome" type="text" />
      <CampoTexto {...props('email')} rotulo="E-mail" type="email" />
      <CampoTexto {...props('cpf')} rotulo="CPF" type="text" inputMode="numeric" formatar={formatarCpf} />
      <CampoTexto {...props('telefone')} rotulo="Telefone" type="tel" formatar={formatarTelefone} />
      <CampoStatus {...props('status')} />

      <div className="formulario-acoes">
        <button type="submit" className="botao botao-cheio" aria-disabled={salvando || undefined}>
          {salvando ? 'Salvando…' : textoDoBotao}
        </button>
        <Link to="/" className="botao">
          Voltar
        </Link>
      </div>
    </form>
  );
}
