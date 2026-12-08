import { randomUUID } from "node:crypto";
import orchestrator from "tests/orchestrator";
import googleSignIn from "models/googleSignIn";
import user from "models/user";
import { DEFAULT_USER_FEATURES } from "models/authorization";
import { ForbiddenError } from "infra/errors";
import type { GoogleProfile } from "infra/google-oauth";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

// O model é chamado direto, e não pela rota: o caminho feliz depende de o
// Google emitir um `code`, o que não acontece na suíte. O perfil que ele
// recebe já vem conferido por `infra/google-oauth`, então aqui é montado à mão.
function googleProfile(overrides: Partial<GoogleProfile> = {}): GoogleProfile {
  return {
    sub: randomUUID(),
    email: `${randomUUID()}@example.com`,
    emailVerified: true,
    name: "Marina Andrade",
    ...overrides,
  };
}

describe("googleSignIn.signIn", () => {
  test("E-mail que o Google não confirma não entra nem cria conta", async () => {
    const profile = googleProfile({ emailVerified: false });

    await expect(googleSignIn.signIn(profile)).rejects.toThrow(ForbiddenError);

    expect(await user.findOneByGoogleSub(profile.sub)).toBeNull();
    expect(await user.findOneByEmailOrNull(profile.email)).toBeNull();
  });

  test("E-mail sem conta cria uma conta de anfitrião com o nome do Google", async () => {
    const profile = googleProfile({ name: "Rafael Nogueira" });

    const createdUser = await googleSignIn.signIn(profile);

    expect(createdUser.email).toBe(profile.email);
    expect(createdUser.name).toBe("Rafael Nogueira");
    expect(createdUser.google_sub).toBe(profile.sub);
    expect(createdUser.features).toEqual(DEFAULT_USER_FEATURES);
  });

  test("Nome longo do Google vira só os dois primeiros nomes", async () => {
    const createdUser = await googleSignIn.signIn(
      googleProfile({ name: "Luiz Fernando de Matos Carvalho" }),
    );

    expect(createdUser.name).toBe("Luiz Fernando");
  });

  test("Perfil sem nome cria conta com nome nulo, para perguntar depois", async () => {
    const createdUser = await googleSignIn.signIn(
      googleProfile({ name: null }),
    );

    expect(createdUser.name).toBeNull();
  });

  test("Conta criada pelo magic link é ligada à conta do Google", async () => {
    const existingUser = await orchestrator.createUser({
      email: "ligar@example.com",
      name: "Bia Costa",
    });

    const signedIn = await googleSignIn.signIn(
      googleProfile({ email: "Ligar@example.com", name: "Beatriz C." }),
    );

    expect(signedIn.id).toBe(existingUser.id);
    expect(signedIn.google_sub).not.toBeNull();
    // O nome que a pessoa escolheu aqui fica.
    expect(signedIn.name).toBe("Bia Costa");
  });

  test("Segundo login pelo mesmo sub devolve a mesma conta", async () => {
    const profile = googleProfile();

    const first = await googleSignIn.signIn(profile);
    const second = await googleSignIn.signIn({
      ...profile,
      email: "trocou@example.com",
    });

    expect(second.id).toBe(first.id);
    expect(second.email).toBe(first.email);
  });
});
