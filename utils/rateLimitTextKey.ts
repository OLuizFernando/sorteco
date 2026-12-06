// A forma de um texto (e-mail, código) usado como chave de limite de taxa.
//
// O banco acha a conta por `LOWER(email)`, e o `LOWER` do Postgres não baixa
// tudo igual ao `toLowerCase` do JS: `İ` (U+0130) vira `i` mais um ponto
// combinante no JS e pode virar `i` simples no banco. Sem dobrar as duas
// formas para a mesma chave, cada escrita do mesmo e-mail ganharia um balde de
// tentativas próprio, e o limite por e-mail se multiplicaria por 2^k (k letras
// "i"). Aqui a chave é a forma mais dobrada: compatibilidade (NFKD), sem
// marcas combinantes, em minúsculas. Dois e-mails diferentes que só diferem
// por acento passam a dividir o balde, o que só deixa o limite mais estrito.
export function rateLimitTextKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
}
