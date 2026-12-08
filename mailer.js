import nodemailer from "nodemailer";

let enviador;

export async function iniciarEnviador() {
  // Cria uma caixa de e-mail falsa para testes (não precisa de senha real)
  const contaTeste = await nodemailer.createTestAccount();

  enviador = nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    secure: false,
    auth: {
      user: contaTeste.user,
      pass: contaTeste.pass,
    },
  });

  console.log("Conta de teste:", contaTeste.user);
}

export async function enviarEmail(para, assunto, mensagem) {
  const resultado = await enviador.sendMail({
    from: '"Sistema" <nao-responder@sistema.com>',
    to: para,
    subject: assunto,
    text: mensagem,
  });

  // Retorna o link para ver o e-mail no navegador
  return nodemailer.getTestMessageUrl(resultado);
}