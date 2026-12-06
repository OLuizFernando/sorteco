import { isDecember } from "utils/dates";

// O checkbox da entrada do participante. A tela põe `name` em negrito entre
// `before` e `after`. Em dezembro (pela data da troca, não pelo dia de hoje)
// o texto jura pelo Papai Noel; no resto do ano, não.
export function confirmationText(name: string, exchangeDate: string) {
  if (isDecember(exchangeDate)) {
    return {
      before: "Juro pelo Papai Noel que sou ",
      name,
      after: ", e não um curioso espiando o amigo secreto dos outros.",
    };
  }

  return {
    before: "Sou ",
    name,
    after: " de verdade, e não um curioso espiando o amigo secreto dos outros.",
  };
}
