import crypto from "node:crypto";

export type DrawPair = { giverId: string; receiverId: string };

// Embaralha (Fisher-Yates) e liga cada pessoa à seguinte, e a última à
// primeira: um ciclo único, em que ninguém tira a si mesmo e ninguém forma um
// par fechado com quem o tirou (com 4 ou mais pessoas).
//
// `randomInt` é injetável só para os testes reproduzirem um resultado; em uso
// real é o `crypto.randomInt`, e não `Math.random`.
export function buildCycle(
  ids: string[],
  randomInt: (max: number) => number = crypto.randomInt,
): DrawPair[] {
  if (ids.length < 3) {
    throw new Error("O sorteio precisa de pelo menos 3 participantes.");
  }

  const shuffled = [...ids];

  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapWith = randomInt(index + 1);
    [shuffled[index], shuffled[swapWith]] = [
      shuffled[swapWith],
      shuffled[index],
    ];
  }

  return shuffled.map((giverId, index) => ({
    giverId,
    receiverId: shuffled[(index + 1) % shuffled.length],
  }));
}
