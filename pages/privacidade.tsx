import Link from "next/link";
import LegalPage, {
  DataTable,
  Section,
  SupportLink,
} from "components/LegalPage";

// A política descreve o que o sistema faz de verdade, não o que é comum
// escrever. Cada prazo aqui tem uma constante ou coluna correspondente no
// código (`models/session.ts`, `models/loginToken.ts`, `models/rateLimit.ts`,
// `utils/deviceParticipants.ts`, `infra/controller.ts`); mudar um deles sem
// mudar esta página é fazer a página mentir. Ao mudar o texto, atualize
// `LEGAL_LAST_UPDATED` em `utils/legalEntity.ts`.

export default function Privacidade() {
  return (
    <LegalPage
      path="/privacidade"
      title="Política de Privacidade"
      intro="O que o Sorteco guarda, quem vê, por quanto tempo e como você apaga."
    >
      <Section number={1} title="Em resumo">
        <p>
          O Sorteco organiza amigo secreto. Quem organiza, o anfitrião, cria uma
          conta, cadastra o nome de cada participante e compartilha um link. Os
          participantes não criam conta: abrem o link, escolhem o próprio nome
          e, se quiserem, contam do que gostam e quais são os seus tamanhos.
        </p>
        <p>
          Não vendemos dados, não mostramos anúncios, não usamos cookie de
          publicidade e não fazemos perfil de comportamento. O resultado do
          sorteio fica guardado no sistema, mas cada pessoa vê só quem ela
          tirou. Nem o anfitrião vê o resultado dos outros.
        </p>
        <p>
          Esta página vale para o site sorteco.com.br e para as páginas de
          evento abertas pelo link (<code>/e/...</code>).
        </p>
      </Section>

      <Section number={2} title="Quem é o controlador">
        <p>
          O responsável identificado no topo desta página é o controlador dos
          dados tratados aqui, na definição do art. 5º, VI da LGPD (Lei
          13.709/2018), e acumula a função de encarregado (art. 41). O canal
          para qualquer assunto de dados pessoais, inclusive os pedidos do item
          8, é <SupportLink />.
        </p>
        <p>
          O anfitrião decide quem entra no evento e digita o nome de cada
          pessoa. Ele deve cadastrar só quem de fato vai participar e
          compartilhar o link apenas com o grupo.
        </p>
      </Section>

      <Section number={3} title="O que coletamos, e por quê">
        <p>
          <strong>Se você organiza um evento</strong> e tem conta:
        </p>
        <DataTable
          columns={["Dado", "De onde vem", "Para quê"]}
          rows={[
            [
              "Nome e e-mail",
              "Você digita, ou vem da sua conta Google se escolher entrar por ela",
              "Identificar sua conta e mandar o link de entrada por e-mail",
            ],
            [
              "Identificador da sua conta Google",
              "Só se você entrar pelo Google",
              "Reconhecer a mesma conta nos próximos logins. Não temos acesso à sua senha do Google nem a nada além de nome, e-mail e foto de perfil, e a foto não é guardada",
            ],
            [
              "Dados do evento",
              "Você preenche",
              "Nome, data da troca, faixa de valor, local e descrição, que aparecem para quem tem o link",
            ],
            [
              "Nomes dos participantes",
              "Você digita",
              "Montar a lista em que cada um escolhe o próprio nome, e fazer o sorteio",
            ],
          ]}
        />
        <p className="pt-2">
          <strong>Se você participa</strong> de um evento pelo link:
        </p>
        <DataTable
          columns={["Dado", "De onde vem", "Para quê"]}
          rows={[
            [
              "Seu nome",
              "Digitado pelo anfitrião",
              "Você se encontrar na lista, e o sorteio saber quem é quem",
            ],
            [
              "Seus interesses, tamanhos e observações",
              "Você marca e escreve, se quiser. Tudo é opcional",
              "Ajudar quem tirou você a acertar o presente. Esse perfil aparece para todos do evento",
            ],
            [
              "Quem você tirou, e quando revelou",
              "Gerado pelo sorteio",
              "Mostrar o resultado só para você. O anfitrião vê apenas se você já revelou, não quem você tirou",
            ],
          ]}
        />
        <p className="pt-2">
          <strong>De todo mundo</strong>, para o serviço funcionar: o endereço
          IP, usado para limitar quantas requisições um mesmo ponto faz e conter
          abuso. Ele não é guardado como veio: o que vai para o banco é um
          resumo criptográfico (hash sha256), que serve para contar e não para
          identificar de volta.
        </p>
        <p>
          Nossos registros de erro não levam nome, e-mail nem o conteúdo dos
          perfis.
        </p>
      </Section>

      <Section number={4} title="Com que base legal">
        <DataTable
          columns={["Tratamento", "Base legal (art. 7º da LGPD)", "Observação"]}
          rows={[
            [
              "Conta do anfitrião e dados do evento",
              "Execução de contrato (inciso V)",
              "Sem esses dados não há serviço a prestar",
            ],
            [
              "Nome do participante",
              "Legítimo interesse (inciso IX)",
              "Organizar a brincadeira para a qual a pessoa foi convidada. Quem não quiser participar pode pedir para sair da lista",
            ],
            [
              "Interesses, tamanhos e observações",
              "Consentimento (inciso I)",
              "Preencher é opcional e é o consentimento. Ele é revogável a qualquer momento: basta apagar pelo próprio link (item 8)",
            ],
            [
              "Limite de requisições e contenção de abuso",
              "Legítimo interesse (inciso IX)",
              "Manter o serviço de pé. Só o hash do IP é guardado",
            ],
          ]}
        />
      </Section>

      <Section number={5} title="Por quanto tempo guardamos">
        <DataTable
          columns={["O quê", "Fica até", "Depois"]}
          rows={[
            [
              "Evento, participantes, perfis e sorteio",
              "O anfitrião excluir o evento, ou a conta ser excluída",
              "Apagados de vez, todos juntos. Depois da data da troca o evento fica só para leitura, mas continua guardado até ser excluído",
            ],
            [
              "Conta do anfitrião",
              "Você pedir a exclusão",
              "Apagada junto com todos os eventos dela",
            ],
            [
              "Sessão de login",
              "30 dias, renovados a cada uso",
              "Expira sozinha. Sair encerra na hora",
            ],
            [
              "Link de entrada por e-mail",
              "15 minutos, e um uso só",
              "Perde a validade. O banco guarda só o hash, nunca o link",
            ],
            [
              "Hash do IP para o limite de requisições",
              "24 horas",
              "Apagado automaticamente",
            ],
          ]}
        />
      </Section>

      <Section number={6} title="Com quem dividimos">
        <p>
          <strong>Dentro do evento:</strong> quem tem o link vê a lista de
          participantes, os dados do evento e os perfis de interesse de todos. É
          assim que o presente fica certo. O resultado do sorteio, não: cada
          pessoa vê só o seu.
        </p>
        <p>
          <strong>Fora dele</strong>, só com os prestadores abaixo, que tratam
          dados em nosso nome e só para o que está descrito. Nenhum deles pode
          usar os dados para fim próprio.
        </p>
        <DataTable
          columns={["Prestador", "Para quê", "Onde"]}
          rows={[
            [
              "Vercel",
              "Hospedagem e execução do site; contagem anônima de acessos e medição da velocidade das páginas",
              "Funções em São Paulo. A empresa é dos Estados Unidos",
            ],
            ["Neon", "Banco de dados", "São Paulo (aws-sa-east-1)"],
            [
              "Resend",
              "Envio do e-mail com o link de entrada",
              "A empresa é dos Estados Unidos",
            ],
            [
              "Cloudflare",
              "DNS do domínio e encaminhamento do e-mail de contato",
              "A empresa é dos Estados Unidos",
            ],
            [
              "Google",
              "Login, só se você escolher entrar pela sua conta Google",
              "Estados Unidos",
            ],
          ]}
        />
        <p className="pt-1">
          <strong>Transferência internacional.</strong> Vercel, Resend,
          Cloudflare e Google são empresas estrangeiras, então parte do
          tratamento acontece fora do Brasil, com as garantias contratuais que
          esses prestadores oferecem (art. 33 da LGPD). O banco de dados fica em
          servidores em São Paulo.
        </p>
        <p>
          Também podemos divulgar dados para cumprir ordem judicial ou
          requisição legal. Fora isso, não há terceiro nenhum.
        </p>
      </Section>

      <Section number={7} title="Cookies e o que fica no seu navegador">
        <p>
          Não há cookie de publicidade, de rastreio entre sites nem de rede
          social. Por isso não há banner de consentimento: tudo o que gravamos
          no seu navegador é necessário para o serviço funcionar.
        </p>
        <DataTable
          columns={["O quê", "Quanto tempo", "Para quê"]}
          rows={[
            [
              "session_id",
              "30 dias",
              "Manter o anfitrião logado. Não é legível por scripts da página",
            ],
            [
              "google_oauth",
              "10 minutos",
              "Só durante o login pelo Google, para conferir na volta que foi você quem começou",
            ],
            [
              "sorteco_p_ (um por evento)",
              "400 dias",
              "Lembrar quem já entrou neste aparelho, para não pedir a confirmação de novo. Guarda só identificadores, não nomes",
            ],
          ]}
        />
        <p className="pt-1">
          A contagem de acessos (Vercel Analytics) e a medição de velocidade das
          páginas (Vercel Speed Insights) não usam cookie e não identificam
          ninguém. O endereço da página é reduzido antes de sair do seu
          navegador: o link de um evento vira <code>/e/[accessToken]</code>, e a
          parte secreta do link nunca chega lá.
        </p>
      </Section>

      <Section number={8} title="Seus direitos, e como exercer">
        <p>
          A LGPD (art. 18) garante a você confirmação do tratamento, acesso,
          correção, anonimização, bloqueio ou eliminação, portabilidade,
          informação sobre com quem dividimos e revogação do consentimento.
        </p>
        <p>
          <strong>Se você participa:</strong> pelo link do evento você vê,
          corrige e apaga seus interesses, tamanhos e observações quando quiser,
          sem falar com ninguém. Para sair da lista, peça ao anfitrião, que pode
          remover você, ou escreva para <SupportLink /> dizendo de qual evento
          se trata.
        </p>
        <p>
          <strong>Se você organiza:</strong> o painel deixa você corrigir os
          dados do evento, remover participantes e excluir o evento inteiro.
          Para apagar a conta, escreva para <SupportLink />.
        </p>
        <p>
          Respondemos em até 15 dias. Se achar que não tratamos bem seu pedido,
          você pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD),
          pelo site gov.br/anpd.
        </p>
      </Section>

      <Section number={9} title="Como protegemos">
        <p>
          Tudo trafega por conexão criptografada. Não guardamos senha: o
          anfitrião entra pelo Google ou por um link enviado ao e-mail. Os
          tokens de sessão e de entrada ficam no banco só como hash, então quem
          lesse o banco não conseguiria entrar em conta nenhuma com o que
          encontrasse.
        </p>
        <p>
          O link de cada evento é um código aleatório longo, que não se adivinha
          por tentativa. Cada requisição do anfitrião confere se o evento é dele
          antes de devolver qualquer coisa.
        </p>
        <p>
          Quem participa entra sem senha, na base da confiança: qualquer pessoa
          com o link consegue escolher um nome da lista. Por isso o link deve
          ficar só com o grupo.
        </p>
        <p>
          Nenhum sistema é infalível. Se acontecer um incidente de segurança que
          possa trazer risco relevante a você, comunicamos você e a ANPD, como
          manda o art. 48 da LGPD.
        </p>
      </Section>

      <Section number={10} title="Crianças e adolescentes">
        <p>
          A conta de anfitrião é para maiores de 18 anos. Amigo secreto de
          família pode ter criança na lista: nesse caso o anfitrião só deve
          cadastrar a criança ou o adolescente com o consentimento de um dos
          pais ou responsável (art. 14 da LGPD), e o perfil de interesses dela
          deve ser preenchido com o acompanhamento deles.
        </p>
        <p>
          Se você é responsável por uma criança ou adolescente cadastrado num
          evento, escreva para <SupportLink /> e removemos, sem precisar de
          justificativa.
        </p>
      </Section>

      <Section number={11} title="Mudanças nesta política">
        <p>
          Se esta página mudar, a data no topo muda junto. Quando a alteração
          for relevante para quem tem conta, avisamos por e-mail antes de ela
          passar a valer.
        </p>
        <p>
          As regras de uso do serviço estão nos{" "}
          <Link href="/termos" className="underline underline-offset-2">
            Termos de Uso
          </Link>
          .
        </p>
      </Section>
    </LegalPage>
  );
}
