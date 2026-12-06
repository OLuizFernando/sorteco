// Catálogo de interesses do Sorteco.
//
// Regras (ver docs/regras-de-negocio.md):
// - Até 3 níveis: categoria → subcategoria → item. Folhas em qualquer nível.
// - O caminho de slugs ("esportes.corrida.tenis-de-corrida") é o que vai para o
//   banco. NUNCA renomear um slug que já foi publicado: mude só o `label`.
// - Nada é apagado: um nó que sai do catálogo ganha `deprecated: true`, some da
//   seleção nova e continua aparecendo em perfis que já o tinham.

export type CatalogNode = {
  slug: string;
  label: string;
  deprecated?: true;
  children?: CatalogNode[];
};

export const catalog: CatalogNode[] = [
  {
    slug: "esportes",
    label: "Esportes e movimento",
    children: [
      {
        slug: "corrida",
        label: "Corrida",
        children: [
          { slug: "tenis-de-corrida", label: "Tênis de corrida" },
          { slug: "relogio-esportivo", label: "Relógio esportivo" },
          { slug: "roupa-de-corrida", label: "Roupa de corrida" },
          {
            slug: "pochete-ou-cinto-de-corrida",
            label: "Pochete ou cinto de corrida",
          },
          { slug: "meia-de-compressao", label: "Meia de compressão" },
          {
            slug: "inscricao-em-corrida-de-rua",
            label: "Inscrição em corrida de rua",
          },
        ],
      },
      {
        slug: "academia",
        label: "Academia e musculação",
        children: [
          { slug: "roupa-de-treino", label: "Roupa de treino" },
          { slug: "garrafa-ou-coqueteleira", label: "Garrafa ou coqueteleira" },
          { slug: "fone-esportivo", label: "Fone esportivo" },
          { slug: "luvas-de-treino", label: "Luvas de treino" },
          { slug: "mochila-de-academia", label: "Mochila de academia" },
          { slug: "suplementos", label: "Suplementos" },
        ],
      },
      {
        slug: "treino-em-casa",
        label: "Treino em casa",
        children: [
          { slug: "halteres", label: "Halteres" },
          {
            slug: "elasticos-de-resistencia",
            label: "Elásticos de resistência",
          },
          { slug: "tapete-de-exercicio", label: "Tapete de exercício" },
          { slug: "corda-de-pular", label: "Corda de pular" },
          {
            slug: "rolo-de-liberacao-miofascial",
            label: "Rolo de liberação miofascial",
          },
        ],
      },
      {
        slug: "futebol",
        label: "Futebol",
        children: [
          { slug: "camisa-de-time", label: "Camisa de time" },
          { slug: "bola", label: "Bola" },
          { slug: "chuteira", label: "Chuteira" },
          { slug: "caneleira", label: "Caneleira" },
          { slug: "luva-de-goleiro", label: "Luva de goleiro" },
          { slug: "futsal", label: "Futsal" },
          { slug: "mesa-de-pebolim", label: "Mesa de pebolim" },
        ],
      },
      {
        slug: "basquete",
        label: "Basquete",
        children: [
          { slug: "bola-de-basquete", label: "Bola de basquete" },
          { slug: "tenis-de-basquete", label: "Tênis de basquete" },
          { slug: "camisa-da-nba", label: "Camisa da NBA" },
        ],
      },
      {
        slug: "volei",
        label: "Vôlei",
        children: [
          { slug: "bola-de-volei", label: "Bola de vôlei" },
          { slug: "joelheira", label: "Joelheira" },
          { slug: "volei-de-praia", label: "Vôlei de praia" },
          { slug: "futevolei", label: "Futevôlei" },
        ],
      },
      {
        slug: "ciclismo",
        label: "Ciclismo",
        children: [
          { slug: "capacete", label: "Capacete" },
          { slug: "luvas-de-ciclismo", label: "Luvas de ciclismo" },
          { slug: "roupa-de-ciclismo", label: "Roupa de ciclismo" },
          { slug: "luz-para-bike", label: "Luz para bike" },
          { slug: "garrafinha-e-suporte", label: "Garrafinha e suporte" },
          { slug: "ciclocomputador", label: "Ciclocomputador" },
        ],
      },
      {
        slug: "yoga-e-pilates",
        label: "Yoga e pilates",
        children: [
          { slug: "tapete-de-yoga", label: "Tapete de yoga" },
          { slug: "roupa-confortavel", label: "Roupa confortável" },
          { slug: "bloco-e-faixa", label: "Bloco e faixa" },
          { slug: "meia-antiderrapante", label: "Meia antiderrapante" },
        ],
      },
      {
        slug: "natacao",
        label: "Natação",
        children: [
          { slug: "oculos-de-natacao", label: "Óculos de natação" },
          { slug: "touca", label: "Touca" },
          { slug: "toalha-de-microfibra", label: "Toalha de microfibra" },
          { slug: "maio-ou-sunga-de-treino", label: "Maiô ou sunga de treino" },
        ],
      },
      {
        slug: "esportes-de-raquete",
        label: "Esportes de raquete",
        children: [
          { slug: "raquete-de-beach-tennis", label: "Raquete de beach tennis" },
          { slug: "raquete-de-tenis", label: "Raquete de tênis" },
          { slug: "raquete-de-padel", label: "Raquete de padel" },
          { slug: "bolinhas", label: "Bolinhas" },
          { slug: "viseira", label: "Viseira" },
          { slug: "raqueteira", label: "Raqueteira" },
        ],
      },
      {
        slug: "lutas",
        label: "Lutas e artes marciais",
        children: [
          { slug: "luvas-de-boxe", label: "Luvas de boxe" },
          { slug: "bandagem", label: "Bandagem" },
          { slug: "kimono", label: "Kimono" },
          { slug: "saco-de-pancada", label: "Saco de pancada" },
        ],
      },
      {
        slug: "skate-e-surfe",
        label: "Skate e surfe",
        children: [
          { slug: "skate", label: "Skate" },
          { slug: "prancha", label: "Prancha" },
          { slug: "parafina-e-leash", label: "Parafina e leash" },
          { slug: "roupa-de-surfe", label: "Roupa de surfe" },
        ],
      },
      {
        slug: "danca",
        label: "Dança",
        children: [
          { slug: "roupa-de-danca", label: "Roupa de dança" },
          { slug: "sapatilha", label: "Sapatilha" },
          { slug: "aulas-de-danca", label: "Aulas de dança" },
        ],
      },
      {
        slug: "patins",
        label: "Patins e patinete",
        children: [
          { slug: "patins", label: "Patins" },
          { slug: "patinete", label: "Patinete" },
          { slug: "kit-de-protecao", label: "Kit de proteção" },
        ],
      },
      {
        slug: "times-brasileiros",
        label: "Times brasileiros",
        children: [
          { slug: "athletico-pr", label: "Athletico-PR" },
          { slug: "atletico-mg", label: "Atlético-MG" },
          { slug: "bahia", label: "Bahia" },
          { slug: "botafogo", label: "Botafogo" },
          { slug: "bragantino", label: "Bragantino" },
          { slug: "ceara", label: "Ceará" },
          { slug: "corinthians", label: "Corinthians" },
          { slug: "coritiba", label: "Coritiba" },
          { slug: "cruzeiro", label: "Cruzeiro" },
          { slug: "flamengo", label: "Flamengo" },
          { slug: "fluminense", label: "Fluminense" },
          { slug: "fortaleza", label: "Fortaleza" },
          { slug: "goias", label: "Goiás" },
          { slug: "gremio", label: "Grêmio" },
          { slug: "internacional", label: "Internacional" },
          { slug: "juventude", label: "Juventude" },
          { slug: "nautico", label: "Náutico" },
          { slug: "palmeiras", label: "Palmeiras" },
          { slug: "paysandu", label: "Paysandu" },
          { slug: "remo", label: "Remo" },
          { slug: "santa-cruz", label: "Santa Cruz" },
          { slug: "santos", label: "Santos" },
          { slug: "sao-paulo", label: "São Paulo" },
          { slug: "sport", label: "Sport" },
          { slug: "vasco", label: "Vasco" },
          { slug: "vitoria", label: "Vitória" },
        ],
      },
      {
        slug: "selecoes",
        label: "Seleções",
        children: [
          { slug: "selecao-brasileira", label: "Seleção Brasileira" },
          { slug: "argentina", label: "Argentina" },
          { slug: "portugal", label: "Portugal" },
          { slug: "franca", label: "França" },
        ],
      },
      {
        slug: "times-internacionais",
        label: "Times internacionais",
        children: [
          { slug: "real-madrid", label: "Real Madrid" },
          { slug: "barcelona", label: "Barcelona" },
          { slug: "manchester-city", label: "Manchester City" },
          { slug: "manchester-united", label: "Manchester United" },
          { slug: "liverpool", label: "Liverpool" },
          { slug: "chelsea", label: "Chelsea" },
          { slug: "arsenal", label: "Arsenal" },
          { slug: "psg", label: "PSG" },
          { slug: "bayern-de-munique", label: "Bayern de Munique" },
          { slug: "juventus", label: "Juventus" },
          { slug: "milan", label: "Milan" },
          { slug: "inter-de-milao", label: "Inter de Milão" },
          { slug: "boca-juniors", label: "Boca Juniors" },
          { slug: "river-plate", label: "River Plate" },
        ],
      },
      {
        slug: "ligas-e-competicoes",
        label: "Ligas e competições",
        children: [
          { slug: "nba", label: "NBA" },
          { slug: "nfl", label: "NFL" },
          { slug: "formula-1", label: "Fórmula 1" },
          { slug: "copa-do-mundo", label: "Copa do Mundo" },
          { slug: "olimpiadas", label: "Olimpíadas" },
          { slug: "ufc", label: "UFC" },
        ],
      },
      {
        slug: "golfe",
        label: "Golfe",
        children: [
          { slug: "bolas-de-golfe", label: "Bolas de golfe" },
          { slug: "luva-de-golfe", label: "Luva de golfe" },
        ],
      },
      {
        slug: "esportes-de-mira",
        label: "Esportes de mira",
        children: [
          { slug: "dardos", label: "Dardos" },
          { slug: "sinuca", label: "Sinuca" },
          { slug: "tiro-com-arco", label: "Tiro com arco" },
        ],
      },
    ],
  },
  {
    slug: "aventura",
    label: "Aventura e ar livre",
    children: [
      {
        slug: "trilha",
        label: "Trilha",
        children: [
          { slug: "mochila-de-trilha", label: "Mochila de trilha" },
          { slug: "bota-de-trilha", label: "Bota de trilha" },
          { slug: "bastao-de-caminhada", label: "Bastão de caminhada" },
          { slug: "garrafa-termica", label: "Garrafa térmica" },
          { slug: "corta-vento", label: "Corta-vento" },
        ],
      },
      {
        slug: "camping",
        label: "Camping",
        children: [
          { slug: "barraca", label: "Barraca" },
          { slug: "saco-de-dormir", label: "Saco de dormir" },
          { slug: "lanterna-de-cabeca", label: "Lanterna de cabeça" },
          { slug: "fogareiro", label: "Fogareiro" },
          { slug: "canivete", label: "Canivete" },
          { slug: "rede-de-descanso", label: "Rede de descanso" },
          { slug: "cadeira-dobravel", label: "Cadeira dobrável" },
        ],
      },
      {
        slug: "pesca",
        label: "Pesca",
        children: [
          { slug: "vara-e-molinete", label: "Vara e molinete" },
          { slug: "iscas-artificiais", label: "Iscas artificiais" },
          { slug: "caixa-de-pesca", label: "Caixa de pesca" },
          {
            slug: "chapeu-e-roupa-com-protecao-uv",
            label: "Chapéu e roupa com proteção UV",
          },
        ],
      },
      {
        slug: "escalada",
        label: "Escalada",
        children: [
          { slug: "sapatilha-de-escalada", label: "Sapatilha de escalada" },
          { slug: "saco-de-magnesio", label: "Saco de magnésio" },
          { slug: "aulas-de-escalada", label: "Aulas de escalada" },
        ],
      },
      {
        slug: "praia",
        label: "Praia",
        children: [
          { slug: "cadeira-de-praia", label: "Cadeira de praia" },
          { slug: "guarda-sol", label: "Guarda-sol" },
          { slug: "bolsa-termica", label: "Bolsa térmica" },
          { slug: "toalha-de-praia", label: "Toalha de praia" },
          { slug: "frescobol", label: "Frescobol" },
        ],
      },
      {
        slug: "mergulho",
        label: "Mergulho",
        children: [
          { slug: "mascara-e-snorkel", label: "Máscara e snorkel" },
          { slug: "nadadeiras", label: "Nadadeiras" },
          { slug: "camera-a-prova-d-agua", label: "Câmera à prova d'água" },
        ],
      },
      {
        slug: "observacao-da-natureza",
        label: "Observação da natureza",
        children: [
          { slug: "binoculo", label: "Binóculo" },
          { slug: "guia-de-aves", label: "Guia de aves" },
          { slug: "telescopio", label: "Telescópio" },
        ],
      },
    ],
  },
  {
    slug: "comidas",
    label: "Comidas",
    children: [
      {
        slug: "chocolate",
        label: "Chocolate",
        children: [
          { slug: "chocolate-amargo", label: "Chocolate amargo" },
          { slug: "chocolate-ao-leite", label: "Chocolate ao leite" },
          { slug: "chocolate-branco", label: "Chocolate branco" },
          { slug: "bombons", label: "Bombons" },
          { slug: "chocolate-artesanal", label: "Chocolate artesanal" },
        ],
      },
      {
        slug: "doces",
        label: "Doces e guloseimas",
        children: [
          { slug: "brigadeiro-gourmet", label: "Brigadeiro gourmet" },
          { slug: "doce-de-leite", label: "Doce de leite" },
          { slug: "balas-e-jujubas", label: "Balas e jujubas" },
          { slug: "biscoitos-importados", label: "Biscoitos importados" },
          { slug: "doces-regionais", label: "Doces regionais" },
        ],
      },
      {
        slug: "salgadinhos",
        label: "Salgadinhos e petiscos",
        children: [
          { slug: "castanhas-e-nozes", label: "Castanhas e nozes" },
          { slug: "salgadinhos-importados", label: "Salgadinhos importados" },
          { slug: "amendoim", label: "Amendoim" },
          { slug: "pipoca-gourmet", label: "Pipoca gourmet" },
          { slug: "chips-artesanais", label: "Chips artesanais" },
        ],
      },
      {
        slug: "queijos-e-frios",
        label: "Queijos e frios",
        children: [
          { slug: "queijos-especiais", label: "Queijos especiais" },
          { slug: "embutidos", label: "Embutidos" },
          { slug: "tabua-de-frios", label: "Tábua de frios" },
          { slug: "queijo-canastra", label: "Queijo canastra" },
          { slug: "queijo-brie", label: "Queijo brie" },
          { slug: "faca-de-queijo", label: "Faca de queijo" },
        ],
      },
      {
        slug: "comida-japonesa",
        label: "Comida japonesa",
        children: [
          { slug: "kit-de-sushi", label: "Kit de sushi" },
          { slug: "hashi-bonito", label: "Hashi bonito" },
          {
            slug: "molhos-e-temperos-japoneses",
            label: "Molhos e temperos japoneses",
          },
        ],
      },
      {
        slug: "comida-saudavel",
        label: "Comida saudável",
        children: [
          { slug: "granola-e-snacks", label: "Granola e snacks" },
          { slug: "chas-funcionais", label: "Chás funcionais" },
          { slug: "pasta-de-amendoim", label: "Pasta de amendoim" },
          { slug: "produtos-veganos", label: "Produtos veganos" },
        ],
      },
      {
        slug: "churrasco",
        label: "Churrasco",
        children: [
          { slug: "facas-de-churrasco", label: "Facas de churrasco" },
          { slug: "avental", label: "Avental" },
          { slug: "tabua-de-corte", label: "Tábua de corte" },
          {
            slug: "temperos-e-sal-de-parrilla",
            label: "Temperos e sal de parrilla",
          },
          { slug: "kit-churrasco", label: "Kit churrasco" },
        ],
      },
      {
        slug: "pimentas-e-temperos",
        label: "Pimentas e temperos",
        children: [
          { slug: "molhos-de-pimenta", label: "Molhos de pimenta" },
          { slug: "azeites-especiais", label: "Azeites especiais" },
          { slug: "temperos-do-mundo", label: "Temperos do mundo" },
        ],
      },
      {
        slug: "comidas-do-mundo",
        label: "Comidas do mundo",
        children: [
          { slug: "comida-italiana", label: "Comida italiana" },
          { slug: "comida-mexicana", label: "Comida mexicana" },
          { slug: "comida-arabe", label: "Comida árabe" },
          { slug: "comida-indiana", label: "Comida indiana" },
          { slug: "comida-coreana", label: "Comida coreana" },
        ],
      },
      {
        slug: "cafe-da-manha",
        label: "Café da manhã",
        children: [
          { slug: "geleias-artesanais", label: "Geleias artesanais" },
          { slug: "mel", label: "Mel" },
          { slug: "paes-especiais", label: "Pães especiais" },
          { slug: "cesta-de-cafe-da-manha", label: "Cesta de café da manhã" },
        ],
      },
      {
        slug: "sorvetes",
        label: "Sorvetes e sobremesas",
        children: [
          { slug: "sorveteira", label: "Sorveteira" },
          { slug: "picoles-gourmet", label: "Picolés gourmet" },
          { slug: "tacas-de-sobremesa", label: "Taças de sobremesa" },
        ],
      },
    ],
  },
  {
    slug: "bebidas",
    label: "Bebidas",
    children: [
      {
        slug: "cafe",
        label: "Café",
        children: [
          { slug: "cafe-em-graos", label: "Café em grãos" },
          { slug: "cafe-especial", label: "Café especial" },
          { slug: "capsulas", label: "Cápsulas" },
          { slug: "cafeteira-italiana", label: "Cafeteira italiana" },
          { slug: "prensa-francesa", label: "Prensa francesa" },
          { slug: "moedor-de-cafe", label: "Moedor de café" },
          { slug: "caneca-bonita", label: "Caneca bonita" },
        ],
      },
      {
        slug: "cha",
        label: "Chá",
        children: [
          { slug: "chas-especiais", label: "Chás especiais" },
          { slug: "cha-verde-e-matcha", label: "Chá verde e matcha" },
          { slug: "bule-ou-infusor", label: "Bule ou infusor" },
          { slug: "xicaras-de-cha", label: "Xícaras de chá" },
        ],
      },
      {
        slug: "chimarrao-e-terere",
        label: "Chimarrão e tereré",
        children: [
          { slug: "erva-mate", label: "Erva-mate" },
          { slug: "cuia-e-bomba", label: "Cuia e bomba" },
          { slug: "garrafa-termica", label: "Garrafa térmica" },
        ],
      },
      {
        slug: "vinho",
        label: "Vinho",
        children: [
          { slug: "vinho-tinto", label: "Vinho tinto" },
          { slug: "vinho-branco", label: "Vinho branco" },
          { slug: "espumante", label: "Espumante" },
          { slug: "tacas", label: "Taças" },
          {
            slug: "saca-rolhas-e-acessorios",
            label: "Saca-rolhas e acessórios",
          },
          { slug: "adega", label: "Adega" },
          { slug: "vinho-rose", label: "Vinho rosé" },
          { slug: "clube-de-vinhos", label: "Clube de vinhos" },
        ],
      },
      {
        slug: "cerveja",
        label: "Cerveja",
        children: [
          { slug: "cervejas-artesanais", label: "Cervejas artesanais" },
          { slug: "copos-especiais", label: "Copos especiais" },
          { slug: "kit-para-fazer-cerveja", label: "Kit para fazer cerveja" },
          { slug: "clube-de-cervejas", label: "Clube de cervejas" },
          { slug: "abridor-de-garrafa", label: "Abridor de garrafa" },
        ],
      },
      {
        slug: "drinks",
        label: "Drinks",
        children: [
          { slug: "kit-de-coquetelaria", label: "Kit de coquetelaria" },
          { slug: "gin", label: "Gin" },
          { slug: "whisky", label: "Whisky" },
          { slug: "cachaca", label: "Cachaça" },
          { slug: "tonicas-e-xaropes", label: "Tônicas e xaropes" },
        ],
      },
      {
        slug: "sem-alcool",
        label: "Bebidas sem álcool",
        children: [
          { slug: "sucos-especiais", label: "Sucos especiais" },
          { slug: "kombucha", label: "Kombucha" },
          {
            slug: "refrigerantes-importados",
            label: "Refrigerantes importados",
          },
          { slug: "agua-saborizada", label: "Água saborizada" },
        ],
      },
    ],
  },
  {
    slug: "cozinhar",
    label: "Cozinhar e confeitaria",
    children: [
      {
        slug: "utensilios",
        label: "Utensílios de cozinha",
        children: [
          { slug: "facas-de-cozinha", label: "Facas de cozinha" },
          { slug: "panelas", label: "Panelas" },
          { slug: "air-fryer", label: "Air fryer" },
          { slug: "tabua-de-corte", label: "Tábua de corte" },
          { slug: "avental", label: "Avental" },
          { slug: "potes-e-organizadores", label: "Potes e organizadores" },
        ],
      },
      {
        slug: "confeitaria",
        label: "Confeitaria",
        children: [
          {
            slug: "bicos-e-sacos-de-confeitar",
            label: "Bicos e sacos de confeitar",
          },
          { slug: "formas", label: "Formas" },
          { slug: "batedeira", label: "Batedeira" },
          { slug: "cortadores-de-biscoito", label: "Cortadores de biscoito" },
        ],
      },
      {
        slug: "paes-e-fermentacao",
        label: "Pães e fermentação",
        children: [
          { slug: "fermento-natural", label: "Fermento natural" },
          { slug: "banneton", label: "Banneton" },
          { slug: "panela-de-ferro", label: "Panela de ferro" },
          { slug: "farinhas-especiais", label: "Farinhas especiais" },
        ],
      },
      {
        slug: "livros-de-receita",
        label: "Livros de receita",
        children: [
          { slug: "receitas-brasileiras", label: "Receitas brasileiras" },
          { slug: "receitas-veganas", label: "Receitas veganas" },
          { slug: "receitas-de-confeitaria", label: "Receitas de confeitaria" },
          { slug: "receitas-rapidas", label: "Receitas rápidas" },
        ],
      },
      {
        slug: "cursos-de-culinaria",
        label: "Cursos de culinária",
        children: [
          { slug: "curso-de-massas", label: "Curso de massas" },
          { slug: "curso-de-sushi", label: "Curso de sushi" },
          { slug: "curso-de-confeitaria", label: "Curso de confeitaria" },
        ],
      },
    ],
  },
  {
    slug: "leitura",
    label: "Livros e leitura",
    children: [
      {
        slug: "romance",
        label: "Romance",
        children: [
          { slug: "romance-contemporaneo", label: "Romance contemporâneo" },
          { slug: "romance-de-epoca", label: "Romance de época" },
          { slug: "romance-lgbtqia", label: "Romance LGBTQIA+" },
        ],
      },
      {
        slug: "fantasia",
        label: "Fantasia",
        children: [
          { slug: "fantasia-epica", label: "Fantasia épica" },
          { slug: "fantasia-urbana", label: "Fantasia urbana" },
          { slug: "romantasia", label: "Romantasia" },
        ],
      },
      {
        slug: "ficcao-cientifica",
        label: "Ficção científica",
        children: [
          { slug: "distopias", label: "Distopias" },
          { slug: "space-opera", label: "Space opera" },
          { slug: "cyberpunk", label: "Cyberpunk" },
        ],
      },
      {
        slug: "suspense",
        label: "Suspense e policial",
        children: [
          { slug: "thriller", label: "Thriller" },
          { slug: "policial", label: "Policial" },
          { slug: "terror", label: "Terror" },
        ],
      },
      {
        slug: "classicos",
        label: "Clássicos",
        children: [
          { slug: "classicos-brasileiros", label: "Clássicos brasileiros" },
          { slug: "classicos-estrangeiros", label: "Clássicos estrangeiros" },
        ],
      },
      {
        slug: "literatura-brasileira",
        label: "Literatura brasileira contemporânea",
        children: [
          { slug: "romances-brasileiros", label: "Romances brasileiros" },
          { slug: "contos-e-cronicas", label: "Contos e crônicas" },
        ],
      },
      {
        slug: "nao-ficcao",
        label: "Não ficção",
        children: [
          { slug: "biografias", label: "Biografias" },
          { slug: "historia", label: "História" },
          { slug: "ciencia", label: "Ciência" },
          { slug: "filosofia", label: "Filosofia" },
          { slug: "politica", label: "Política" },
          { slug: "true-crime", label: "True crime" },
        ],
      },
      {
        slug: "desenvolvimento-pessoal",
        label: "Desenvolvimento pessoal",
        children: [
          { slug: "autoajuda", label: "Autoajuda" },
          { slug: "produtividade", label: "Produtividade" },
          { slug: "financas-pessoais", label: "Finanças pessoais" },
        ],
      },
      {
        slug: "negocios",
        label: "Negócios e carreira",
        children: [
          { slug: "empreendedorismo", label: "Empreendedorismo" },
          { slug: "lideranca", label: "Liderança" },
          { slug: "marketing", label: "Marketing" },
        ],
      },
      {
        slug: "religiao-e-espiritualidade",
        label: "Religião e espiritualidade",
        children: [
          { slug: "livros-cristaos", label: "Livros cristãos" },
          { slug: "espiritismo", label: "Espiritismo" },
          { slug: "budismo", label: "Budismo" },
          { slug: "biblia-de-estudo", label: "Bíblia de estudo" },
        ],
      },
      {
        slug: "quadrinhos",
        label: "Quadrinhos",
        children: [
          { slug: "hqs-de-super-herois", label: "HQs de super-heróis" },
          { slug: "graphic-novels", label: "Graphic novels" },
          { slug: "quadrinhos-nacionais", label: "Quadrinhos nacionais" },
          { slug: "turma-da-monica", label: "Turma da Mônica" },
        ],
      },
      {
        slug: "mangas",
        label: "Mangás",
        children: [
          { slug: "shonen", label: "Shonen" },
          { slug: "shoujo", label: "Shoujo" },
          { slug: "seinen", label: "Seinen" },
        ],
      },
      {
        slug: "poesia",
        label: "Poesia",
        children: [
          { slug: "poesia-brasileira", label: "Poesia brasileira" },
          { slug: "poesia-contemporanea", label: "Poesia contemporânea" },
        ],
      },
      {
        slug: "infantojuvenil",
        label: "Infantojuvenil",
        children: [
          { slug: "aventura-juvenil", label: "Aventura juvenil" },
          { slug: "fantasia-juvenil", label: "Fantasia juvenil" },
          { slug: "romance-young-adult", label: "Romance young adult" },
        ],
      },
      {
        slug: "acessorios-de-leitura",
        label: "Acessórios de leitura",
        children: [
          { slug: "leitor-digital", label: "Leitor digital" },
          { slug: "marcador-de-pagina", label: "Marcador de página" },
          { slug: "luminaria-de-leitura", label: "Luminária de leitura" },
          { slug: "suporte-de-livro", label: "Suporte de livro" },
          {
            slug: "capa-para-leitor-digital",
            label: "Capa para leitor digital",
          },
        ],
      },
    ],
  },
  {
    slug: "musica",
    label: "Música",
    children: [
      {
        slug: "generos",
        label: "Gêneros",
        children: [
          { slug: "rock", label: "Rock" },
          { slug: "pop", label: "Pop" },
          { slug: "sertanejo", label: "Sertanejo" },
          { slug: "mpb", label: "MPB" },
          { slug: "samba-e-pagode", label: "Samba e pagode" },
          { slug: "funk", label: "Funk" },
          { slug: "forro", label: "Forró" },
          { slug: "rap-e-hip-hop", label: "Rap e hip-hop" },
          { slug: "eletronica", label: "Eletrônica" },
          { slug: "gospel", label: "Gospel" },
          { slug: "jazz-e-blues", label: "Jazz e blues" },
          { slug: "classica", label: "Clássica" },
          { slug: "reggae", label: "Reggae" },
          { slug: "axe", label: "Axé" },
          { slug: "metal", label: "Metal" },
          { slug: "indie", label: "Indie" },
        ],
      },
      {
        slug: "k-pop",
        label: "K-pop",
        children: [
          { slug: "bts", label: "BTS" },
          { slug: "blackpink", label: "Blackpink" },
          { slug: "stray-kids", label: "Stray Kids" },
          { slug: "twice", label: "Twice" },
          { slug: "newjeans", label: "NewJeans" },
          { slug: "seventeen", label: "Seventeen" },
        ],
      },
      {
        slug: "instrumentos",
        label: "Instrumentos",
        children: [
          { slug: "violao", label: "Violão" },
          { slug: "guitarra", label: "Guitarra" },
          { slug: "ukulele", label: "Ukulele" },
          { slug: "teclado", label: "Teclado" },
          { slug: "bateria", label: "Bateria" },
          { slug: "baixo", label: "Baixo" },
          { slug: "cavaquinho", label: "Cavaquinho" },
          { slug: "flauta", label: "Flauta" },
          {
            slug: "acessorios-de-instrumento",
            label: "Acessórios de instrumento",
          },
        ],
      },
      {
        slug: "vinil",
        label: "Discos de vinil",
        children: [
          { slug: "discos", label: "Discos" },
          { slug: "toca-discos", label: "Toca-discos" },
        ],
      },
      {
        slug: "som",
        label: "Som e fones",
        children: [
          { slug: "fone-de-ouvido", label: "Fone de ouvido" },
          { slug: "fone-sem-fio", label: "Fone sem fio" },
          { slug: "caixa-de-som-portatil", label: "Caixa de som portátil" },
          { slug: "caixa-de-som-de-mesa", label: "Caixa de som de mesa" },
        ],
      },
      {
        slug: "shows",
        label: "Shows e festivais",
        children: [
          { slug: "ingresso-de-show", label: "Ingresso de show" },
          { slug: "festival-de-musica", label: "Festival de música" },
          { slug: "show-de-sertanejo", label: "Show de sertanejo" },
          { slug: "show-de-rock", label: "Show de rock" },
        ],
      },
      {
        slug: "merch",
        label: "Produtos de bandas e artistas",
        children: [
          { slug: "camisetas-de-banda", label: "Camisetas de banda" },
          { slug: "posteres", label: "Pôsteres" },
          { slug: "albuns-fisicos", label: "Álbuns físicos" },
        ],
      },
    ],
  },
  {
    slug: "jogos",
    label: "Jogos e games",
    children: [
      {
        slug: "playstation",
        label: "PlayStation",
        children: [
          { slug: "jogos-de-playstation", label: "Jogos de PlayStation" },
          { slug: "controle-de-playstation", label: "Controle de PlayStation" },
          {
            slug: "cartao-de-presente-playstation",
            label: "Cartão de presente PlayStation",
          },
        ],
      },
      {
        slug: "xbox",
        label: "Xbox",
        children: [
          { slug: "jogos-de-xbox", label: "Jogos de Xbox" },
          { slug: "controle-de-xbox", label: "Controle de Xbox" },
          { slug: "game-pass", label: "Game Pass" },
        ],
      },
      {
        slug: "nintendo",
        label: "Nintendo",
        children: [
          {
            slug: "jogos-de-nintendo-switch",
            label: "Jogos de Nintendo Switch",
          },
          { slug: "controle-joy-con", label: "Controle Joy-Con" },
          { slug: "amiibo", label: "Amiibo" },
        ],
      },
      {
        slug: "pc-gamer",
        label: "PC gamer",
        children: [
          { slug: "mouse-gamer", label: "Mouse gamer" },
          { slug: "teclado-mecanico", label: "Teclado mecânico" },
          { slug: "headset-gamer", label: "Headset gamer" },
          { slug: "mousepad-grande", label: "Mousepad grande" },
          { slug: "cadeira-gamer", label: "Cadeira gamer" },
          {
            slug: "cartao-de-presente-steam",
            label: "Cartão de presente Steam",
          },
        ],
      },
      {
        slug: "celular",
        label: "Jogos de celular",
        children: [
          { slug: "creditos-em-jogos", label: "Créditos em jogos" },
          { slug: "controle-para-celular", label: "Controle para celular" },
        ],
      },
      {
        slug: "tabuleiro",
        label: "Jogos de tabuleiro",
        children: [
          { slug: "jogos-de-estrategia", label: "Jogos de estratégia" },
          { slug: "jogos-de-festa", label: "Jogos de festa" },
          { slug: "jogos-cooperativos", label: "Jogos cooperativos" },
          { slug: "jogos-para-dois", label: "Jogos para dois" },
          { slug: "jogos-de-familia", label: "Jogos de família" },
          { slug: "jogos-de-investigacao", label: "Jogos de investigação" },
          {
            slug: "jogos-de-cartas-e-tabuleiro",
            label: "Jogos de cartas e tabuleiro",
          },
        ],
      },
      {
        slug: "cartas",
        label: "Jogos de cartas",
        children: [
          { slug: "baralho-bonito", label: "Baralho bonito" },
          { slug: "uno", label: "Uno" },
          { slug: "pokemon-tcg", label: "Pokémon TCG" },
          { slug: "magic-the-gathering", label: "Magic: The Gathering" },
        ],
      },
      {
        slug: "rpg",
        label: "RPG",
        children: [
          { slug: "livros-de-rpg", label: "Livros de RPG" },
          { slug: "dados", label: "Dados" },
          { slug: "miniaturas-de-rpg", label: "Miniaturas de RPG" },
        ],
      },
      {
        slug: "xadrez",
        label: "Xadrez",
        children: [
          { slug: "tabuleiro-de-xadrez", label: "Tabuleiro de xadrez" },
          { slug: "relogio-de-xadrez", label: "Relógio de xadrez" },
          { slug: "livros-de-xadrez", label: "Livros de xadrez" },
        ],
      },
      {
        slug: "quebra-cabeca",
        label: "Quebra-cabeça",
        children: [
          {
            slug: "quebra-cabeca-de-1000-pecas",
            label: "Quebra-cabeça de 1000 peças",
          },
          { slug: "quebra-cabeca-3d", label: "Quebra-cabeça 3D" },
          { slug: "cubo-magico", label: "Cubo mágico" },
        ],
      },
      {
        slug: "jogos-classicos",
        label: "Jogos clássicos",
        children: [
          { slug: "domino", label: "Dominó" },
          { slug: "dama", label: "Dama" },
          { slug: "jogo-de-botao", label: "Jogo de botão" },
          { slug: "bingo", label: "Bingo" },
        ],
      },
    ],
  },
  {
    slug: "cultura-pop",
    label: "Filmes, séries e cultura pop",
    children: [
      {
        slug: "filmes",
        label: "Filmes",
        children: [
          { slug: "acao", label: "Ação" },
          { slug: "comedia", label: "Comédia" },
          { slug: "drama", label: "Drama" },
          { slug: "terror", label: "Terror" },
          { slug: "animacao", label: "Animação" },
          { slug: "romance", label: "Romance" },
          { slug: "documentario", label: "Documentário" },
        ],
      },
      {
        slug: "series",
        label: "Séries",
        children: [
          { slug: "series-de-comedia", label: "Séries de comédia" },
          { slug: "series-policiais", label: "Séries policiais" },
          { slug: "series-de-fantasia", label: "Séries de fantasia" },
          { slug: "doramas", label: "Doramas" },
          { slug: "novelas", label: "Novelas" },
        ],
      },
      {
        slug: "anime",
        label: "Anime",
        children: [
          { slug: "naruto", label: "Naruto" },
          { slug: "one-piece", label: "One Piece" },
          { slug: "dragon-ball", label: "Dragon Ball" },
          { slug: "attack-on-titan", label: "Attack on Titan" },
          { slug: "studio-ghibli", label: "Studio Ghibli" },
          { slug: "demon-slayer", label: "Demon Slayer" },
        ],
      },
      {
        slug: "super-herois",
        label: "Super-heróis",
        children: [
          { slug: "marvel", label: "Marvel" },
          { slug: "dc", label: "DC" },
          { slug: "homem-aranha", label: "Homem-Aranha" },
          { slug: "batman", label: "Batman" },
        ],
      },
      {
        slug: "sagas",
        label: "Sagas e franquias",
        children: [
          { slug: "harry-potter", label: "Harry Potter" },
          { slug: "star-wars", label: "Star Wars" },
          { slug: "o-senhor-dos-aneis", label: "O Senhor dos Anéis" },
          { slug: "jogos-vorazes", label: "Jogos Vorazes" },
          { slug: "pokemon", label: "Pokémon" },
          { slug: "disney", label: "Disney" },
          { slug: "pixar", label: "Pixar" },
          { slug: "barbie", label: "Barbie" },
          { slug: "hello-kitty", label: "Hello Kitty" },
        ],
      },
      {
        slug: "streaming",
        label: "Assinatura de streaming",
        children: [
          { slug: "netflix", label: "Netflix" },
          { slug: "disney", label: "Disney+" },
          { slug: "max", label: "Max" },
          { slug: "prime-video", label: "Prime Video" },
          { slug: "globoplay", label: "Globoplay" },
          { slug: "spotify", label: "Spotify" },
        ],
      },
      {
        slug: "cinema-em-casa",
        label: "Cinema em casa",
        children: [
          { slug: "pipoqueira", label: "Pipoqueira" },
          { slug: "projetor", label: "Projetor" },
          { slug: "manta-para-o-sofa", label: "Manta para o sofá" },
          {
            slug: "balde-de-pipoca-colecionavel",
            label: "Balde de pipoca colecionável",
          },
        ],
      },
    ],
  },
  {
    slug: "roupas",
    label: "Roupas",
    children: [
      {
        slug: "camisetas",
        label: "Camisetas",
        children: [
          { slug: "camiseta-basica", label: "Camiseta básica" },
          { slug: "camiseta-estampada", label: "Camiseta estampada" },
          { slug: "camiseta-de-banda", label: "Camiseta de banda" },
          { slug: "camiseta-geek", label: "Camiseta geek" },
        ],
      },
      {
        slug: "moletons",
        label: "Moletons e casacos",
        children: [
          { slug: "moletom", label: "Moletom" },
          { slug: "jaqueta", label: "Jaqueta" },
          { slug: "corta-vento", label: "Corta-vento" },
          { slug: "cardiga", label: "Cardigã" },
        ],
      },
      {
        slug: "pijamas",
        label: "Pijamas e roupa de casa",
        children: [
          { slug: "pijama", label: "Pijama" },
          { slug: "roupao", label: "Roupão" },
          { slug: "pijama-de-personagem", label: "Pijama de personagem" },
        ],
      },
      {
        slug: "meias",
        label: "Meias",
        children: [
          { slug: "meias-divertidas", label: "Meias divertidas" },
          { slug: "meias-esportivas", label: "Meias esportivas" },
          { slug: "meias-de-la", label: "Meias de lã" },
        ],
      },
      {
        slug: "fitness",
        label: "Roupa fitness",
        children: [
          { slug: "legging", label: "Legging" },
          { slug: "top", label: "Top" },
          { slug: "shorts-de-treino", label: "Shorts de treino" },
          { slug: "regata-dry-fit", label: "Regata dry fit" },
        ],
      },
      {
        slug: "praia",
        label: "Moda praia",
        children: [
          { slug: "biquini-ou-maio", label: "Biquíni ou maiô" },
          { slug: "sunga-ou-bermuda", label: "Sunga ou bermuda" },
          { slug: "saida-de-praia", label: "Saída de praia" },
        ],
      },
      {
        slug: "social",
        label: "Roupa social",
        children: [
          { slug: "camisa", label: "Camisa" },
          { slug: "gravata", label: "Gravata" },
          { slug: "vestido", label: "Vestido" },
        ],
      },
      {
        slug: "estilo",
        label: "Estilo",
        children: [
          { slug: "basico", label: "Básico" },
          { slug: "streetwear", label: "Streetwear" },
          { slug: "romantico", label: "Romântico" },
          { slug: "esportivo", label: "Esportivo" },
          { slug: "classico", label: "Clássico" },
          { slug: "alternativo", label: "Alternativo" },
        ],
      },
      {
        slug: "inverno",
        label: "Roupa de inverno",
        children: [
          { slug: "cachecol", label: "Cachecol" },
          { slug: "gorro", label: "Gorro" },
          { slug: "luvas", label: "Luvas" },
          { slug: "blusa-de-la", label: "Blusa de lã" },
        ],
      },
      {
        slug: "lingerie",
        label: "Lingerie e roupa íntima",
        children: [
          { slug: "conjunto-de-lingerie", label: "Conjunto de lingerie" },
          { slug: "cuecas", label: "Cuecas" },
          { slug: "sutia", label: "Sutiã" },
        ],
      },
    ],
  },
  {
    slug: "calcados",
    label: "Calçados",
    children: [
      {
        slug: "tenis",
        label: "Tênis",
        children: [
          { slug: "tenis-casual", label: "Tênis casual" },
          { slug: "tenis-esportivo", label: "Tênis esportivo" },
          { slug: "tenis-de-skate", label: "Tênis de skate" },
        ],
      },
      {
        slug: "chinelos",
        label: "Chinelos",
        children: [
          { slug: "chinelo-de-dedo", label: "Chinelo de dedo" },
          { slug: "chinelo-slide", label: "Chinelo slide" },
        ],
      },
      {
        slug: "sandalias",
        label: "Sandálias",
        children: [
          { slug: "sandalia-rasteira", label: "Sandália rasteira" },
          { slug: "sandalia-de-salto", label: "Sandália de salto" },
          { slug: "papete", label: "Papete" },
        ],
      },
      {
        slug: "botas",
        label: "Botas",
        children: [
          { slug: "coturno", label: "Coturno" },
          { slug: "bota-de-cano-alto", label: "Bota de cano alto" },
          { slug: "bota-country", label: "Bota country" },
        ],
      },
      {
        slug: "sapatos-sociais",
        label: "Sapatos sociais",
        children: [
          { slug: "sapato-social", label: "Sapato social" },
          { slug: "mocassim", label: "Mocassim" },
          { slug: "scarpin", label: "Scarpin" },
        ],
      },
      {
        slug: "pantufas",
        label: "Pantufas",
        children: [
          { slug: "pantufa-de-bichinho", label: "Pantufa de bichinho" },
          { slug: "pantufa-termica", label: "Pantufa térmica" },
        ],
      },
      { slug: "sapatilhas", label: "Sapatilhas e rasteirinhas" },
    ],
  },
  {
    slug: "acessorios",
    label: "Acessórios",
    children: [
      {
        slug: "bolsas",
        label: "Bolsas",
        children: [
          { slug: "bolsa-de-ombro", label: "Bolsa de ombro" },
          { slug: "bolsa-transversal", label: "Bolsa transversal" },
          { slug: "pochete", label: "Pochete" },
          { slug: "bolsa-de-praia", label: "Bolsa de praia" },
        ],
      },
      {
        slug: "mochilas",
        label: "Mochilas",
        children: [
          { slug: "mochila-casual", label: "Mochila casual" },
          { slug: "mochila-executiva", label: "Mochila executiva" },
          { slug: "mochila-de-viagem", label: "Mochila de viagem" },
        ],
      },
      {
        slug: "carteiras",
        label: "Carteiras",
        children: [
          { slug: "carteira-de-couro", label: "Carteira de couro" },
          { slug: "carteira-compacta", label: "Carteira compacta" },
          { slug: "porta-cartoes", label: "Porta-cartões" },
        ],
      },
      {
        slug: "oculos-de-sol",
        label: "Óculos de sol",
        children: [
          { slug: "oculos-aviador", label: "Óculos aviador" },
          { slug: "oculos-redondo", label: "Óculos redondo" },
          { slug: "oculos-esportivo", label: "Óculos esportivo" },
        ],
      },
      {
        slug: "relogios",
        label: "Relógios",
        children: [
          { slug: "relogio-analogico", label: "Relógio analógico" },
          { slug: "relogio-digital", label: "Relógio digital" },
          { slug: "smartwatch", label: "Smartwatch" },
        ],
      },
      {
        slug: "bones-e-chapeus",
        label: "Bonés e chapéus",
        children: [
          { slug: "bone", label: "Boné" },
          { slug: "chapeu-de-praia", label: "Chapéu de praia" },
          { slug: "bucket-hat", label: "Bucket hat" },
          { slug: "chapeu-panama", label: "Chapéu panamá" },
        ],
      },
      {
        slug: "joias-e-bijuterias",
        label: "Joias e bijuterias",
        children: [
          { slug: "brincos", label: "Brincos" },
          { slug: "colares", label: "Colares" },
          { slug: "pulseiras", label: "Pulseiras" },
          { slug: "aneis", label: "Anéis" },
          { slug: "piercing", label: "Piercing" },
          { slug: "prata", label: "Prata" },
          { slug: "ouro", label: "Ouro" },
        ],
      },
      {
        slug: "cintos",
        label: "Cintos",
        children: [
          { slug: "cinto-de-couro", label: "Cinto de couro" },
          { slug: "cinto-casual", label: "Cinto casual" },
        ],
      },
      {
        slug: "lencos",
        label: "Lenços e acessórios de cabelo",
        children: [
          { slug: "lenco", label: "Lenço" },
          { slug: "presilhas-e-piranhas", label: "Presilhas e piranhas" },
          { slug: "tiara", label: "Tiara" },
          { slug: "scrunchie", label: "Scrunchie" },
        ],
      },
      {
        slug: "chaveiros",
        label: "Chaveiros",
        children: [
          { slug: "chaveiro-personalizado", label: "Chaveiro personalizado" },
          { slug: "chaveiro-de-personagem", label: "Chaveiro de personagem" },
        ],
      },
    ],
  },
  {
    slug: "beleza",
    label: "Beleza e maquiagem",
    children: [
      {
        slug: "maquiagem",
        label: "Maquiagem",
        children: [
          { slug: "batom", label: "Batom" },
          { slug: "base", label: "Base" },
          { slug: "paleta-de-sombras", label: "Paleta de sombras" },
          { slug: "mascara-de-cilios", label: "Máscara de cílios" },
          { slug: "pinceis", label: "Pincéis" },
          { slug: "gloss", label: "Gloss" },
        ],
      },
      {
        slug: "skincare",
        label: "Skincare",
        children: [
          { slug: "hidratante-facial", label: "Hidratante facial" },
          { slug: "protetor-solar", label: "Protetor solar" },
          { slug: "serum", label: "Sérum" },
          { slug: "mascaras-faciais", label: "Máscaras faciais" },
          { slug: "skincare-coreano", label: "Skincare coreano" },
          { slug: "demaquilante", label: "Demaquilante" },
        ],
      },
      {
        slug: "cabelo",
        label: "Cabelo",
        children: [
          { slug: "shampoo-e-condicionador", label: "Shampoo e condicionador" },
          { slug: "mascara-capilar", label: "Máscara capilar" },
          { slug: "secador", label: "Secador" },
          { slug: "chapinha", label: "Chapinha" },
          { slug: "modelador-de-cachos", label: "Modelador de cachos" },
          { slug: "escova", label: "Escova" },
        ],
      },
      {
        slug: "unhas",
        label: "Unhas",
        children: [
          { slug: "esmaltes", label: "Esmaltes" },
          { slug: "kit-de-manicure", label: "Kit de manicure" },
          { slug: "unhas-posticas", label: "Unhas postiças" },
        ],
      },
      {
        slug: "corpo",
        label: "Corpo",
        children: [
          { slug: "hidratante-corporal", label: "Hidratante corporal" },
          { slug: "oleo-corporal", label: "Óleo corporal" },
          { slug: "esfoliante", label: "Esfoliante" },
        ],
      },
    ],
  },
  {
    slug: "cuidados",
    label: "Cuidados pessoais e bem-estar",
    children: [
      {
        slug: "perfumes",
        label: "Perfumes",
        children: [
          { slug: "perfume-floral", label: "Perfume floral" },
          { slug: "perfume-amadeirado", label: "Perfume amadeirado" },
          { slug: "perfume-citrico", label: "Perfume cítrico" },
          { slug: "perfume-doce", label: "Perfume doce" },
          { slug: "body-splash", label: "Body splash" },
        ],
      },
      {
        slug: "barba",
        label: "Barba",
        children: [
          { slug: "oleo-e-balm", label: "Óleo e balm" },
          { slug: "kit-de-barbear", label: "Kit de barbear" },
          { slug: "aparador", label: "Aparador" },
        ],
      },
      {
        slug: "banho",
        label: "Banho e relaxamento",
        children: [
          { slug: "sais-de-banho", label: "Sais de banho" },
          { slug: "sabonetes-artesanais", label: "Sabonetes artesanais" },
          { slug: "bombas-de-banho", label: "Bombas de banho" },
          { slug: "roupao", label: "Roupão" },
          { slug: "toalha-macia", label: "Toalha macia" },
        ],
      },
      {
        slug: "massagem",
        label: "Massagem",
        children: [
          { slug: "massageador", label: "Massageador" },
          { slug: "oleos-de-massagem", label: "Óleos de massagem" },
          { slug: "sessao-de-massagem", label: "Sessão de massagem" },
        ],
      },
      {
        slug: "meditacao",
        label: "Meditação e mindfulness",
        children: [
          { slug: "almofada-de-meditacao", label: "Almofada de meditação" },
          { slug: "incensos", label: "Incensos" },
          { slug: "aplicativo-de-meditacao", label: "Aplicativo de meditação" },
          { slug: "diario-de-gratidao", label: "Diário de gratidão" },
        ],
      },
      {
        slug: "sono",
        label: "Sono",
        children: [
          { slug: "travesseiro-especial", label: "Travesseiro especial" },
          { slug: "mascara-de-dormir", label: "Máscara de dormir" },
          { slug: "spray-de-travesseiro", label: "Spray de travesseiro" },
        ],
      },
      {
        slug: "saude",
        label: "Saúde",
        children: [
          {
            slug: "garrafa-de-agua-inteligente",
            label: "Garrafa de água inteligente",
          },
          { slug: "balanca-inteligente", label: "Balança inteligente" },
          { slug: "massageador-de-pes", label: "Massageador de pés" },
        ],
      },
      {
        slug: "aromaterapia",
        label: "Aromaterapia",
        children: [
          { slug: "oleos-essenciais", label: "Óleos essenciais" },
          { slug: "difusor-pessoal", label: "Difusor pessoal" },
          { slug: "roll-on-relaxante", label: "Roll-on relaxante" },
        ],
      },
    ],
  },
  {
    slug: "casa",
    label: "Casa e decoração",
    children: [
      {
        slug: "decoracao",
        label: "Decoração",
        children: [
          { slug: "quadros-e-posteres", label: "Quadros e pôsteres" },
          { slug: "luminarias", label: "Luminárias" },
          { slug: "vasos-decorativos", label: "Vasos decorativos" },
          { slug: "porta-retratos", label: "Porta-retratos" },
          { slug: "espelhos", label: "Espelhos" },
          { slug: "objetos-de-design", label: "Objetos de design" },
        ],
      },
      {
        slug: "velas-e-aromas",
        label: "Velas e aromas",
        children: [
          { slug: "velas-aromaticas", label: "Velas aromáticas" },
          { slug: "difusor-de-ambiente", label: "Difusor de ambiente" },
          { slug: "incensos", label: "Incensos" },
          { slug: "oleos-essenciais", label: "Óleos essenciais" },
        ],
      },
      {
        slug: "conforto",
        label: "Conforto",
        children: [
          { slug: "manta", label: "Manta" },
          { slug: "almofadas", label: "Almofadas" },
          { slug: "pufe", label: "Pufe" },
        ],
      },
      {
        slug: "cama-e-banho",
        label: "Cama e banho",
        children: [
          { slug: "jogo-de-cama", label: "Jogo de cama" },
          { slug: "toalhas", label: "Toalhas" },
          { slug: "edredom", label: "Edredom" },
        ],
      },
      {
        slug: "mesa-posta",
        label: "Mesa posta",
        children: [
          { slug: "jogo-americano", label: "Jogo americano" },
          { slug: "tacas-e-copos", label: "Taças e copos" },
          { slug: "louca-bonita", label: "Louça bonita" },
          { slug: "talheres", label: "Talheres" },
          { slug: "guardanapos-de-tecido", label: "Guardanapos de tecido" },
        ],
      },
      {
        slug: "organizacao",
        label: "Organização",
        children: [
          { slug: "caixas-organizadoras", label: "Caixas organizadoras" },
          { slug: "cabideiros", label: "Cabideiros" },
          { slug: "porta-joias", label: "Porta-joias" },
        ],
      },
      {
        slug: "limpeza",
        label: "Utilidades e limpeza",
        children: [
          { slug: "aspirador-robo", label: "Aspirador robô" },
          { slug: "mop", label: "Mop" },
          {
            slug: "organizadores-de-limpeza",
            label: "Organizadores de limpeza",
          },
        ],
      },
      {
        slug: "estilos",
        label: "Estilos de decoração",
        children: [
          { slug: "minimalista", label: "Minimalista" },
          { slug: "boho", label: "Boho" },
          { slug: "industrial", label: "Industrial" },
          { slug: "rustico", label: "Rústico" },
          { slug: "colorido", label: "Colorido" },
        ],
      },
      {
        slug: "cozinha-bonita",
        label: "Cozinha bonita",
        children: [
          { slug: "panos-de-prato", label: "Panos de prato" },
          { slug: "potes-de-vidro", label: "Potes de vidro" },
          { slug: "porta-temperos", label: "Porta-temperos" },
        ],
      },
    ],
  },
  {
    slug: "plantas",
    label: "Plantas e jardinagem",
    children: [
      {
        slug: "suculentas",
        label: "Suculentas e cactos",
        children: [
          { slug: "kit-de-suculentas", label: "Kit de suculentas" },
          { slug: "cactos", label: "Cactos" },
          { slug: "terrario-de-suculentas", label: "Terrário de suculentas" },
        ],
      },
      {
        slug: "orquideas",
        label: "Orquídeas",
        children: [
          { slug: "orquidea-phalaenopsis", label: "Orquídea phalaenopsis" },
          { slug: "adubo-para-orquideas", label: "Adubo para orquídeas" },
        ],
      },
      {
        slug: "plantas-de-interior",
        label: "Plantas de interior",
        children: [
          { slug: "costela-de-adao", label: "Costela-de-adão" },
          { slug: "jiboia", label: "Jiboia" },
          { slug: "samambaia", label: "Samambaia" },
          { slug: "espada-de-sao-jorge", label: "Espada-de-são-jorge" },
        ],
      },
      {
        slug: "horta",
        label: "Horta",
        children: [
          { slug: "kit-de-horta", label: "Kit de horta" },
          { slug: "sementes", label: "Sementes" },
          { slug: "ervas-aromaticas", label: "Ervas aromáticas" },
          { slug: "horta-vertical", label: "Horta vertical" },
        ],
      },
      {
        slug: "vasos",
        label: "Vasos e cachepôs",
        children: [
          { slug: "vaso-de-ceramica", label: "Vaso de cerâmica" },
          { slug: "vaso-autoirrigavel", label: "Vaso autoirrigável" },
          { slug: "cachepo-de-palha", label: "Cachepô de palha" },
          { slug: "suporte-de-plantas", label: "Suporte de plantas" },
        ],
      },
      {
        slug: "ferramentas",
        label: "Ferramentas de jardinagem",
        children: [
          { slug: "kit-de-ferramentas", label: "Kit de ferramentas" },
          { slug: "regador", label: "Regador" },
          { slug: "luvas-de-jardinagem", label: "Luvas de jardinagem" },
          { slug: "borrifador", label: "Borrifador" },
        ],
      },
      {
        slug: "bonsai",
        label: "Bonsai",
        children: [
          { slug: "bonsai-pronto", label: "Bonsai pronto" },
          {
            slug: "kit-para-cultivar-bonsai",
            label: "Kit para cultivar bonsai",
          },
          { slug: "ferramentas-de-bonsai", label: "Ferramentas de bonsai" },
        ],
      },
      {
        slug: "terrarios",
        label: "Terrários",
        children: [
          { slug: "terrario-fechado", label: "Terrário fechado" },
          {
            slug: "kit-para-montar-terrario",
            label: "Kit para montar terrário",
          },
        ],
      },
    ],
  },
  {
    slug: "tecnologia",
    label: "Tecnologia",
    children: [
      {
        slug: "celular",
        label: "Acessórios de celular",
        children: [
          { slug: "capinha", label: "Capinha" },
          { slug: "carregador-portatil", label: "Carregador portátil" },
          { slug: "carregador-sem-fio", label: "Carregador sem fio" },
          { slug: "suporte-veicular", label: "Suporte veicular" },
          { slug: "pelicula", label: "Película" },
          { slug: "pop-socket", label: "Pop socket" },
        ],
      },
      {
        slug: "computador",
        label: "Computador",
        children: [
          { slug: "mouse", label: "Mouse" },
          { slug: "teclado", label: "Teclado" },
          { slug: "webcam", label: "Webcam" },
          { slug: "suporte-para-notebook", label: "Suporte para notebook" },
          { slug: "mochila-para-notebook", label: "Mochila para notebook" },
          { slug: "hd-externo", label: "HD externo" },
        ],
      },
      {
        slug: "casa-inteligente",
        label: "Casa inteligente",
        children: [
          { slug: "lampada-inteligente", label: "Lâmpada inteligente" },
          { slug: "assistente-de-voz", label: "Assistente de voz" },
          { slug: "tomada-inteligente", label: "Tomada inteligente" },
          { slug: "camera-de-seguranca", label: "Câmera de segurança" },
        ],
      },
      {
        slug: "audio",
        label: "Áudio",
        children: [
          { slug: "fone-de-ouvido", label: "Fone de ouvido" },
          { slug: "fone-sem-fio", label: "Fone sem fio" },
          { slug: "caixa-de-som", label: "Caixa de som" },
          { slug: "soundbar", label: "Soundbar" },
        ],
      },
      {
        slug: "tv-e-streaming",
        label: "TV e streaming",
        children: [
          { slug: "aparelho-de-streaming", label: "Aparelho de streaming" },
          { slug: "controle-universal", label: "Controle universal" },
        ],
      },
      {
        slug: "leitores-e-tablets",
        label: "Leitores e tablets",
        children: [
          { slug: "leitor-digital", label: "Leitor digital" },
          { slug: "tablet", label: "Tablet" },
          { slug: "caneta-para-tablet", label: "Caneta para tablet" },
        ],
      },
      {
        slug: "gadgets",
        label: "Gadgets curiosos",
        children: [
          { slug: "mini-projetor", label: "Mini projetor" },
          { slug: "drone", label: "Drone" },
          { slug: "rastreador-de-objetos", label: "Rastreador de objetos" },
          { slug: "luminaria-inteligente", label: "Luminária inteligente" },
          { slug: "luminaria-de-lua", label: "Luminária de lua" },
          { slug: "mini-ventilador", label: "Mini ventilador" },
          { slug: "impressora-3d", label: "Impressora 3D" },
        ],
      },
      {
        slug: "programacao",
        label: "Programação e eletrônica",
        children: [
          { slug: "arduino", label: "Arduino" },
          { slug: "raspberry-pi", label: "Raspberry Pi" },
          { slug: "kit-de-robotica", label: "Kit de robótica" },
        ],
      },
      {
        slug: "acessorios-de-mesa",
        label: "Setup e mesa de trabalho",
        children: [
          { slug: "luminaria-de-mesa", label: "Luminária de mesa" },
          { slug: "fita-de-led", label: "Fita de LED" },
          { slug: "organizador-de-cabos", label: "Organizador de cabos" },
          { slug: "apoio-de-pes", label: "Apoio de pés" },
        ],
      },
    ],
  },
  {
    slug: "fotografia",
    label: "Fotografia e vídeo",
    children: [
      {
        slug: "cameras",
        label: "Câmeras",
        children: [
          { slug: "camera-instantanea", label: "Câmera instantânea" },
          { slug: "camera-digital", label: "Câmera digital" },
          { slug: "camera-analogica", label: "Câmera analógica" },
          { slug: "camera-de-acao", label: "Câmera de ação" },
        ],
      },
      {
        slug: "acessorios-de-foto",
        label: "Acessórios de foto",
        children: [
          { slug: "tripe", label: "Tripé" },
          { slug: "ring-light", label: "Ring light" },
          { slug: "lentes-para-celular", label: "Lentes para celular" },
          { slug: "cartao-de-memoria", label: "Cartão de memória" },
          { slug: "bolsa-de-camera", label: "Bolsa de câmera" },
        ],
      },
      {
        slug: "album-e-impressao",
        label: "Álbuns e impressão",
        children: [
          { slug: "album-de-fotos", label: "Álbum de fotos" },
          { slug: "impressora-de-fotos", label: "Impressora de fotos" },
          { slug: "filme-instantaneo", label: "Filme instantâneo" },
        ],
      },
      {
        slug: "video",
        label: "Vídeo e criação de conteúdo",
        children: [
          { slug: "microfone", label: "Microfone" },
          { slug: "estabilizador", label: "Estabilizador" },
          { slug: "iluminacao", label: "Iluminação" },
        ],
      },
      {
        slug: "cursos-de-foto",
        label: "Cursos de fotografia",
        children: [
          { slug: "curso-de-fotografia", label: "Curso de fotografia" },
          {
            slug: "curso-de-edicao-de-fotos",
            label: "Curso de edição de fotos",
          },
          {
            slug: "curso-de-fotografia-com-celular",
            label: "Curso de fotografia com celular",
          },
        ],
      },
    ],
  },
  {
    slug: "arte",
    label: "Arte e criatividade",
    children: [
      {
        slug: "desenho",
        label: "Desenho",
        children: [
          { slug: "lapis-de-cor", label: "Lápis de cor" },
          { slug: "canetas-de-desenho", label: "Canetas de desenho" },
          { slug: "caderno-de-desenho", label: "Caderno de desenho" },
          { slug: "marcadores", label: "Marcadores" },
          { slug: "mesa-digitalizadora", label: "Mesa digitalizadora" },
        ],
      },
      {
        slug: "pintura",
        label: "Pintura",
        children: [
          { slug: "aquarela", label: "Aquarela" },
          { slug: "tinta-acrilica", label: "Tinta acrílica" },
          { slug: "tinta-a-oleo", label: "Tinta a óleo" },
          { slug: "pinceis", label: "Pincéis" },
          { slug: "tela-e-cavalete", label: "Tela e cavalete" },
        ],
      },
      {
        slug: "caligrafia",
        label: "Caligrafia e lettering",
        children: [
          { slug: "canetas-de-lettering", label: "Canetas de lettering" },
          { slug: "caderno-de-caligrafia", label: "Caderno de caligrafia" },
          { slug: "pena-e-nanquim", label: "Pena e nanquim" },
        ],
      },
      {
        slug: "artesanato",
        label: "Artesanato",
        children: [
          { slug: "croche", label: "Crochê" },
          { slug: "trico", label: "Tricô" },
          { slug: "bordado", label: "Bordado" },
          { slug: "macrame", label: "Macramê" },
          { slug: "kit-de-artesanato", label: "Kit de artesanato" },
        ],
      },
      {
        slug: "costura",
        label: "Costura",
        children: [
          { slug: "maquina-de-costura", label: "Máquina de costura" },
          { slug: "kit-de-costura", label: "Kit de costura" },
          { slug: "tecidos", label: "Tecidos" },
        ],
      },
      {
        slug: "ceramica",
        label: "Cerâmica",
        children: [
          { slug: "argila", label: "Argila" },
          { slug: "aula-de-ceramica", label: "Aula de cerâmica" },
        ],
      },
      {
        slug: "bijuteria-artesanal",
        label: "Fazer bijuterias",
        children: [
          { slug: "micangas", label: "Miçangas" },
          { slug: "kit-de-bijuteria", label: "Kit de bijuteria" },
        ],
      },
      {
        slug: "cursos-de-arte",
        label: "Cursos de arte",
        children: [
          { slug: "curso-de-desenho", label: "Curso de desenho" },
          { slug: "curso-de-pintura", label: "Curso de pintura" },
          { slug: "curso-de-aquarela", label: "Curso de aquarela" },
        ],
      },
      {
        slug: "musica-criativa",
        label: "Criação musical",
        children: [
          { slug: "controlador-midi", label: "Controlador MIDI" },
          { slug: "microfone-de-estudio", label: "Microfone de estúdio" },
          { slug: "aulas-de-canto", label: "Aulas de canto" },
        ],
      },
    ],
  },
  {
    slug: "papelaria",
    label: "Papelaria",
    children: [
      {
        slug: "cadernos",
        label: "Cadernos",
        children: [
          { slug: "caderno-pontilhado", label: "Caderno pontilhado" },
          { slug: "caderno-com-capa-bonita", label: "Caderno com capa bonita" },
          { slug: "sketchbook", label: "Sketchbook" },
        ],
      },
      {
        slug: "canetas",
        label: "Canetas",
        children: [
          { slug: "canetas-coloridas", label: "Canetas coloridas" },
          { slug: "marca-texto", label: "Marca-texto" },
          { slug: "caneta-tinteiro", label: "Caneta tinteiro" },
        ],
      },
      {
        slug: "planners",
        label: "Planners e agendas",
        children: [
          { slug: "planner-anual", label: "Planner anual" },
          { slug: "bullet-journal", label: "Bullet journal" },
          { slug: "agenda-semanal", label: "Agenda semanal" },
        ],
      },
      {
        slug: "adesivos",
        label: "Adesivos",
        children: [
          { slug: "adesivos-fofos", label: "Adesivos fofos" },
          { slug: "adesivos-para-notebook", label: "Adesivos para notebook" },
          { slug: "cartela-de-adesivos", label: "Cartela de adesivos" },
        ],
      },
      {
        slug: "washi-tape",
        label: "Washi tape",
        children: [
          { slug: "kit-de-washi-tape", label: "Kit de washi tape" },
          { slug: "fitas-estampadas", label: "Fitas estampadas" },
        ],
      },
      {
        slug: "escritorio",
        label: "Escritório",
        children: [
          { slug: "organizador-de-mesa", label: "Organizador de mesa" },
          { slug: "post-its", label: "Post-its" },
          { slug: "porta-canetas", label: "Porta-canetas" },
        ],
      },
      {
        slug: "cartas",
        label: "Cartas e cartões",
        children: [
          { slug: "papel-de-carta", label: "Papel de carta" },
          { slug: "envelopes", label: "Envelopes" },
          { slug: "lacre-de-cera", label: "Lacre de cera" },
        ],
      },
    ],
  },
  {
    slug: "pets",
    label: "Pets",
    children: [
      {
        slug: "cachorro",
        label: "Cachorro",
        children: [
          { slug: "brinquedos", label: "Brinquedos" },
          { slug: "petiscos", label: "Petiscos" },
          { slug: "coleira-e-guia", label: "Coleira e guia" },
          { slug: "caminha", label: "Caminha" },
          { slug: "roupinha", label: "Roupinha" },
          { slug: "comedouro", label: "Comedouro" },
        ],
      },
      {
        slug: "gato",
        label: "Gato",
        children: [
          { slug: "arranhador", label: "Arranhador" },
          { slug: "brinquedos", label: "Brinquedos" },
          { slug: "petiscos", label: "Petiscos" },
          { slug: "caminha", label: "Caminha" },
          { slug: "fonte-de-agua", label: "Fonte de água" },
          { slug: "erva-de-gato", label: "Erva-de-gato" },
        ],
      },
      {
        slug: "passaros",
        label: "Pássaros",
        children: [
          { slug: "gaiola-ou-viveiro", label: "Gaiola ou viveiro" },
          { slug: "brinquedos", label: "Brinquedos" },
          { slug: "alimentacao", label: "Alimentação" },
        ],
      },
      {
        slug: "peixes",
        label: "Peixes e aquarismo",
        children: [
          { slug: "aquario", label: "Aquário" },
          { slug: "decoracao-de-aquario", label: "Decoração de aquário" },
          { slug: "filtro-e-iluminacao", label: "Filtro e iluminação" },
        ],
      },
      {
        slug: "roedores",
        label: "Roedores",
        children: [
          { slug: "gaiola", label: "Gaiola" },
          { slug: "brinquedos", label: "Brinquedos" },
          { slug: "feno-e-petiscos", label: "Feno e petiscos" },
        ],
      },
      {
        slug: "repteis",
        label: "Répteis",
        children: [
          { slug: "terrario-de-repteis", label: "Terrário de répteis" },
          { slug: "aquecedor", label: "Aquecedor" },
          { slug: "decoracao-de-terrario", label: "Decoração de terrário" },
        ],
      },
      {
        slug: "produtos-de-tutor",
        label: "Produtos para tutores",
        children: [
          { slug: "caneca-com-foto-do-pet", label: "Caneca com foto do pet" },
          { slug: "quadro-do-pet", label: "Quadro do pet" },
          { slug: "camiseta-de-pet", label: "Camiseta de pet" },
        ],
      },
    ],
  },
  {
    slug: "viagem",
    label: "Viagem",
    children: [
      {
        slug: "malas",
        label: "Malas e organizadores",
        children: [
          { slug: "mala-de-mao", label: "Mala de mão" },
          { slug: "mala-grande", label: "Mala grande" },
          { slug: "necessaire", label: "Necessaire" },
          { slug: "organizadores-de-mala", label: "Organizadores de mala" },
          { slug: "etiqueta-de-mala", label: "Etiqueta de mala" },
        ],
      },
      {
        slug: "conforto-na-viagem",
        label: "Conforto na viagem",
        children: [
          { slug: "travesseiro-de-pescoco", label: "Travesseiro de pescoço" },
          { slug: "tapa-olho", label: "Tapa-olho" },
          { slug: "protetor-de-ouvido", label: "Protetor de ouvido" },
          { slug: "garrafa-dobravel", label: "Garrafa dobrável" },
        ],
      },
      {
        slug: "acessorios-de-viagem",
        label: "Acessórios de viagem",
        children: [
          { slug: "adaptador-de-tomada", label: "Adaptador de tomada" },
          { slug: "porta-passaporte", label: "Porta-passaporte" },
          { slug: "balanca-de-mala", label: "Balança de mala" },
          { slug: "cadeado-de-mala", label: "Cadeado de mala" },
        ],
      },
      {
        slug: "guias-e-mapas",
        label: "Guias e mapas",
        children: [
          { slug: "guias-de-viagem", label: "Guias de viagem" },
          { slug: "mapa-de-raspar", label: "Mapa de raspar" },
          { slug: "diario-de-viagem", label: "Diário de viagem" },
        ],
      },
      {
        slug: "destinos",
        label: "Destinos favoritos",
        children: [
          { slug: "praia", label: "Praia" },
          { slug: "montanha", label: "Montanha" },
          { slug: "cidades-grandes", label: "Cidades grandes" },
          { slug: "exterior", label: "Exterior" },
          { slug: "viagem-de-carro", label: "Viagem de carro" },
        ],
      },
      {
        slug: "acessorios-de-praia",
        label: "Acessórios de praia",
        children: [
          { slug: "bolsa-de-praia", label: "Bolsa de praia" },
          { slug: "toalha-de-praia", label: "Toalha de praia" },
          { slug: "protetor-solar", label: "Protetor solar" },
          { slug: "oculos-de-sol", label: "Óculos de sol" },
        ],
      },
      {
        slug: "acampamento-de-carro",
        label: "Viagem de carro",
        children: [
          { slug: "organizador-de-carro", label: "Organizador de carro" },
          { slug: "cooler", label: "Cooler" },
          { slug: "travesseiro-para-carro", label: "Travesseiro para carro" },
        ],
      },
    ],
  },
  {
    slug: "criancas",
    label: "Para crianças",
    children: [
      {
        slug: "bebes",
        label: "Bebês",
        children: [
          { slug: "mordedor", label: "Mordedor" },
          { slug: "mobile", label: "Móbile" },
          { slug: "livro-de-pano", label: "Livro de pano" },
          { slug: "roupinhas", label: "Roupinhas" },
          { slug: "brinquedos-de-banho", label: "Brinquedos de banho" },
        ],
      },
      {
        slug: "brinquedos",
        label: "Brinquedos",
        children: [
          { slug: "bonecos-e-bonecas", label: "Bonecos e bonecas" },
          { slug: "carrinhos", label: "Carrinhos" },
          { slug: "pelucias", label: "Pelúcias" },
          { slug: "blocos-de-montar", label: "Blocos de montar" },
          { slug: "casinha-e-cozinha", label: "Casinha e cozinha" },
          { slug: "massinha", label: "Massinha" },
        ],
      },
      {
        slug: "educativos",
        label: "Brinquedos educativos",
        children: [
          { slug: "ciencia-e-experimentos", label: "Ciência e experimentos" },
          {
            slug: "jogos-de-letras-e-numeros",
            label: "Jogos de letras e números",
          },
          { slug: "montessori", label: "Montessori" },
          { slug: "robotica-para-criancas", label: "Robótica para crianças" },
        ],
      },
      {
        slug: "fantasias",
        label: "Fantasias",
        children: [
          { slug: "princesas", label: "Princesas" },
          { slug: "super-herois", label: "Super-heróis" },
          { slug: "bichinhos", label: "Bichinhos" },
        ],
      },
      {
        slug: "arte-infantil",
        label: "Arte para crianças",
        children: [
          { slug: "giz-de-cera", label: "Giz de cera" },
          { slug: "kit-de-pintura", label: "Kit de pintura" },
          { slug: "livro-de-colorir", label: "Livro de colorir" },
          { slug: "adesivos", label: "Adesivos" },
        ],
      },
      {
        slug: "ao-ar-livre",
        label: "Brincar ao ar livre",
        children: [
          { slug: "bola", label: "Bola" },
          { slug: "bicicleta", label: "Bicicleta" },
          { slug: "patinete", label: "Patinete" },
          { slug: "bolha-de-sabao", label: "Bolha de sabão" },
          { slug: "pipa", label: "Pipa" },
        ],
      },
      {
        slug: "livros-infantis",
        label: "Livros infantis",
        children: [
          { slug: "livros-ilustrados", label: "Livros ilustrados" },
          { slug: "livros-de-banho", label: "Livros de banho" },
          { slug: "livros-interativos", label: "Livros interativos" },
          { slug: "gibis", label: "Gibis" },
        ],
      },
      {
        slug: "personagens",
        label: "Personagens favoritos",
        children: [
          { slug: "patrulha-canina", label: "Patrulha Canina" },
          { slug: "peppa-pig", label: "Peppa Pig" },
          { slug: "bluey", label: "Bluey" },
          { slug: "frozen", label: "Frozen" },
          { slug: "homem-aranha", label: "Homem-Aranha" },
          { slug: "mundo-bita", label: "Mundo Bita" },
          { slug: "galinha-pintadinha", label: "Galinha Pintadinha" },
          { slug: "turma-da-monica", label: "Turma da Mônica" },
        ],
      },
    ],
  },
  {
    slug: "experiencias",
    label: "Experiências",
    children: [
      {
        slug: "passeios",
        label: "Passeios",
        children: [
          { slug: "parque-de-diversoes", label: "Parque de diversões" },
          { slug: "zoologico-ou-aquario", label: "Zoológico ou aquário" },
          { slug: "museu", label: "Museu" },
          { slug: "passeio-de-barco", label: "Passeio de barco" },
        ],
      },
      {
        slug: "gastronomia",
        label: "Experiências gastronômicas",
        children: [
          { slug: "jantar-em-restaurante", label: "Jantar em restaurante" },
          { slug: "degustacao-de-vinhos", label: "Degustação de vinhos" },
          { slug: "rodizio", label: "Rodízio" },
          { slug: "cafe-colonial", label: "Café colonial" },
        ],
      },
      {
        slug: "cursos",
        label: "Cursos e oficinas",
        children: [
          { slug: "curso-de-culinaria", label: "Curso de culinária" },
          { slug: "aula-de-danca", label: "Aula de dança" },
          { slug: "oficina-de-ceramica", label: "Oficina de cerâmica" },
          { slug: "curso-de-idiomas", label: "Curso de idiomas" },
        ],
      },
      {
        slug: "bem-estar",
        label: "Bem-estar",
        children: [
          { slug: "dia-de-spa", label: "Dia de spa" },
          { slug: "massagem", label: "Massagem" },
          { slug: "day-use-em-hotel", label: "Day use em hotel" },
        ],
      },
      {
        slug: "ingressos",
        label: "Ingressos",
        children: [
          { slug: "cinema", label: "Cinema" },
          { slug: "teatro", label: "Teatro" },
          { slug: "shows", label: "Shows" },
          { slug: "stand-up", label: "Stand-up" },
          { slug: "jogo-de-futebol", label: "Jogo de futebol" },
        ],
      },
      {
        slug: "aventura",
        label: "Aventura",
        children: [
          { slug: "paraquedas", label: "Paraquedas" },
          { slug: "voo-de-balao", label: "Voo de balão" },
          { slug: "tirolesa", label: "Tirolesa" },
          { slug: "rafting", label: "Rafting" },
          { slug: "kart", label: "Kart" },
        ],
      },
      {
        slug: "escape-room",
        label: "Escape room",
        children: [
          { slug: "escape-room-de-terror", label: "Escape room de terror" },
          { slug: "escape-room-de-aventura", label: "Escape room de aventura" },
        ],
      },
    ],
  },
  {
    slug: "colecionaveis",
    label: "Colecionáveis e hobbies",
    children: [
      {
        slug: "bonecos",
        label: "Bonecos colecionáveis",
        children: [
          { slug: "funko-pop", label: "Funko Pop" },
          { slug: "action-figures", label: "Action figures" },
          { slug: "estatuas", label: "Estátuas" },
        ],
      },
      {
        slug: "lego",
        label: "Lego",
        children: [
          { slug: "lego-star-wars", label: "Lego Star Wars" },
          { slug: "lego-technic", label: "Lego Technic" },
          { slug: "lego-botanicals", label: "Lego Botanicals" },
          { slug: "lego-city", label: "Lego City" },
          { slug: "lego-harry-potter", label: "Lego Harry Potter" },
        ],
      },
      {
        slug: "miniaturas",
        label: "Miniaturas",
        children: [
          { slug: "carrinhos-em-miniatura", label: "Carrinhos em miniatura" },
          { slug: "casinhas-em-miniatura", label: "Casinhas em miniatura" },
        ],
      },
      {
        slug: "modelismo",
        label: "Modelismo",
        children: [
          { slug: "aeromodelismo", label: "Aeromodelismo" },
          { slug: "ferromodelismo", label: "Ferromodelismo" },
          { slug: "plastimodelismo", label: "Plastimodelismo" },
        ],
      },
      {
        slug: "moedas-e-selos",
        label: "Moedas e selos",
        children: [
          { slug: "moedas-comemorativas", label: "Moedas comemorativas" },
          { slug: "selos", label: "Selos" },
          { slug: "album-de-colecao", label: "Álbum de coleção" },
        ],
      },
      {
        slug: "cards",
        label: "Cards e figurinhas",
        children: [
          { slug: "album-de-figurinhas", label: "Álbum de figurinhas" },
          { slug: "cards-colecionaveis", label: "Cards colecionáveis" },
        ],
      },
      {
        slug: "astronomia",
        label: "Astronomia",
        children: [
          { slug: "telescopio", label: "Telescópio" },
          { slug: "planisferio", label: "Planisfério" },
          { slug: "globo-da-lua", label: "Globo da lua" },
        ],
      },
      {
        slug: "magica",
        label: "Mágica",
        children: [
          { slug: "kit-de-magica", label: "Kit de mágica" },
          { slug: "baralho-de-magica", label: "Baralho de mágica" },
          { slug: "livros-de-magica", label: "Livros de mágica" },
        ],
      },
      {
        slug: "carros-e-motos",
        label: "Carros e motos",
        children: [
          { slug: "acessorios-para-carro", label: "Acessórios para carro" },
          { slug: "acessorios-para-moto", label: "Acessórios para moto" },
          { slug: "miniaturas-de-carros", label: "Miniaturas de carros" },
        ],
      },
      {
        slug: "vinil-colecao",
        label: "Discos e fitas antigas",
        children: [
          { slug: "discos-raros", label: "Discos raros" },
          { slug: "fitas-cassete", label: "Fitas cassete" },
        ],
      },
    ],
  },
];
