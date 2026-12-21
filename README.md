# Teste Fullstack: Aplicativo de Gerenciamento de Clientes

## Descrição:

Neste desafio, você deverá desenvolver um aplicativo fullstack que permita aos usuários visualizar e criar clientes. O aplicativo consiste em duas partes: o frontend e o backend. O frontend será responsável pela interface do usuário e a comunicação com a API. O backend será responsável pelo armazenamento e gerenciamento dos dados dos clientes.

## Requisitos do Frontend:

1. Exibir uma listagem de clientes contendo todas as informações conforme o layout fornecido.
2. Permitir a criação de um novo cliente através de um formulário.
3. Na tela de edição, fornecer alertas para o usuário em caso de dados inválidos.
4. Realizar validação de CPF e telefone na tela de edição para garantir dados corretos e consistentes.
5. Comunicar-se com a API para obter os dados dos clientes cadastrados.

## Requisitos do Backend:

Criar uma API que ofereça endpoints para:

1. Obter a listagem de clientes cadastrados.
2. Cadastrar um novo cliente com informações válidas.
3. Atualizar informações de cliente existente.
4. Armazenar os dados do cliente de forma persistente, com sugestão de uso do SQLite para essa finalidade.

## Requisitos de Qualidade de Código:

Escreva um código limpo, legível e bem organizado.
Adote boas práticas de desenvolvimento e arquitetura.

## Itens Desejáveis (opcional):

- Testes unitários
- Bibliotecas ou frameworks adicionais

## Telas:

- [Tela Inicial](https://test-frontend-uolpp.web.app/assets/images/tela-inicial.jpg)
- [Tela de Edição](https://test-frontend-uolpp.web.app/assets/images/tela-edicao.jpg)

## Instruções Finais:

Após concluir o desafio, crie um pull request neste repositório com duas pastas separadas: uma contendo o projeto frontend e outra com o projeto backend, para que possamos avaliar seu trabalho. Boa sorte!

---

# Solução

API em Node.js com Express e SQLite, e interface em React com Vite.

Demonstração: https://alexandresouzadev.github.io/test-fullstack/

O GitHub Pages só hospeda arquivos estáticos, então a demonstração não usa a API: os dados ficam no navegador de quem acessa. Ela também não leva a marca do layout, por ser uma página pública. Para ver o projeto completo, rode as duas partes como explicado abaixo.

## Como rodar

Precisa do Node.js 22.22 ou mais novo.

Em um terminal, o backend:

```bash
cd backend
npm install
npm run seed   # opcional: cria 4 clientes de exemplo
npm start      # http://127.0.0.1:3001/api/clientes
```

Em outro terminal, o frontend:

```bash
cd frontend
npm install
npm run dev    # http://localhost:5173
```

O banco é criado sozinho em `backend/clientes.sqlite`. Para começar do zero, pare a API e apague os arquivos `clientes.sqlite*`.

## Testes

Rode `npm test` dentro de `backend` e dentro de `frontend`.

## API

| Método | Rota                | O que faz                 | Respostas          |
| ------ | ------------------- | ------------------------- | ------------------ |
| GET    | `/api/clientes`     | Lista em ordem alfabética | 200                |
| GET    | `/api/clientes/:id` | Busca um cliente          | 200, 404           |
| POST   | `/api/clientes`     | Cadastra                  | 201, 409, 422      |
| PUT    | `/api/clientes/:id` | Atualiza todos os campos  | 200, 404, 409, 422 |

Corpo do POST e do PUT:

```json
{
  "nome": "Ana Souza",
  "email": "ana.souza@example.com",
  "cpf": "123.456.789-09",
  "telefone": "(11) 99998-8745",
  "status": "ativo"
}
```

O status pode ser `ativo`, `inativo`, `aguardando_ativacao` ou `desativado`. CPF e telefone podem ir com ou sem máscara; a API guarda e devolve só os números.

Os erros vêm com uma mensagem geral e, quando for o caso, uma por campo:

```json
{
  "mensagem": "Alguns campos precisam de correção.",
  "campos": { "cpf": "CPF inválido. Confira os números." }
}
```

## Decisões

- **Validação nos dois lados.** O frontend avisa na hora e o backend decide. As regras se repetem porque os projetos são independentes.
- **CPF** é conferido pelos dígitos verificadores. Os números que aparecem no layout, como 123.456.789-00, não passam nessa conta.
- **Telefone** precisa de um DDD que existe e do formato atual: celular com 9 dígitos ou fixo com 8 começando de 2 a 5. Por isso o (11) 9998-8745 do layout também é recusado.
- **CPF e e-mail únicos** são garantidos pelo banco, então dois cadastros ao mesmo tempo não criam repetidos.
- **Sem login.** O desafio não pede, então a API só aceita conexões da própria máquina. Antes de publicar, precisaria de autenticação.
- **Cores do layout.** O laranja dos botões foi mantido, mas o contraste com o branco (2,4:1) fica abaixo do mínimo de acessibilidade, que é 4,5:1.

## Organização

```
backend/src
  clientes/    rotas, validação e acesso ao banco
  database/    conexão, tabela e dados de exemplo
  app.js       monta o Express e trata os erros
frontend/src
  api/         chamadas ao backend e modo demonstração
  clientes/    regras e formatação, sem React
  components/  formulário, campos e item da lista
  hooks/       busca de dados
  pages/       uma por tela
```
