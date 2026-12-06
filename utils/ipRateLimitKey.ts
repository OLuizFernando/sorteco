import { isIPv4, isIPv6 } from "node:net";

// A chave de IP dos limites de taxa. IPv4 conta pelo endereço. IPv6 conta pelo
// prefixo /64: é o bloco que um provedor entrega a cada cliente, e quem tem um
// usa um endereço novo por requisição sem esforço nenhum. Contado pelo
// endereço inteiro, o limite por IP não seguraria ninguém que fale IPv6.
//
// O que não for um IP reconhecível volta como veio: a chave continua sendo
// uma chave, e o limite continua valendo para ela.
export function ipRateLimitKey(ip: string): string {
  const withoutZone = ip.split("%")[0];

  if (isIPv4(withoutZone) || !isIPv6(withoutZone)) {
    return ip;
  }

  const mappedIPv4 = withoutZone.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);

  if (mappedIPv4 && isIPv4(mappedIPv4[1])) {
    return mappedIPv4[1];
  }

  return `${expandIPv6(withoutZone).slice(0, 4).join(":")}::/64`;
}

// Os oito grupos, sem zeros à esquerda e em minúsculas. Um IPv4 embutido no
// fim (`::1.2.3.4`) só ocupa os dois últimos grupos, que o /64 descarta.
function expandIPv6(ip: string): string[] {
  const [head, tail] = ip.toLowerCase().split("::");
  const headGroups = head ? head.split(":") : [];
  const tailGroups = tail === undefined ? [] : tail ? tail.split(":") : [];
  const tailWidth = tailGroups.reduce(
    (width, group) => width + (group.includes(".") ? 2 : 1),
    0,
  );
  const missing = tail === undefined ? 0 : 8 - headGroups.length - tailWidth;

  return [...headGroups, ...Array(missing).fill("0"), ...tailGroups].map(
    (group) => (group.includes(".") ? group : parseInt(group, 16).toString(16)),
  );
}
