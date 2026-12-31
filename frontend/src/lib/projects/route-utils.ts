import "server-only";

import { BackendError } from "@/lib/auth/backend";

import {
  getSession,
  deleteSession,
} from "@/lib/auth/session";

import {
  errorResponse,
  handleRouteError,
  validateOrigin,
} from "@/lib/auth/route-utils";

export async function requireProjectSession(): Promise<string> {
  const token = await getSession();

  if (!token) {
    throw new BackendError(
      401,
      "Sua sessão expirou. Entre novamente."
    );
  }

  return token;
}

export function validateProjectOrigin(request: Request): void {
  if (!validateOrigin(request)) {
    throw new BackendError(
      403,
      "Origem da solicitação não autorizada."
    );
  }
}

export async function handleProjectRouteError(error: unknown) {
  if (error instanceof BackendError) {
    if (error.status === 401) {
      await deleteSession();

      return errorResponse(
        "Sua sessão expirou. Entre novamente.",
        401
      );
    }

    if (error.status === 404) {
      return errorResponse(
        "Projeto não encontrado.",
        404
      );
    }

    if (error.status === 409) {
      return errorResponse(
        "Não foi possível concluir a operação. Verifique as tarefas vinculadas ao projeto.",
        409
      );
    }
  }

  return handleRouteError(error);
}
