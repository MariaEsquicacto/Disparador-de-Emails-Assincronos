import { enviarEmail } from "./mailer.js";

const fila = []; 
const historico = []; 
let ocupada = false; 
let proximoId = 1;

export function adicionarNaFila(para, assunto, mensagem) {
  const email = {
    id: proximoId++,
    para,
    assunto,
    mensagem,
    status: "na_fila", // na_fila -> enviando -> enviado
    linkPrevia: null,
  };

  fila.push(email);
  historico.push(email);

  processarFila();

  return email;
}

export function listarEmails() {
  return historico;
}

async function processarFila() {
 
  if (ocupada || fila.length === 0) {
    return;
  }

  ocupada = true;
  const email = fila.shift(); 
  email.status = "enviando";
  console.log(`Enviando e-mail #${email.id} para ${email.para}...`);

  try {
    const link = await enviarEmail(email.para, email.assunto, email.mensagem);
    email.status = "enviado";
    email.linkPrevia = link;
    console.log(`E-mail #${email.id} enviado! Ver em: ${link}`);
  } catch (erro) {
    email.status = "erro";
    console.log(`Erro ao enviar e-mail #${email.id}:`, erro.message);
  }

  ocupada = false;

  
  processarFila();
}