
import { deleteSession } from "@/lib/auth/session";

import {
  errorResponse,
  successResponse,
  validateOrigin,
  handleRouteError,
} from "@/lib/auth/route-utils";

export async function POST(request: Request) {
  try {
    if (!validateOrigin(request)) {
      return errorResponse(
        "Origem da solicitação não permitida.",
        403
      );
    }

    await deleteSession();

    return successResponse({
      message: "Sessão encerrada com sucesso.",
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
