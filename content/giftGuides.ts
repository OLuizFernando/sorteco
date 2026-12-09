// Os guias de "Ideias de presente", um por categoria do catálogo
// (`models/catalog.ts`). A lista de ideias de cada página sai do catálogo; o
// que mora aqui é o que o catálogo não sabe dizer: para quem é a página, um
// começo de conversa e uma dica de quem já comprou presente para esse tipo de
// pessoa.
//
// Escrito à mão, um por um, de propósito: página gerada só trocando o nome da
// categoria num texto igual é o que o Google chama de conteúdo raso, e derruba
// o site inteiro junto. Categoria nova no catálogo pede um guia novo aqui (o
// teste `tests/integration/pages/gift-ideas.test.ts` cobra).
//
// Tom: o da marca (docs/identidade-visual.md). Leve nos começos, claro nas
// dicas, sem emoji e sem prometer preço ou loja.

export type GiftGuide = {
  // O mesmo slug da categoria no catálogo; vira `/ideias-de-presente/{slug}`.
  slug: string;
  // Completa "Presente de amigo secreto para ...": é o título da página e o
  // termo que a pessoa digita na busca.
  audience: string;
  // A meta description, escrita à mão: gerada a partir dos rótulos do
  // catálogo ela sairia com maiúscula no meio da frase e igual em todas.
  description: string;
  intro: string;
  tip: string;
  // Slugs de outros guias, para os links "Veja também".
  related: string[];
};

// Muda à mão quando o texto dos guias mudar: vai para o `lastmod` do sitemap.
export const GIFT_GUIDES_UPDATED = "2026-12-08";

export const GIFT_GUIDES: GiftGuide[] = [
  {
    slug: "esportes",
    description:
      "Ideias de presente de amigo secreto para quem gosta de esporte: corrida, academia, futebol, ciclismo, yoga, beach tennis e camisas de time.",
    audience: "quem gosta de esporte",
    intro:
      "Corredor, rato de academia, jogador da pelada de quinta ou torcedor de sofá: quem gosta de esporte costuma ter um time, uma modalidade e uma lista mental do que falta no equipamento. O segredo é descobrir qual.",
    tip: "Antes de comprar roupa ou calçado esportivo, confirme o tamanho. E camisa de time só se você tiver certeza do time: errar aqui não é gafe, é provocação.",
    related: ["aventura", "roupas", "calcados", "tecnologia"],
  },
  {
    slug: "aventura",
    description:
      "Ideias de presente de amigo secreto para quem gosta de aventura: trilha, camping, pesca, escalada, praia, mergulho e observação da natureza.",
    audience: "quem gosta de aventura",
    intro:
      "Tem gente que conta os dias até a próxima trilha, o próximo camping ou a próxima pescaria. Para essa turma, presente bom é o que vai junto na mochila.",
    tip: "Equipamento de aventura tem detalhes que só quem pratica conhece. Na dúvida, vá de item que todo mundo usa, como lanterna de cabeça, garrafa térmica ou canivete, em vez de algo técnico demais.",
    related: ["viagem", "esportes", "experiencias", "fotografia"],
  },
  {
    slug: "comidas",
    description:
      "Ideias de presente de amigo secreto para quem gosta de comer: chocolate, queijos, petiscos, churrasco, temperos, doces e café da manhã.",
    audience: "quem gosta de comer",
    intro:
      "Presente de comer nunca sobra na prateleira. Chocolate, queijo, doce regional, tempero do mundo: o difícil é só escolher o que a pessoa ama de verdade.",
    tip: "Restrição alimentar muda tudo. Vale saber se a pessoa é vegana, tem intolerância à lactose ou alergia antes de montar uma cesta. No Sorteco, isso costuma ir nas observações do perfil.",
    related: ["bebidas", "cozinhar", "experiencias", "casa"],
  },
  {
    slug: "bebidas",
    description:
      "Ideias de presente de amigo secreto para quem gosta de café, chá, chimarrão, vinho, cerveja artesanal e drinks, com acessórios que erram menos.",
    audience: "quem gosta de café, vinho e cerveja",
    intro:
      "Do café coado de manhã ao vinho do fim de semana, cada pessoa tem a sua bebida. Quando você sabe qual é, o presente praticamente se escolhe sozinho.",
    tip: "Quem gosta de café ou vinho costuma ter preferências bem definidas. Um acessório, como moedor, prensa francesa, taças ou saca-rolhas, erra menos do que adivinhar o rótulo favorito.",
    related: ["comidas", "cozinhar", "casa", "experiencias"],
  },
  {
    slug: "cozinhar",
    description:
      "Ideias de presente de amigo secreto para quem gosta de cozinhar: utensílios, confeitaria, pães de fermentação natural, livros e cursos.",
    audience: "quem gosta de cozinhar",
    intro:
      "Quem cozinha por prazer vive descobrindo que falta alguma coisa na cozinha: uma faca melhor, uma forma diferente, um livro de receitas novo para testar no domingo.",
    tip: "Pergunte, ou descubra, o que a pessoa mais cozinha. Quem faz pão quer banneton e fermento natural; quem faz doce quer bico de confeitar. Utensílio genérico costuma ir para o fundo da gaveta.",
    related: ["comidas", "bebidas", "casa", "experiencias"],
  },
  {
    slug: "leitura",
    description:
      "Ideias de presente de amigo secreto para quem gosta de ler: fantasia, suspense, romance, quadrinhos, mangá, não ficção e acessórios de leitura.",
    audience: "quem gosta de ler",
    intro:
      "Livro é um dos presentes mais clássicos do amigo secreto, e também um dos mais fáceis de errar. Quem lê muito tem gênero favorito, autor preferido e, quase sempre, uma pilha de livros esperando na estante.",
    tip: "Descubra o gênero antes do título: fantasia, suspense, romance de época, mangá. E fuja dos best-sellers do momento, que quem gosta de ler provavelmente já leu. Acessórios de leitura são uma boa saída quando bate a dúvida.",
    related: ["papelaria", "cultura-pop", "jogos", "arte"],
  },
  {
    slug: "musica",
    description:
      "Ideias de presente de amigo secreto para quem gosta de música: gêneros, K-pop, instrumentos, vinil, fones, caixas de som e ingressos de show.",
    audience: "quem gosta de música",
    intro:
      "Música é identidade. O fã de sertanejo, a fã de K-pop e o colecionador de vinil querem presentes completamente diferentes, mesmo que todos digam só que gostam de música.",
    tip: "Saber o estilo ou o artista favorito muda o presente. Se a pessoa toca algum instrumento, acessórios como cordas, palhetas ou um suporte costumam ser muito bem-vindos.",
    related: ["cultura-pop", "tecnologia", "experiencias", "colecionaveis"],
  },
  {
    slug: "jogos",
    description:
      "Ideias de presente de amigo secreto para gamers e fãs de jogos: PlayStation, Xbox, Nintendo, PC, jogos de tabuleiro, cartas, RPG e xadrez.",
    audience: "quem gosta de jogos e games",
    intro:
      "Gamer de console, jogador de PC, viciado em jogo de tabuleiro ou mestre de RPG: o mundo dos jogos é grande, e cada um tem a sua plataforma favorita.",
    tip: "Antes de comprar um jogo, confirme a plataforma (PlayStation, Xbox, Switch ou PC). Cartão de presente da loja do console é uma saída segura quando você não sabe o que a pessoa já tem.",
    related: ["tecnologia", "cultura-pop", "colecionaveis", "leitura"],
  },
  {
    slug: "cultura-pop",
    description:
      "Ideias de presente de amigo secreto para fãs de filmes, séries, anime, super-heróis, Harry Potter, Star Wars e noite de cinema em casa.",
    audience: "fãs de filmes, séries e anime",
    intro:
      "Tem gente que sabe de cor as falas de Harry Potter, maratona dorama no fim de semana ou acompanha One Piece desde o começo. Para fã, presente bom é o que mostra que você prestou atenção.",
    tip: "Acertar a franquia é meio caminho andado. Produtos de personagem, itens para noite de filme em casa ou uma assinatura de streaming funcionam bem quando você sabe do que a pessoa é fã.",
    related: ["colecionaveis", "jogos", "leitura", "musica"],
  },
  {
    slug: "roupas",
    description:
      "Ideias de presente de amigo secreto para quem gosta de moda: camisetas, moletons, pijamas, meias divertidas, roupa fitness e de inverno.",
    audience: "quem gosta de moda",
    intro:
      "Roupa é um presente arriscado no amigo secreto: tamanho, estilo e caimento precisam bater. Mas, quando bate, vira aquela peça que a pessoa usa toda semana.",
    tip: "Tamanho é a informação mais importante, e a mais difícil de perguntar sem levantar suspeita. No Sorteco, cada participante informa o tamanho de camiseta e de calça no perfil. Se não souber, meias divertidas e pijamas perdoam mais.",
    related: ["calcados", "acessorios", "beleza", "esportes"],
  },
  {
    slug: "calcados",
    description:
      "Ideias de presente de amigo secreto para quem gosta de tênis e calçados: tênis, chinelos, sandálias, botas, sapatos e pantufas.",
    audience: "quem gosta de tênis e calçados",
    intro:
      "Tênis novo, chinelo confortável, pantufa para o inverno: calçado é presente de uso diário, do tipo que a pessoa lembra de quem deu.",
    tip: "Sem o número certo, nem tente. E repare na numeração dupla: tem quem calce 39/40 e aceite as duas. No Sorteco, o tamanho do calçado fica no perfil de cada participante.",
    related: ["roupas", "acessorios", "esportes", "viagem"],
  },
  {
    slug: "acessorios",
    description:
      "Ideias de presente de amigo secreto para quem gosta de acessórios: bolsas, mochilas, carteiras, óculos de sol, relógios, bonés e joias.",
    audience: "quem gosta de acessórios",
    intro:
      "Bolsa, carteira, relógio, boné, brinco: acessório é aquele detalhe que completa o visual e, de quebra, dispensa a dúvida do tamanho.",
    tip: "Repare no que a pessoa já usa. Quem só anda de prata raramente vai usar dourado, e quem vive de mochila talvez não troque por bolsa. Combinar com o estilo vale mais do que seguir a moda.",
    related: ["roupas", "beleza", "calcados", "viagem"],
  },
  {
    slug: "beleza",
    description:
      "Ideias de presente de amigo secreto para quem gosta de maquiagem e skincare: batom, sérum, máscaras faciais, cabelo, unhas e corpo.",
    audience: "quem gosta de maquiagem e skincare",
    intro:
      "Batom, sérum, máscara capilar, esmalte: quem gosta de beleza tem rotina, marcas favoritas e uma lista do que quer experimentar.",
    tip: "Tom de pele e tipo de cabelo importam. Na dúvida, prefira produtos neutros, como hidratante, máscara facial ou um kit de pincéis, em vez de base ou batom de cor específica.",
    related: ["cuidados", "acessorios", "roupas", "casa"],
  },
  {
    slug: "cuidados",
    description:
      "Ideias de presente de amigo secreto para quem gosta de se cuidar: perfumes, barba, banho, massagem, meditação, sono e aromaterapia.",
    audience: "quem gosta de se cuidar",
    intro:
      "Banho demorado, perfume favorito, uma boa noite de sono: tem gente que leva o autocuidado a sério. E presente que vira momento de descanso costuma ser lembrado.",
    tip: "Perfume é pessoal demais para comprar no escuro. Saber se a pessoa prefere fragrâncias florais, amadeiradas, cítricas ou doces ajuda muito. Itens de sono e de banho são apostas mais seguras.",
    related: ["beleza", "casa", "experiencias", "plantas"],
  },
  {
    slug: "casa",
    description:
      "Ideias de presente de amigo secreto para quem gosta de decoração: velas aromáticas, mantas, almofadas, mesa posta, organização e cozinha bonita.",
    audience: "quem gosta de decoração",
    intro:
      "Quem gosta de casa repara em vela aromática, manta no sofá, louça bonita na mesa. É o tipo de presente que fica à vista e lembra de você toda vez.",
    tip: "Decoração é questão de estilo: minimalista, boho, industrial, colorido. Se não souber qual é, itens de conforto, como manta, almofada ou vela aromática, combinam com quase tudo.",
    related: ["plantas", "cozinhar", "cuidados", "arte"],
  },
  {
    slug: "plantas",
    description:
      "Ideias de presente de amigo secreto para quem gosta de plantas: suculentas, orquídeas, plantas de interior, horta, vasos, bonsai e terrários.",
    audience: "quem gosta de plantas",
    intro:
      "Quem gosta de planta tem sempre espaço para mais uma, ou para um vaso mais bonito para a que já tem. É presente vivo, que cresce junto.",
    tip: "Pense no espaço e no tempo da pessoa. Apartamento com pouca luz pede jiboia ou espada-de-são-jorge; quem esquece de regar se dá bem com suculentas e vaso autoirrigável.",
    related: ["casa", "cuidados", "arte", "aventura"],
  },
  {
    slug: "tecnologia",
    description:
      "Ideias de presente de amigo secreto para quem gosta de tecnologia: acessórios de celular, casa inteligente, fones, gadgets e setup de mesa.",
    audience: "quem gosta de tecnologia",
    intro:
      "Carregador portátil, fone sem fio, lâmpada inteligente, um gadget curioso para a mesa: quem gosta de tecnologia sempre acha espaço para mais um.",
    tip: "Confira a compatibilidade antes de comprar: modelo do celular para capinha e película, iPhone ou Android para acessórios. Itens universais, como carregador portátil ou organizador de cabos, erram menos.",
    related: ["jogos", "fotografia", "musica", "papelaria"],
  },
  {
    slug: "fotografia",
    description:
      "Ideias de presente de amigo secreto para quem gosta de fotografia: câmera instantânea, tripé, ring light, álbuns, impressão e cursos.",
    audience: "quem gosta de fotografia",
    intro:
      "Da câmera instantânea na festa ao celular cheio de fotos da viagem, quem gosta de fotografar sempre quer guardar o momento.",
    tip: "Quem já tem câmera boa raramente quer outra. Acessórios, como tripé, ring light, cartão de memória ou filme instantâneo, e álbuns para imprimir as fotos costumam acertar mais.",
    related: ["tecnologia", "viagem", "arte", "aventura"],
  },
  {
    slug: "arte",
    description:
      "Ideias de presente de amigo secreto para quem gosta de arte: desenho, aquarela, lettering, crochê, bordado, costura, cerâmica e cursos.",
    audience: "quem gosta de arte e artesanato",
    intro:
      "Desenho, aquarela, crochê, bordado, cerâmica: quem cria com as mãos gasta material rápido e vive querendo experimentar uma técnica nova.",
    tip: "Material de qualidade faz diferença para quem já pratica. Para quem está começando, um kit completo ou uma aula, de cerâmica ou de aquarela, pode ser o empurrão que faltava.",
    related: ["papelaria", "casa", "fotografia", "criancas"],
  },
  {
    slug: "papelaria",
    description:
      "Ideias de presente de amigo secreto para quem ama papelaria: cadernos, canetas, planners e agendas, adesivos, washi tape e papel de carta.",
    audience: "quem gosta de papelaria",
    intro:
      "Caderno pontilhado, caneta colorida, washi tape, planner do ano que vem: para quem ama papelaria, nunca é demais.",
    tip: "Repare se a pessoa usa planner, bullet journal ou faz lettering, e escolha pensando nisso. Fim de ano, aliás, é a época perfeita para dar planner ou agenda do ano seguinte.",
    related: ["arte", "leitura", "tecnologia", "criancas"],
  },
  {
    slug: "pets",
    description:
      "Ideias de presente de amigo secreto para quem tem pet: brinquedos e petiscos para cachorro e gato, aquário, pássaros e mimos para o tutor.",
    audience: "quem tem pet",
    intro:
      "Para muita gente, o pet é da família. Presente para o bicho, ou para o tutor orgulhoso, costuma fazer mais sucesso do que presente para a própria pessoa.",
    tip: "Saiba qual é o bicho e o porte dele. Brinquedo, petisco e caminha mudam muito entre um gato e um cachorro grande. Caneca ou quadro com a foto do pet agradam qualquer tutor.",
    related: ["casa", "criancas", "experiencias", "cuidados"],
  },
  {
    slug: "viagem",
    description:
      "Ideias de presente de amigo secreto para quem gosta de viajar: malas, organizadores, travesseiro de pescoço, adaptador, guias e mapa de raspar.",
    audience: "quem gosta de viajar",
    intro:
      "Quem vive planejando a próxima viagem sempre precisa de alguma coisa: uma mala melhor, um travesseiro de pescoço, um adaptador de tomada que funcione em qualquer lugar.",
    tip: "Pense no tipo de viagem: quem vai para a praia quer coisas diferentes de quem pega estrada ou viaja para fora. Organizadores de mala e itens de conforto servem para qualquer destino.",
    related: ["aventura", "fotografia", "acessorios", "experiencias"],
  },
  {
    slug: "criancas",
    description:
      "Ideias de presente de amigo secreto para crianças: brinquedos, educativos, fantasias, arte, livros infantis e personagens favoritos.",
    audience: "crianças",
    intro:
      "Amigo secreto de família quase sempre tem criança na roda. E criança tem personagem favorito, brinquedo do momento e uma opinião muito clara sobre tudo isso.",
    tip: "Confira a idade e o personagem preferido. Brinquedo educativo, livro infantil ou material de arte costumam agradar os pais tanto quanto a criança. No Sorteco, o responsável pode montar o perfil pela criança.",
    related: ["arte", "pets", "papelaria", "jogos"],
  },
  {
    slug: "experiencias",
    description:
      "Ideias de presente de amigo secreto para quem prefere experiências: passeios, jantar, spa, cursos, ingressos, aventura e escape room.",
    audience: "quem prefere experiências",
    intro:
      "Tem gente que prefere viver a ter: um jantar diferente, um dia de spa, um voo de balão, um escape room com os amigos. É presente que vira história para contar.",
    tip: "Experiência tem data, lugar e às vezes companhia. Prefira opções com validade longa e em locais perto de onde a pessoa mora, e combine o dia sem estragar a surpresa.",
    related: ["viagem", "bebidas", "cuidados", "aventura"],
  },
  {
    slug: "colecionaveis",
    description:
      "Ideias de presente de amigo secreto para colecionadores: Funko, Lego, miniaturas, modelismo, moedas, cards, astronomia e mágica.",
    audience: "colecionadores",
    intro:
      "Funko, Lego, miniaturas, moedas, figurinhas: colecionador sabe exatamente o que falta na estante, e você pode ser quem completa a coleção.",
    tip: "Colecionador geralmente já tem o óbvio. Pergunte, de forma disfarçada, qual peça falta, ou vá de um item de outra linha que combine com a coleção. Lego e quebra-cabeça 3D são apostas fortes.",
    related: ["cultura-pop", "jogos", "musica", "tecnologia"],
  },
];

export function findGiftGuide(slug: string): GiftGuide | undefined {
  return GIFT_GUIDES.find((guide) => guide.slug === slug);
}
