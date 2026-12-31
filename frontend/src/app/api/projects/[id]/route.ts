import { backendRequest } from "@/lib/auth/backend";

import {
  readJson,
  successResponse,
} from "@/lib/auth/route-utils";

import {
  requireProjectSession,
  validateProjectOrigin,
  handleProjectRouteError,
} from "@/lib/projects/route-utils";

import {
  validateProjectId,
  validateUpdateProject,
} from "@/lib/projects/validation";

import type { Project } from "@/types/project";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  _request: Request,
  context: RouteContext
) {
  try {
    const token = await requireProjectSession();
    const { id } = await context.params;
    const projectId = validateProjectId(id);

    const project = await backendRequest<Project>(
      `/projects/${projectId}`,
      {
        method: "GET",
        token,
      }
    );

    return successResponse(project);
  } catch (error) {
    return handleProjectRouteError(error);
  }
}

export async function PATCH(
  request: Request,
  context: RouteContext
) {
  try {
    validateProjectOrigin(request);

    const token = await requireProjectSession();
    const { id } = await context.params;
    const projectId = validateProjectId(id);

    const body = await readJson(request);
    const data = validateUpdateProject(body);

    const project = await backendRequest<Project>(
      `/projects/${projectId}`,
      {
        method: "PATCH",
        token,
        body: JSON.stringify(data),
      }
    );

    return successResponse(project);
  } catch (error) {
    return handleProjectRouteError(error);
  }
}

export async function DELETE(
  request: Request,
  context: RouteContext
) {
  try {
    validateProjectOrigin(request);

    const token = await requireProjectSession();
    const { id } = await context.params;
    const projectId = validateProjectId(id);

    await backendRequest<void>(
      `/projects/${projectId}`,
      {
        method: "DELETE",
        token,
      }
    );

    return new Response(null, {
      status: 204,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return handleProjectRouteError(error);
  }
}
