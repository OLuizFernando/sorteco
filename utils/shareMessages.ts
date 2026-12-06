// As mensagens prontas que o anfitrião manda pelo WhatsApp ou copia. O único
// e-mail do Sorteco é o do login: falar com os participantes é com ele.

function invite(eventName: string, link: string) {
  return `Psiu! O amigo secreto ${inviteEventName(eventName)} já tem lista. Entre, escolha seu nome e marque do que você gosta: ${link}`;
}

// Como o nome do evento entra em "O amigo secreto ___ já tem lista".
// "Amigo secreto da firma" vira "da firma" (sem repetir); um nome que já
// começa com da/do/de/das/dos entra direto, com a preposição minúscula; o
// resto vai entre aspas, porque "da" ou "do" depende de um gênero que não dá
// para adivinhar ("Família 2026", "Natal").
function inviteEventName(eventName: string) {
  const name = eventName.trim();
  const withoutPrefix = name.replace(/^amigo\s+secreto\s+/i, "").trim() || name;
  const preposition = withoutPrefix.match(/^(da|do|de|das|dos)\s+/i);

  if (preposition) {
    return `${preposition[1].toLowerCase()} ${withoutPrefix.slice(preposition[0].length)}`;
  }

  return `"${withoutPrefix}"`;
}

function drawn(link: string) {
  return `Saiu o sorteio! Entre, escolha seu nome e descubra quem você tirou: ${link}`;
}

function joinNames(names: string[]) {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} e ${names[names.length - 1]}`;
}

function reminder(names: string[], link: string) {
  if (names.length === 1) {
    return `${names[0]} ainda não viu quem tirou! ${link}`;
  }

  return `${joinNames(names)} ainda não viram quem tiraram! ${link}`;
}

// Sem número: o WhatsApp abre a lista de conversas para o anfitrião escolher
// o grupo.
function whatsappUrl(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

const shareMessages = {
  inviteEventName,
  invite,
  drawn,
  reminder,
  whatsappUrl,
};

export default shareMessages;
