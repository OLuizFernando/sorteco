import { useState } from "react";
import { Copy, Check, WhatsappLogo } from "@phosphor-icons/react";
import { buttonClasses } from "components/Button";
import shareMessages from "utils/shareMessages";

type Message = { id: string; title: string; text: string };

type Props = {
  eventName: string;
  link: string;
  drawn: boolean;
  pendingNames: string[];
};

// "Amigo secreto da firma" → "da firma", para a mensagem não repetir
// "O amigo secreto Amigo secreto da firma".
function inviteName(eventName: string) {
  const stripped = eventName.replace(/^amigo\s+secreto\s*/i, "").trim();
  return stripped || eventName;
}

function MessageCard({ message }: { message: Message }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <li className="rounded-field bg-cream/70 p-4">
      <h3 className="text-lg font-bold">{message.title}</h3>
      <p className="mt-1.5 text-[15px] break-words text-navy-muted">
        {message.text}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <a
          href={shareMessages.whatsappUrl(message.text)}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses({ variant: "primary" })}
        >
          <WhatsappLogo />
          WhatsApp
        </a>
        <button
          type="button"
          onClick={handleCopy}
          className={buttonClasses({ variant: "secondary" })}
        >
          {copied ? <Check /> : <Copy />}
          <span aria-live="polite">
            {copied ? "Copiada!" : "Copiar mensagem"}
          </span>
        </button>
      </div>
    </li>
  );
}

export default function ShareMessages({
  eventName,
  link,
  drawn,
  pendingNames,
}: Props) {
  const messages: Message[] = [
    {
      id: "convite",
      title: "Convite",
      text: shareMessages.invite(inviteName(eventName), link),
    },
  ];

  if (drawn) {
    messages.push({
      id: "sorteio",
      title: "Sorteio feito",
      text: shareMessages.drawn(link),
    });

    if (pendingNames.length > 0) {
      messages.push({
        id: "lembrete",
        title: "Cobrar quem ainda não viu",
        text: shareMessages.reminder(pendingNames, link),
      });
    }
  }

  return (
    <section
      aria-labelledby="mensagens"
      className="rounded-card bg-white p-5 shadow-soft sm:p-6"
    >
      <h2 id="mensagens" className="text-2xl font-bold">
        Mensagens prontas
      </h2>
      <p className="mt-1 text-navy-muted">
        Mande no grupo da turma ou para cada pessoa.
      </p>
      <ul className="mt-4 space-y-3">
        {messages.map((message) => (
          <MessageCard key={message.id} message={message} />
        ))}
      </ul>
    </section>
  );
}
