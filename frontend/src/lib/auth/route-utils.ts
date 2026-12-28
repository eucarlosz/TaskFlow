
import "server-only";

import { NextResponse } from "next/server";
import { BackendError } from "./backend";

export function errorResponse(
  message: string,
  status: number
) {
  return NextResponse.json(
    { message },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

export function successResponse(
  data: object,
  status = 200
) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export function validateOrigin(
  request: Request
): boolean {
  const origin = request.headers.get("origin");

  if (!origin) {
    return false;
  }

  return origin === new URL(request.url).origin;
}

export async function readJson(
  request: Request
): Promise<Record<string, unknown>> {
  const contentType =
    request.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    throw new BackendError(
      415,
      "Formato de solicitação inválido."
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    throw new BackendError(
      400,
      "Dados da solicitação inválidos."
    );
  }

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    throw new BackendError(
      400,
      "Dados da solicitação inválidos."
    );
  }

  return body as Record<string, unknown>;
}

export function handleRouteError(error: unknown) {
  if (error instanceof BackendError) {
    return errorResponse(
      error.message,
      error.status
    );
  }

  return errorResponse(
    "Ocorreu um erro inesperado. Tente novamente.",
    500
  );
}
