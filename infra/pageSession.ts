import type { GetServerSidePropsContext } from "next";
import session from "models/session";
import user, { type User } from "models/user";
import { UnauthorizedError } from "infra/errors";
import controller from "infra/controller";
import { loginPathFor } from "utils/loginRedirect";

// O `getServerSideProps` das telas do anfitrião: devolve a conta da sessão do
// cookie, ou null. Cada tela aberta renova a sessão ("30 dias, renovada a cada
// uso"), no banco e no cookie, como faz o `GET /api/user`.
async function findUser(
  context: GetServerSidePropsContext,
): Promise<User | null> {
  const token = context.req.cookies?.session_id;
  if (!token) return null;

  try {
    const found = await session.findOneValidByToken(token);
    await session.renewById(found.id);
    controller.setSessionCookie(token, context.res);
    return await user.findOneById(found.user_id);
  } catch (error) {
    if (error instanceof UnauthorizedError) return null;
    throw error;
  }
}

// Tela que exige login: sem sessão, vai para /entrar e volta para cá depois.
async function requireUser(context: GetServerSidePropsContext) {
  const found = await findUser(context);

  if (!found) {
    return {
      user: null,
      redirect: {
        redirect: {
          destination: loginPathFor(context.resolvedUrl),
          permanent: false,
        },
      },
    } as const;
  }

  return { user: found, redirect: null } as const;
}

// Tela do painel: além do login, a conta precisa ter nome (é o nome do
// anfitrião na lista de cada evento).
async function requireHost(context: GetServerSidePropsContext) {
  const result = await requireUser(context);
  if (result.redirect) return result;

  if (!result.user.name) {
    return {
      user: null,
      redirect: {
        redirect: {
          destination: `/boas-vindas?next=${encodeURIComponent(context.resolvedUrl)}`,
          permanent: false,
        },
      },
    } as const;
  }

  return result;
}

// O que a tela pode receber da conta: nada além do que o `GET /api/user` daria.
export function pageUser(found: User) {
  return { id: found.id, name: found.name, email: found.email };
}

export type PageUser = ReturnType<typeof pageUser>;

const pageSession = {
  findUser,
  requireUser,
  requireHost,
};

export default pageSession;
