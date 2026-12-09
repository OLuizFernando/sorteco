// O texto da home que também vira dado estruturado. As perguntas moram aqui, e
// não dentro do componente, porque a seção e o JSON-LD `FAQPage` leem a mesma
// lista: com uma fonte só, a marcação não tem como prometer ao Google uma
// resposta que a página deixou de dar.
//
// Cada resposta descreve o que o sistema faz hoje (docs/regras-de-negocio.md).
// Mudou a regra, muda aqui.

export const LANDING_STEPS = [
  {
    title: "Cadastre a turma",
    text: "Digite os nomes um a um ou cole a lista inteira de uma vez. Você já entra na lista.",
  },
  {
    title: "Sorteie",
    text: "Um toque em “Sortear agora!” e cada pessoa já tem quem tirar. Ninguém tira o próprio nome.",
  },
  {
    title: "Mande o link no grupo",
    text: "Um link só para todo mundo, com mensagem pronta para o WhatsApp.",
  },
  {
    title: "Cada um revela e conta do que gosta",
    text: "A pessoa toca no próprio nome, descobre quem tirou e marca os gostos e tamanhos para quem a tirou.",
  },
] as const;

// "No papelzinho" contra "No Sorteco". É a comparação que a pessoa já faz de
// cabeça: a alternativa ao Sorteco quase nunca é outro app, é o papel dobrado.
export const LANDING_COMPARISON = [
  {
    paper: "Precisa juntar todo mundo para sortear",
    sorteco: "Cada um descobre quem tirou pelo celular, de onde estiver",
  },
  {
    paper: "Alguém tira o próprio nome e começa tudo de novo",
    sorteco: "O sorteio já sai certo, ninguém tira a si mesmo",
  },
  {
    paper: "Presente comprado no chute",
    sorteco: "Perfil com os gostos e os tamanhos de cada um",
  },
  {
    paper: "“Quem eu tirei mesmo?” depois que o papel some",
    sorteco: "O resultado fica guardado no link até a troca",
  },
  {
    paper: "Sempre tem um curioso espiando",
    sorteco: "Nem quem organiza vê o sorteio dos outros",
  },
] as const;

export const LANDING_FAQ = [
  {
    question: "O Sorteco é grátis?",
    answer:
      "Sim. Criar o amigo secreto, cadastrar a turma, sortear e montar os perfis de interesses não custa nada.",
  },
  {
    question: "Os participantes precisam criar conta?",
    answer:
      "Não. Só quem organiza entra, com a conta do Google ou um link no e-mail. Os outros abrem o link do grupo, tocam no próprio nome e pronto, sem senha e sem cadastro.",
  },
  {
    question: "Como funciona o sorteio?",
    answer:
      "Você cadastra os nomes, a partir de três pessoas, e toca em “Sortear agora!”. O Sorteco forma uma roda só, em que cada pessoa tira outra e ninguém tira a si mesmo. Se precisar, dá para refazer o sorteio.",
  },
  {
    question: "Quem organiza consegue ver quem tirou quem?",
    answer:
      "Não. Ninguém vê o resultado completo, nem quem organizou. O painel mostra só quem já viu o próprio resultado. E quem organiza descobre quem tirou do mesmo jeito que todo mundo, pelo link.",
  },
  {
    question: "Como mando o sorteio pelo WhatsApp?",
    answer:
      "Depois do sorteio, o painel mostra o link do amigo secreto e uma mensagem pronta, com um botão que abre o WhatsApp e outro que copia o texto. Um link só serve para o grupo inteiro.",
  },
  {
    question: "Como funciona o perfil de interesses?",
    answer:
      "Cada participante marca do que gosta numa lista com centenas de opções, de esportes a livros, séries e plantas, e informa os tamanhos de roupa e calçado. Quem tirou a pessoa vê o perfil dela em destaque, e ainda dá para deixar observações, como “não gosto de perfume doce”.",
  },
  {
    question: "Dá para definir o valor do presente e a data da troca?",
    answer:
      "Sim. A data da troca é obrigatória, e você pode informar um valor sugerido, o local e as regras da brincadeira. Tudo aparece para a turma no link.",
  },
  {
    question: "E se alguém entrar ou sair depois do sorteio?",
    answer:
      "Corrigir um nome é livre. Para incluir ou tirar alguém, você refaz o sorteio, e a turma descobre o novo resultado pelo mesmo link.",
  },
  {
    question: "Serve para amigo oculto da família, da firma ou da escola?",
    answer:
      "Serve. Amigo secreto ou amigo oculto, a brincadeira é a mesma. Quem não tem celular pode participar pelo aparelho de outra pessoa: um responsável entra pelo próprio nome e depois, pelo mesmo link, pelo nome dos filhos ou dos avós.",
  },
  {
    question: "Precisa instalar algum aplicativo?",
    answer:
      "Não. O Sorteco funciona no navegador, no celular ou no computador.",
  },
] as const;
