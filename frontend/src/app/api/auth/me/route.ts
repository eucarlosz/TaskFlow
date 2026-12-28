
import {
  backendRequest,
  BackendError,
} from "@/lib/auth/backend";

import {
  getSession,
  deleteSession,
} from "@/lib/auth/session";

import {
  errorResponse,
  successResponse,
  handleRouteError,
} from "@/lib/auth/route-utils";

import type { User } from "@/types/auth";

export async function GET() {
  try {
    const token = await getSession();

    if (!token) {
      return errorResponse(
        "Você precisa entrar na sua conta.",
        401
      );
    }

    const user = await backendRequest<User>(
      "/auth/me",
      {
        method: "GET",
        token,
      }
    );

    return successResponse({
      user,
      message: "Sessão autenticada.",
    });
  } catch (error) {
    if (
      error instanceof BackendError &&
      error.status === 401
    ) {
      await deleteSession();

      return errorResponse(
        "Sua sessão expirou. Entre novamente.",
        401
      );
    }

    return handleRouteError(error);
  }
}
