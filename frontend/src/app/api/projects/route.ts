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
  validateCreateProject,
} from "@/lib/projects/validation";

import type { Project } from "@/types/project";

export async function GET() {
  try {
    const token = await requireProjectSession();

    const projects = await backendRequest<Project[]>(
      "/projects/",
      {
        method: "GET",
        token,
      }
    );

    return successResponse(projects);
  } catch (error) {
    return handleProjectRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    validateProjectOrigin(request);

    const token = await requireProjectSession();
    const body = await readJson(request);
    const data = validateCreateProject(body);

    const project = await backendRequest<Project>(
      "/projects/",
      {
        method: "POST",
        token,
        body: JSON.stringify(data),
      }
    );

    return successResponse(project, 201);
  } catch (error) {
    return handleProjectRouteError(error);
  }
}
