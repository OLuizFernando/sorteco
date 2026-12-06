// `fetch` das telas para a nossa API: sempre JSON, e o erro já no formato de
// `infra/errors` (mensagem + ação), para a tela mostrar sem traduzir nada.
export type ApiResult<T> =
  | { ok: true; status: number; data: T }
  | {
      ok: false;
      status: number;
      error: {
        message: string;
        action: string;
        details?: Record<string, unknown>;
      };
    };

const NETWORK_ERROR = {
  message: "Não foi possível falar com o Sorteco.",
  action: "Confira sua internet e tente de novo.",
};

export async function api<T = unknown>(
  path: string,
  { method = "GET", body }: { method?: string; body?: unknown } = {},
): Promise<ApiResult<T>> {
  let response: Response;

  try {
    response = await fetch(path, {
      method,
      headers:
        body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: "same-origin",
    });
  } catch {
    return { ok: false, status: 0, error: NETWORK_ERROR };
  }

  const payload = await response.json().catch(() => null);

  if (response.ok)
    return { ok: true, status: response.status, data: payload as T };

  return {
    ok: false,
    status: response.status,
    error: {
      message: payload?.message ?? NETWORK_ERROR.message,
      action: payload?.action ?? NETWORK_ERROR.action,
      details: payload?.details,
    },
  };
}
