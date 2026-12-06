// Gera os ícones de public/ a partir de SVG: "s!" em azul-noite com o "!" em
// coral, sobre um quadrado creme de cantos arredondados; no 16px, só o "s".
//
// A Baloo 2 não está instalada no sistema de quem roda o script, e um favicon
// SVG não carrega fonte da web: a pilha cai para uma sans arredondada do
// sistema, que é o mais perto do wordmark sem desenhar os glifos à mão.
//
// Uso: node infra/scripts/generate-icons.mjs
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const FONT = "'Arial Rounded MT Bold', ui-rounded, 'Nunito Sans', sans-serif";

function svg({ size, withBang, radius }) {
  const fontSize = withBang ? size * 0.62 : size * 0.86;
  const baseline = withBang ? size * 0.7 : size * 0.74;
  const text = withBang
    ? `<tspan fill="#1E1B4B">s</tspan><tspan fill="#FF6B4A">!</tspan>`
    : `<tspan fill="#1E1B4B">s</tspan>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="#FFF4EE"/><text x="50%" y="${baseline}" text-anchor="middle" font-family="${FONT}" font-weight="800" font-size="${fontSize}">${text}</text></svg>`;
}

async function png(size, withBang, radius = size * 0.22) {
  return await sharp(Buffer.from(svg({ size, withBang, radius })))
    .png()
    .toBuffer();
}

// ICO com entradas PNG (aceito por todos os navegadores atuais).
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);

  let offset = 6 + images.length * 16;
  const entries = images.map(({ size, data }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    return entry;
  });

  return Buffer.concat([
    header,
    ...entries,
    ...images.map((image) => image.data),
  ]);
}

writeFileSync("public/icon.svg", svg({ size: 64, withBang: true, radius: 14 }));

writeFileSync(
  "public/favicon.ico",
  ico([
    { size: 16, data: await png(16, false, 3) },
    { size: 32, data: await png(32, true) },
    { size: 48, data: await png(48, true) },
  ]),
);

// Sem cantos no ícone da tela inicial: o iOS arredonda por conta própria.
writeFileSync("public/apple-touch-icon.png", await png(180, true, 0));
