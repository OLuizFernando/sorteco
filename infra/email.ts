import nodemailer from "nodemailer";
import { ServiceError } from "infra/errors";

// SMTP genérico de propósito: em produção o host é o da Resend, em
// desenvolvimento é o Mailcatcher do Docker Compose. Trocar de provedor é
// trocar variáveis de ambiente, não código.
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SMTP_HOST,
  port: Number(process.env.EMAIL_SMTP_PORT),
  auth: {
    user: process.env.EMAIL_SMTP_USER,
    pass: process.env.EMAIL_SMTP_PASSWORD,
  },
  secure: process.env.NODE_ENV === "production",
});

// O padrão já é o remetente de produção, no domínio verificado na Resend
// (`sorteco.com.br`, ver docs/deploy.md). EMAIL_FROM é opcional: só troca o
// remetente sem mexer no código.
const FROM = process.env.EMAIL_FROM || "Sorteco <entrar@sorteco.com.br>";

type MailOptions = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

async function send(mailOptions: MailOptions) {
  try {
    await transporter.sendMail({ from: FROM, ...mailOptions });
  } catch (error) {
    throw new ServiceError({
      message: "Não foi possível enviar o e-mail.",
      action: "Verifique se o serviço de e-mail está disponível.",
      cause: error,
      // Sem `context`: as opções carregam o e-mail do destinatário, que é PII e
      // não pode ir para o log.
    });
  }
}

// O logo é texto, como no site: `sorteco` em azul-noite e `!` em coral. Baloo 2
// raramente está instalada no leitor de e-mail, então a pilha cai para uma sans
// arredondada do sistema.
function wordmarkHtml() {
  return `<span style="font-family:'Baloo 2',ui-rounded,'Arial Rounded MT Bold',Arial,sans-serif;font-weight:800;font-size:28px;color:#1E1B4B;letter-spacing:-0.5px;">sorteco<span style="color:#FF6B4A;">!</span></span>`;
}

const email = {
  send,
  wordmarkHtml,
};

export default email;
