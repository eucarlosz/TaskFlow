import "server-only";

import { redirect } from "next/navigation";

import {
  backendRequest,
  BackendError,
} from "@/lib/auth/backend";

import { getSession } from "@/lib/auth/session";

import type { Project } from "@/types/project";

export async function getProjects(): Promise<Project[]> {
  const token = await getSession();

  if (!token) {
    redirect("/");
  }

  try {
    return await backendRequest<Project[]>(
      "/projects/",
      {
        method: "GET",
        token,
      }
    );
  } catch (error) {
    if (
      error instanceof BackendError &&
      error.status === 401
    ) {
      redirect("/");
    }

    throw error;
  }
}
