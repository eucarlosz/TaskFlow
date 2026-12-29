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

export async function requireTaskSession():
  Promise<string> {
  const token = await getSession();

  if (!token) {
    throw new BackendError(
      401,
      "Sua sessão expirou. Entre novamente."
    );
  }

  return token;
}

export function validateTaskOrigin(
  request: Request
): void {
  if (!validateOrigin(request)) {
    throw new BackendError(
      403,
      "Origem da solicitação não autorizada."
    );
  }
}

export async function handleTaskRouteError(
  error: unknown
) {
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
        "Tarefa não encontrada.",
        404
      );
    }

    if (error.status === 409) {
      return errorResponse(
        "Não foi possível concluir a alteração devido a um conflito.",
        409
      );
    }
  }

  return handleRouteError(error);
}
