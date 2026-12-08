import http from "node:http";
import fs from "node:fs/promises";
import { iniciarEnviador } from "./mailer.js";
import { adicionarNaFila, listarEmails } from "./queue.js";

const servidor = http.createServer(async (req, resp) => {
  
  if (req.method === "GET" && req.url === "/") {
    const html = await fs.readFile("index.html", "utf-8");
    resp.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    resp.end(html);
    return;
  }

 
  if (req.method === "GET" && req.url === "/status") {
    resp.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    resp.end(JSON.stringify(listarEmails(), null, 2));
    return;
  }


  if (req.method === "POST" && req.url === "/emails") {
    let corpo = "";
    req.on("data", (parte) => {
      corpo += parte;
    });

    req.on("end", () => {
      const dados = new URLSearchParams(corpo);
      const para = dados.get("to");
      const assunto = dados.get("subject");
      const mensagem = dados.get("text");

      if (!para || !assunto || !mensagem) {
        resp.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
        resp.end(JSON.stringify({ erro: "Preencha todos os campos." }));
        return;
      }

      const item = adicionarNaFila(para, assunto, mensagem);

      
      resp.writeHead(202, { "Content-Type": "application/json; charset=utf-8" });
      resp.end(JSON.stringify({ mensagem: "E-mail enviado para a fila!", id: item.id }));
    });
    return;
  }

  resp.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  resp.end("Página não encontrada");
});

await iniciarEnviador();
servidor.listen(3000, () => {
  console.log("Servidor rodando em http://localhost:3000");
});