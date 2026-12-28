
import "server-only";

import { redirect } from "next/navigation";

import {
  backendRequest,
  BackendError,
} from "@/lib/auth/backend";

import { getSession } from "@/lib/auth/session";

import type {
  Task,
  TaskStats,
} from "@/types/task";

export async function getTasks(): Promise<Task[]> {
  const token = await getSession();

  if (!token) {
    redirect("/");
  }

  try {
    return await backendRequest<Task[]>("/tasks/", {
      method: "GET",
      token,
    });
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

export function calculateTaskStats(
  tasks: Task[]
): TaskStats {
  const total = tasks.length;

  const pending = tasks.filter(
    (task) => task.status === "pending"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "in_progress"
  ).length;

  const completed = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  const completionRate =
    total > 0
      ? Math.round((completed / total) * 100)
      : 0;

  return {
    total,
    pending,
    inProgress,
    completed,
    completionRate,
  };
}
