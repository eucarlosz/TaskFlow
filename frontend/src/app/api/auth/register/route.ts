
import { backendRequest } from "@/lib/auth/backend";

import {
  errorResponse,
  successResponse,
  validateOrigin,
  readJson,
  handleRouteError,
} from "@/lib/auth/route-utils";

import type { User } from "@/types/auth";

export async function POST(request: Request) {
  try {
    if (!validateOrigin(request)) {
      return errorResponse(
        "Origem da solicitação não permitida.",
        403
      );
    }

    const body = await readJson(request);

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const password =
      typeof body.password === "string"
        ? body.password
        : "";

    if (name.length < 2 || name.length > 100) {
      return errorResponse(
        "Informe um nome entre 2 e 100 caracteres.",
        400
      );
    }

    if (!email || email.length > 254) {
      return errorResponse(
        "Informe um e-mail válido.",
        400
      );
    }

    if (
      password.length < 8 ||
      password.length > 128
    ) {
      return errorResponse(
        "A senha deve possuir entre 8 e 128 caracteres.",
        400
      );
    }

    const user = await backendRequest<User>(
      "/auth/register",
      {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      }
    );

    return successResponse(
      {
        user,
        message: "Conta criada com sucesso.",
      },
      201
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
