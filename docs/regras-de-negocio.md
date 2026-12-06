# Sorteco — Regras de negócio (MVP)

App web de amigo secreto com perfil de interesses por participante. Stack e arquitetura: ver `docs/arquitetura.md`.

## Papéis

- **Anfitrião:** cria e administra o evento. **Tem conta** (login pelo Google ou por magic link). Sempre participa do sorteio.
- **Participante:** **não tem conta.** Entra pelo link do evento e escolhe o próprio nome numa lista. Funciona na base da confiança.

## Conta do anfitrião

- Login via **Google** ou **magic link por e-mail** (sem senha). Um fluxo só para entrar e se cadastrar.
- Magic link:
  - A conta só é criada quando o link é clicado (prova posse do e-mail). No primeiro acesso, pergunta o nome.
  - Token de uso único, válido por **15 minutos**; no banco, só o hash sha256.
  - O link abre uma página com botão **"Entrar"** (não loga sozinho), para scanners de e-mail não queimarem o token.
  - Funciona em outro aparelho (pede no computador, abre no celular).
  - Rate limit por IP e por e-mail (hasheado).
- Uma conta por e-mail: Google e magic link com o mesmo e-mail são a mesma conta.
- Sessão de **30 dias**, renovada a cada uso.
- Área **"Meus eventos"** lista os eventos do anfitrião.

## Evento

- Campos:
  - **Obrigatórios:** nome, data da troca de presentes.
  - **Opcionais (informativos):** valor sugerido mín./máx., local, descrição/regras.
- O valor sugerido é só informativo — não filtra nem bloqueia nada.
- O anfitrião pode **excluir o evento** a qualquer momento.
- Após a data da troca, o evento fica **arquivado** (modo leitura, seção "Eventos passados"), calculado a partir da data — sem job agendado.

## Cadastro de participantes (pelo anfitrião)

- **Só o anfitrião cadastra participantes.** Ninguém se auto-cadastra.
- O **anfitrião entra automaticamente** na lista, com o nome da conta (editável):
  - Aparece fixo no topo, com o selo **"Você (anfitrião)"**.
  - Texto acima do campo de adicionar: *"Você já está na lista! Agora adicione os outros participantes."*
- Cadastro em lote: campo para **colar uma lista** (um nome por linha), além de adicionar um por um.
- **Nomes únicos** dentro do evento (comparação sem maiúsculas/acentos). Para duplicatas, o anfitrião diferencia ("Ana Souza" / "Ana Lima", "Ana (tia)").
- Aviso de possível duplicata pelo primeiro nome: *"O nome 'Luiz' parece já estar na lista como 'Luiz Fernando (você)'. Adicionar mesmo assim?"*
- **Antes do sorteio:** adicionar, editar e remover à vontade.
- **Depois do sorteio:**
  - **Corrigir nome** é permitido sem refazer o sorteio.
  - **Adicionar ou remover** participante exige **refazer o sorteio**.

## Link do evento

- Um link único e compartilhável por evento. Quem o abre vê a lista de nomes.
- O anfitrião pode **gerar um novo link**; o anterior para de funcionar.

## Entrada do participante ("escolha seu nome")

- O participante abre o link e **clica no próprio nome**. Sem senha, sem PIN, sem e-mail.
- **Checkbox de confirmação** obrigatório antes de entrar (botão desabilitado até marcar):
  - Data da troca **em dezembro:** "Juro pelo Papai Noel que sou **Ana Souza**, e não um curioso espiando o amigo secreto dos outros."
  - **Resto do ano:** "Sou **Ana Souza** de verdade, e não um curioso espiando o amigo secreto dos outros."
- **O aparelho lembra quem já entrou** (cookie, só para experiência — não é credencial):
  - Topo da tela do evento, sempre visível: **"Você está como: Ana Souza"** + botão por extenso **[ Trocar de pessoa ]**.
  - Tela "Trocar de pessoa":
    - **"Já entraram neste aparelho":** um toque → confirmação **"Quer mesmo entrar como Bruno?"** (sem checkbox de novo).
    - **"Outra pessoa":** lista completa; escolher um nome novo passa pelo checkbox.
  - **Não existe "sair deste aparelho"** — nomes ficam lembrados (desincentiva ficar trocando).
- Caso de uso esperado: um responsável entra pelo próprio nome e depois pelo de filhos/pais/avós para ajudá-los.

## Sorteio

- **Manual**: o anfitrião clica em "Sortear agora!".
- Mínimo de **3 participantes**.
- **Ciclo único** (A→B→C→…→A), sem subgrupos fechados. **Sem restrições** de pares.
- O anfitrião pode **refazer o sorteio inteiro** (libera adicionar/remover participantes e sorteia de novo).
- **Ninguém vê o resultado completo**, nem o anfitrião.
- **Revelação em dois passos:** depois de entrar, o nome sorteado fica escondido atrás de **"Revelar quem eu tirei"**. Protege clique em nome errado e permite que um responsável mexa no perfil de outra pessoa sem ver o sorteio dela.
- O anfitrião vê a **lista nominal de quem já revelou** o próprio resultado (✓/✗).

## Perfil de interesses (por participante, por evento)

- Preenchido **somente pelo próprio participante** (após escolher o nome). O anfitrião não edita perfis pelo painel.
- **Catálogo** com até 3 níveis: Categoria → Subcategoria → Item; folhas em qualquer nível.
- Só se marca o que a pessoa **curte** (não existe "não curto"; o que ela não quer ganhar vai nas observações).
- Semântica: marcar um nível alto (ex.: "Corrida") = "gosto disso de forma geral". Marcar itens = "isso em particular". Ambos podem coexistir.
- Complementos (todos opcionais):
  - **Tamanhos:** camiseta (PP–XGG), calça (número), calçado (número).
  - **Observações:** texto livre, com exemplo no campo: *"Ex.: torço pro Grêmio, uso tênis 40, não gosto de perfume doce"*.
- **"+ Outro":** no fim de cada categoria e subcategoria aberta. Abre um campo curto (até 40 caracteres) e o texto vira um chip marcado ali mesmo, removível com um toque. Até 5 por lugar. Quem compra vê no contexto: *"Futebol › Times: Sport Recife"*.
- **Busca** no topo do seletor, por qualquer categoria, subcategoria ou item (sem acento/maiúscula). Sem resultado, oferece *"Não achou? Adicionar 'xadrez gigante' como outro interesse"* (vai para uma área geral "Outros").
- Subcategorias com itens são expansíveis (setinha), no mesmo padrão das categorias.
- Visibilidade: dentro do evento, **todos veem os perfis de todos**; após o sorteio, o perfil do sorteado aparece **em destaque** para quem o tirou.
- Perfis não são reaproveitados entre eventos.

### Manutenção do catálogo

- Catálogo **só no código** (constante TypeScript), versionado no git. O banco guarda apenas as escolhas (slug).
- Cada nó tem **slug estável** (ex.: `esportes.corrida.tenis`).
- Nós nunca são apagados: viram **`deprecated`** (somem da seleção nova, continuam visíveis em perfis que já os tinham).
- Tamanho: catálogo **grande** (~25 categorias, ~200+ subcategorias, ~900+ itens), **sem limite** de itens por subcategoria.
- **Nomes próprios permitidos:** franquias (Harry Potter, Star Wars, Pokémon...), plataformas (PlayStation, Xbox, Nintendo), artistas (K-pop) e **times de futebol** (brasileiros, seleções, internacionais).
- Os textos de "+ Outro" também servem de sinal para evoluir o catálogo (o que muita gente digita vira item).

## Comunicação

- **Sem e-mails para participantes** (não temos o e-mail deles) e **sem e-mails automáticos para o anfitrião**. O único e-mail do sistema é o magic link.
- O anfitrião tem mensagens prontas, cada uma com dois botões lado a lado: **WhatsApp** (link `wa.me` com texto) e **Copiar mensagem**:
  - **Convidar:** "Psiu! O amigo secreto da Família 2026 já tem lista. Entre, escolha seu nome e marque do que você gosta: [link]"
  - **Sorteio feito:** "Saiu o sorteio! Entre, escolha seu nome e descubra quem você tirou: [link]"
  - **Cobrar quem não viu:** "Ana, Bruno e Carlos ainda não viram quem tiraram! [link]"

## Backlog (pós-MVP)

- Itens específicos na lista com link e preview automático (Open Graph).
- Integração com APIs de e-commerce (Amazon, Mercado Livre).
- Remoção/inclusão de participante sem refazer o sorteio inteiro.
- Restrições no sorteio (pares proibidos / grupos).
- Perguntas anônimas para quem você tirou.
- Duplicar evento com convite aos participantes anteriores.
- Transferir o papel de anfitrião.
- E-mails para o anfitrião (lembrete de sortear, lembrete antes da troca).
- Histórico de acesso do participante ("seu resultado foi aberto 2 vezes").
- Mascote: macaco chamado "Sorteco", pose principal "psiu" (🙊 / dedo na boca). Poses: psiu (logo/home), comemorando (revelação), pensativo (estados vazios), confuso (erros/404).
- Modo escuro.
