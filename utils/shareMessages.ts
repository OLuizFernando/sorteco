// As mensagens prontas que o anfitrião manda pelo WhatsApp ou copia. O único
// e-mail do Sorteco é o do login: falar com os participantes é com ele.

function invite(eventName: string, link: string) {
  return `Psiu! O amigo secreto ${eventName} já tem lista. Entre, escolha seu nome e marque do que você gosta: ${link}`;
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
  invite,
  drawn,
  reminder,
  whatsappUrl,
};

export default shareMessages;
