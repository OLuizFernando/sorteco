// O `<` vira escape antes de entrar no HTML. Um `</script>` dentro de uma
// string do JSON fecharia a tag mais cedo e o resto do bloco viraria markup,
// que é o caminho clássico de injeção em JSON-LD. Hoje nenhuma string tem `<`,
// mas a copy é editada por gente e o escape custa uma linha.
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
