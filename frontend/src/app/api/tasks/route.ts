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
  validateCreateTask,
} from "@/lib/tasks/validation";

import type { Task } from "@/types/task";

export async function GET() {
  try {
    const token = await requireTaskSession();

    const tasks = await backendRequest<Task[]>(
      "/tasks/",
      {
        method: "GET",
        token,
      }
    );

    return successResponse(tasks);
  } catch (error) {
    return handleTaskRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    validateTaskOrigin(request);

    const token = await requireTaskSession();

    const body = await readJson(request);

    const data = validateCreateTask(body);

    const task = await backendRequest<Task>(
      "/tasks/",
      {
        method: "POST",
        token,
        body: JSON.stringify(data),
      }
    );

    return successResponse(task, 201);
  } catch (error) {
    return handleTaskRouteError(error);
  }
}
