import { PARTICIPANT_NAME_MAX_LENGTH, shortName } from "utils/names";
import postgres from "infra/postgres";
import user, { type User } from "models/user";
import { DEFAULT_USER_FEATURES } from "models/authorization";
import { ForbiddenError } from "infra/errors";
import type { GoogleProfile } from "infra/google-oauth";

// O que acontece depois que o Google confirma quem está do outro lado. Recebe
// um perfil já conferido (ver `infra/google-oauth`) e devolve a conta com que
// a sessão vai ser aberta. Três caminhos, nesta ordem:
//
// 1. Já existe conta ligada a esta conta do Google (pelo `sub`).
// 2. Existe conta com o mesmo e-mail, criada pelo magic link: ela é ligada.
// 3. Não existe nada: nasce uma conta de anfitrião com os dois primeiros
//    nomes do Google.
async function signIn(profile: GoogleProfile): Promise<User> {
  requireVerifiedEmail(profile);

  // Pelo `sub`, e o e-mail guardado não muda se mudou lá: trocá-lo por conta
  // própria poderia esbarrar em outra conta nossa que já usa o endereço novo.
  const linkedUser = await user.findOneByGoogleSub(profile.sub);
  if (linkedUser) return linkedUser;

  const existingUser = await user.findOneByEmailOrNull(profile.email);
  if (existingUser)
    return await user.linkGoogleSub(existingUser.id, profile.sub);

  return await createAccount(profile);
}

// Sem esta checagem o login pelo Google viraria um jeito de entrar na conta de
// outra pessoa: bastaria uma conta Google declarando o e-mail da vítima.
function requireVerifiedEmail(profile: GoogleProfile) {
  if (!profile.emailVerified) {
    throw new ForbiddenError({
      message: "O Google não confirmou que este e-mail é seu.",
      action:
        "Verifique o e-mail na sua conta do Google, ou entre com o link por e-mail.",
    });
  }
}

async function createAccount(profile: GoogleProfile): Promise<User> {
  try {
    const results = await postgres.query<User>({
      text: `
        INSERT INTO
          users (email, name, google_sub, features)
        VALUES
          ($1, $2, $3, $4)
        RETURNING
          *
        ;`,
      values: [
        user.validateEmail(profile.email),
        // Só os dois primeiros nomes: é assim que o anfitrião entra na lista
        // da turma, e a tela de boas-vindas deixa corrigir.
        shortName(profile.name ?? "")
          .slice(0, PARTICIPANT_NAME_MAX_LENGTH)
          .trim() || null,
        profile.sub,
        DEFAULT_USER_FEATURES,
      ],
    });

    return results.rows[0];
  } catch (error) {
    // Dois logins simultâneos (duas abas) passam os dois pelas consultas acima
    // e a constraint derruba o segundo. A conta que o primeiro criou é a certa.
    if (!postgres.isUniqueViolation(error)) throw error;

    const raced = await user.findOneByGoogleSub(profile.sub);
    if (raced) return raced;

    const byEmail = await user.findOneByEmailOrNull(profile.email);
    if (byEmail) return await user.linkGoogleSub(byEmail.id, profile.sub);

    throw error;
  }
}

const googleSignIn = {
  signIn,
};

export default googleSignIn;
