import { NextResponse } from "next/server";

import { backendRequest } from "@/lib/auth/backend";

import {
  readJson,
  successResponse,
} from "@/lib/auth/route-utils";

import {
  requireTaskSession,
  validateTaskOrigin,
  handleTaskRouteError,
} from "@/lib/tasks/route-utils";

import {
  validateTaskId,
  validateUpdateTask,
} from "@/lib/tasks/validation";

import type { Task } from "@/types/task";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(
  _request: Request,
  context: RouteContext
) {
  try {
    const token = await requireTaskSession();

    const params = await context.params;

    const id = validateTaskId(params.id);

    const task = await backendRequest<Task>(
      `/tasks/${id}`,
      {
        method: "GET",
        token,
      }
    );

    return successResponse(task);
  } catch (error) {
    return handleTaskRouteError(error);
  }
}

export async function PATCH(
  request: Request,
  context: RouteContext
) {
  try {
    validateTaskOrigin(request);

    const token = await requireTaskSession();

    const params = await context.params;

    const id = validateTaskId(params.id);

    const body = await readJson(request);

    const data = validateUpdateTask(body);

    const task = await backendRequest<Task>(
      `/tasks/${id}`,
      {
        method: "PATCH",
        token,
        body: JSON.stringify(data),
      }
    );

    return successResponse(task);
  } catch (error) {
    return handleTaskRouteError(error);
  }
}

export async function DELETE(
  request: Request,
  context: RouteContext
) {
  try {
    validateTaskOrigin(request);

    const token = await requireTaskSession();

    const params = await context.params;

    const id = validateTaskId(params.id);

    await backendRequest<void>(
      `/tasks/${id}`,
      {
        method: "DELETE",
        token,
      }
    );

    return new NextResponse(null, {
      status: 204,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return handleTaskRouteError(error);
  }
}
