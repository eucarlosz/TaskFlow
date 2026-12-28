
import {
  backendRequest,
  BackendError,
} from "@/lib/auth/backend";

import { createSession } from "@/lib/auth/session";

import {
  errorResponse,
  successResponse,
  validateOrigin,
  readJson,
  handleRouteError,
} from "@/lib/auth/route-utils";

import type {
  TokenResponse,
  User,
} from "@/types/auth";

export async function POST(request: Request) {
  try {
    if (!validateOrigin(request)) {
      return errorResponse(
        "Origem da solicitação não permitida.",
        403
      );
    }

    const body = await readJson(request);

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const password =
      typeof body.password === "string"
        ? body.password
        : "";

    if (
      !email ||
      email.length > 254 ||
      !password ||
      password.length > 128
    ) {
      return errorResponse(
        "Informe um e-mail e uma senha válidos.",
        400
      );
    }

    const token = await backendRequest<TokenResponse>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({
          email,
          password,
        }),
      }
    );

    if (
      typeof token.access_token !== "string" ||
      !token.access_token ||
      !Number.isFinite(token.expires_in) ||
      token.expires_in <= 0
    ) {
      throw new BackendError(
        502,
        "Resposta inválida do servidor."
      );
    }

    const user = await backendRequest<User>(
      "/auth/me",
      {
        method: "GET",
        token: token.access_token,
      }
    );

    await createSession(
      token.access_token,
      token.expires_in
    );

    return successResponse({
      user,
      message: "Login realizado com sucesso.",
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
