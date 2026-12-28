
import "server-only";

import { connection } from "next/server";
import { redirect } from "next/navigation";

import {
  backendRequest,
  BackendError,
} from "@/lib/auth/backend";

import { getSession } from "@/lib/auth/session";

import type { User } from "@/types/auth";

export async function requireUser(): Promise<User> {
  await connection();

  const token = await getSession();

  if (!token) {
    redirect("/");
  }

  try {
    return await backendRequest<User>("/auth/me", {
      method: "GET",
      token,
    });
  } catch (error) {
    if (
      error instanceof BackendError &&
      (error.status === 401 || error.status === 403)
    ) {
      redirect("/");
    }

    throw error;
  }
}
