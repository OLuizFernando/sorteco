import Link from "next/link";
import LegalPage, { Section, SupportLink } from "components/LegalPage";

// As regras descritas aqui são as que o código aplica (mínimo de participantes,
// sorteio refeito ao mudar a lista, evento arquivado depois da data). Ver
// docs/regras-de-negocio.md. Ao mudar o texto, atualize `LEGAL_LAST_UPDATED`
// em `utils/legalEntity.ts`.

export default function Termos() {
  return (
    <LegalPage
      path="/termos"
      title="Termos de Uso"
      intro="O que o Sorteco faz, o que você se compromete a fazer e o que acontece quando algo dá errado."
    >
      <Section number={1} title="O que é o serviço">
        <p>
          O Sorteco organiza amigo secreto pela internet. O anfitrião cria uma
          conta, cadastra o evento e o nome de cada participante, e compartilha
          um link com o grupo. Cada participante abre o link, escolhe o próprio
          nome, monta um perfil do que gosta e, depois do sorteio, descobre quem
          tirou.
        </p>
        <p>
          O serviço é <strong>gratuito</strong>. Não há plano pago, assinatura
          nem cobrança de nenhum tipo.
        </p>
        <p>
          Ao criar uma conta ou usar o link de um evento, você aceita estes
          termos e a{" "}
          <Link href="/privacidade" className="underline underline-offset-2">
            Política de Privacidade
          </Link>
          .
        </p>
      </Section>

      <Section number={2} title="Quem pode usar">
        <p>
          A conta de anfitrião é para pessoas com 18 anos ou mais. Ela é
          pessoal: o acesso é pelo seu Google ou pelo seu e-mail, e o que
          acontece por ela é sua responsabilidade.
        </p>
        <p>
          Participantes não criam conta e podem ter qualquer idade. Crianças e
          adolescentes entram com o consentimento de um dos pais ou responsável,
          como explica o item 10 da Política de Privacidade.
        </p>
      </Section>

      <Section number={3} title="Como o sorteio funciona">
        <p>
          O anfitrião faz o sorteio quando quiser, com pelo menos 3
          participantes. Cada pessoa tira exatamente uma outra, ninguém tira a
          si mesmo, e o sorteio é feito pelo sistema, ao acaso.
        </p>
        <p>
          Cada participante vê só quem tirou. O anfitrião não vê o resultado de
          ninguém: vê apenas quem já revelou. Se a lista mudar depois do
          sorteio, com alguém entrando ou saindo, o sorteio precisa ser refeito,
          e o resultado anterior deixa de valer.
        </p>
        <p>Depois da data da troca, o evento fica só para leitura.</p>
      </Section>

      <Section number={4} title="A entrada pelo link é na base da confiança">
        <p>
          Participantes entram sem senha: escolhem o próprio nome e confirmam
          que são aquela pessoa. Isso deixa o Sorteco simples para qualquer
          idade, mas significa que qualquer pessoa com o link consegue escolher
          um nome da lista.
        </p>
        <p>
          Por isso, o anfitrião se compromete a compartilhar o link só com o
          grupo do evento, e cada participante, a entrar só com o próprio nome.
          Entrar como outra pessoa para espiar o resultado dela é uso indevido
          do serviço.
        </p>
      </Section>

      <Section number={5} title="O que você se compromete a fazer">
        <p>
          Usar o Sorteco para o que ele é: organizar amigo secreto. Não usá-lo
          para nada ilícito, ofensivo ou que viole direito de outra pessoa, e
          não escrever nos nomes, nas descrições ou nos perfis nada que você não
          diria ao grupo.
        </p>
        <p>
          O anfitrião cadastra só quem de fato vai participar, com nomes que
          essas pessoas reconheçam, e responde pelo que escreve nos dados do
          evento. O que for combinado no evento, como valor do presente, data e
          local da troca, é combinado entre as pessoas do grupo: o Sorteco não
          participa da troca nem responde por ela.
        </p>
        <p>
          Podemos suspender uma conta ou excluir um evento que descumpra este
          item de forma grave ou reiterada. Nesse caso avisamos o anfitrião por
          e-mail, salvo se a lei ou uma ordem judicial impedir.
        </p>
      </Section>

      <Section number={6} title="O conteúdo é de vocês">
        <p>
          Os dados do evento e os perfis de interesse pertencem a quem os
          escreveu. Não os usamos para divulgar o produto, não mostramos a
          terceiros e não vendemos nada disso. Nosso acesso técnico existe só
          para operar e dar suporte ao serviço.
        </p>
      </Section>

      <Section number={7} title="Disponibilidade, e o que fazemos quando falha">
        <p>
          Trabalhamos para o serviço estar no ar sempre. Ainda assim, dependemos
          de fornecedores de hospedagem, banco de dados e e-mail, e pode haver
          interrupção por manutenção ou por falha fora do nosso alcance. Como o
          serviço é gratuito, não há garantia contratual de disponibilidade.
        </p>
        <p>
          O que prometemos é avisar quando soubermos de um problema que afete
          você e responder por aquilo que for nossa falha, nos termos da lei.
          Nada neste documento afasta direitos que a lei garante a você.
        </p>
      </Section>

      <Section number={8} title="Encerrar a conta">
        <p>
          Você pode excluir qualquer evento pelo painel, a qualquer momento.
          Para encerrar a conta, escreva para <SupportLink />: ela é apagada
          junto com todos os eventos dela.
        </p>
      </Section>

      <Section number={9} title="Mudanças no serviço e nestes termos">
        <p>
          O produto pode mudar: recursos entram e saem. Estes termos também
          podem mudar, e a data no topo acompanha. Alterações relevantes são
          avisadas por e-mail a quem tem conta, antes de passarem a valer.
        </p>
      </Section>

      <Section number={10} title="Lei aplicável e foro">
        <p>
          Aplica-se a lei brasileira. Fica eleito o foro do seu domicílio para
          resolver qualquer questão decorrente destes termos.
        </p>
        <p>
          Antes disso, escreva para <SupportLink />. Quase tudo se resolve por
          e-mail, e bem mais rápido.
        </p>
      </Section>
    </LegalPage>
  );
}
