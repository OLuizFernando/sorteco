import Head from "next/head";

type SocialMetaProps = {
  title: string;
  description: string;
  // Endereços absolutos: o robô que monta a prévia (WhatsApp, Telegram,
  // iMessage...) não resolve caminho relativo.
  url: string;
  image: string;
  imageAlt: string;
};

// A prévia do link quando ele é colado numa conversa (Open Graph + cartão
// grande do X/Twitter). As imagens são 1200×630, desenhadas em
// `components/og/`.
export default function SocialMeta({
  title,
  description,
  url,
  image,
  imageAlt,
}: SocialMetaProps) {
  return (
    <Head>
      <meta property="og:type" content="website" key="og:type" />
      <meta property="og:site_name" content="Sorteco" key="og:site_name" />
      <meta property="og:locale" content="pt_BR" key="og:locale" />
      <meta property="og:title" content={title} key="og:title" />
      <meta
        property="og:description"
        content={description}
        key="og:description"
      />
      <meta property="og:url" content={url} key="og:url" />
      <meta property="og:image" content={image} key="og:image" />
      <meta property="og:image:type" content="image/png" key="og:image:type" />
      <meta property="og:image:width" content="1200" key="og:image:width" />
      <meta property="og:image:height" content="630" key="og:image:height" />
      <meta property="og:image:alt" content={imageAlt} key="og:image:alt" />
      <meta
        name="twitter:card"
        content="summary_large_image"
        key="twitter:card"
      />
    </Head>
  );
}
