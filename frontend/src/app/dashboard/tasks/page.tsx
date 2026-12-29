import { Suspense } from "react";
import { connection } from "next/server";

import {
  requireUser,
} from "@/lib/auth/require-user";

import {
  getTasks,
} from "@/lib/tasks";

import {
  TasksWorkspace,
} from "@/components/tasks/tasks-workspace";

export const metadata = {
  title: "Minhas tarefas",
};

async function TasksContent() {
  await connection();

  await requireUser();

  const tasks = await getTasks();

  return (
    <TasksWorkspace initialTasks={tasks} />
  );
}

function TasksSkeleton() {
  return (
    <div
      role="status"
      aria-label="Carregando tarefas"
      className="space-y-8"
    >
      <div className="h-28 animate-pulse rounded-2xl bg-surface" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-40 animate-pulse rounded-2xl border border-border bg-surface"
          />
        ))}
      </div>

      <div className="h-96 animate-pulse rounded-2xl border border-border bg-surface" />
    </div>
  );
}

export default function TasksPage() {
  return (
    <Suspense fallback={<TasksSkeleton />}>
      <TasksContent />
    </Suspense>
  );
}
