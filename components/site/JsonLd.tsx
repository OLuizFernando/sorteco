import Head from "next/head";
import { serializeJsonLd } from "utils/serializeJsonLd";

// Dados estruturados (schema.org) no `<head>`. É bloco de dados, não script:
// o navegador não executa, e a CSP sem `'unsafe-inline'` não o bloqueia
// (`tests/integration/infra/headers.test.ts` confere).
export default function JsonLd({ blocks }: { blocks: object[] }) {
  return (
    <Head>
      {blocks.map((block, index) => (
        <script
          key={`json-ld-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(block) }}
        />
      ))}
    </Head>
  );
}
