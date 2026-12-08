# Fila Assíncrona de E-mails em Node.js

Projeto simples em **Node.js** (sem frameworks) que demonstra como funciona uma **fila assíncrona** para envio de e-mails. Em vez de deixar o usuário esperando o envio terminar antes de responder a requisição, o sistema adiciona o e-mail em uma fila (`array`) e processa os envios em segundo plano, um por vez.

---

## Como funciona na prática

1. O usuário preenche o formulário na página inicial (`index.html`) e clica em **Enviar para fila**.
2. O navegador envia os dados via `POST /emails` usando `fetch` (sem recarregar nem trocar de página).
3. O servidor (`server.js`) coloca o e-mail na fila (`queue.js`) e responde imediatamente com `202 Accepted`.
4. A tela exibe um `alert` de confirmação e limpa os campos do formulário (`form.reset()`).
5. Em segundo plano, a função `processarFila()` pega o primeiro item da fila, chama o `mailer.js` para enviar e atualiza o status (`na_fila` → `enviando` → `enviado` ou `erro`).

---

## Estrutura do projeto

```text
fila_emails/
├── index.html     # Interface web simples (HTML + CSS + JS do formulário)
├── mailer.js      # Configuração e envio de e-mails com Nodemailer
├── queue.js       # Lógica da fila em memória e processamento em segundo plano
├── server.js      # Servidor HTTP e rotas (/, /emails, /status)
├── package.json   # Dependências e configuração de ES Modules ("type": "module")
├── .env           # Variáveis de ambiente (credenciais / configurações locais)
└── .gitignore     # Arquivos e pastas ignorados pelo Git (ex.: node_modules e .env)
```

---

## Como rodar o projeto

1. Entre na pasta do projeto e instale as dependências:

```bash
npm install nodemailer
```

2. Inicie o servidor:

```bash
node server.js
```

3. Acesse `http://localhost:3000` no navegador, preencha os campos e envie.
4. Acompanhe o processamento no terminal e consulte a lista de e-mails em `http://localhost:3000/status`.

---

## Envio de testes com o Ethereal Email (SMTP falso)

Por padrão, este projeto utiliza o **Ethereal Email** (`smtp.ethereal.email`), que é um SMTP falso de teste:

- Ele não envia e-mails reais para a caixa de entrada de outras pessoas na internet.
- Gera automaticamente uma conta temporária de testes ao iniciar o servidor (`nodemailer.createTestAccount()`).
- Aceita qualquer endereço digitado no campo **Para**, simula o envio e disponibiliza um link de prévia (`nodemailer.getTestMessageUrl()`) no terminal para você visualizar o e-mail enviado no navegador.

Isso evita disparos acidentais e permite testar o comportamento da fila com segurança.

---

## Como enviar e-mails verdadeiros (SMTP real)

Se você quiser que o e-mail chegue de verdade a uma caixa de entrada real (por exemplo, o seu Gmail), será necessário:

1. Alterar o *transporter* no `mailer.js` para apontar para o servidor SMTP real do seu provedor (em vez de usar `nodemailer.createTestAccount()` e `smtp.ethereal.email`).
2. Guardar e-mail e senha em variáveis de ambiente no arquivo `.env`.
3. Garantir que o `.env` esteja listado no `.gitignore` para não expor senhas ou tokens caso você suba o projeto para o GitHub.

### Exemplo de `.env` (não versionado)

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=seu-email@gmail.com
SMTP_PASS=sua-senha-de-app-aqui
```

> **Dica:** Em contas com verificação em duas etapas (como o Gmail), utilize uma **Senha de App** em vez da senha normal da conta, e respeite os limites de envio do provedor para não ter o envio bloqueado.

### Exemplo de `.gitignore`

```gitignore
node_modules/
.env
```

---

## Rotas disponíveis

- `GET /` — Exibe o formulário HTML para enfileirar e-mails.
- `POST /emails` — Recebe `to`, `subject` e `text`, adiciona na fila e retorna `202`.
- `GET /status` — Retorna em JSON o histórico de e-mails, status atual e link de prévia (quando usado com Ethereal).