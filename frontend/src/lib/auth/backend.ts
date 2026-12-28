
import "server-only";

export class BackendError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "BackendError";
  }
}

function getBackendUrl(): string {
  const url = process.env.BACKEND_API_URL;

  if (!url) {
    throw new BackendError(
      500,
      "A comunicação com o servidor não foi configurada."
    );
  }

  return url.trim().replace(/\/+$/, "");
}

function getErrorMessage(status: number): string {
  switch (status) {
    case 400:
      return "Solicitação inválida.";

    case 401:
      return "E-mail ou senha inválidos.";

    case 403:
      return "Você não possui permissão.";

    case 404:
      return "Recurso não encontrado.";

    case 409:
      return "Este e-mail já está cadastrado.";

    case 422:
      return "Verifique os dados informados.";

    case 429:
      return "Muitas tentativas. Aguarde alguns instantes.";

    default:
      return "Não foi possível concluir a solicitação.";
  }
}

interface BackendRequestOptions extends RequestInit {
  token?: string;
}

export async function backendRequest<T>(
  path: string,
  options: BackendRequestOptions = {}
): Promise<T> {
  const { token, ...requestOptions } = options;

  const headers = new Headers(requestOptions.headers);

  headers.set("Accept", "application/json");

  if (requestOptions.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const url = `${getBackendUrl()}${path}`;
  const method = requestOptions.method ?? "GET";

  console.info(
    `[TaskFlow API] ${method} ${path}`
  );

  let response: Response;

  try {
    response = await fetch(url, {
      ...requestOptions,
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
  } catch (error) {
    console.error(
      "[TaskFlow API] Falha na comunicação:",
      {
        path,
        method,
        error:
          error instanceof Error
            ? error.message
            : "Erro desconhecido",
        cause:
          error instanceof Error
            ? error.cause
            : undefined,
      }
    );

    throw new BackendError(
      503,
      "Servidor indisponível. Tente novamente."
    );
  }

  console.info(
    `[TaskFlow API] ${method} ${path} - HTTP ${response.status}`
  );

  if (!response.ok) {
    throw new BackendError(
      response.status,
      getErrorMessage(response.status)
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
