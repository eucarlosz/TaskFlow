import { Suspense } from "react";
import { getProjects } from "@/lib/projects";

import {
  KanbanWorkspace,
} from "@/components/kanban/kanban-workspace";

import { getTasks } from "@/lib/tasks";

async function KanbanContent() {
  const [tasks, projects] = await Promise.all([
    getTasks(),
    getProjects(),
  ]);

  return (
    <KanbanWorkspace initialTasks={tasks} projects={projects} />
  );
}

function KanbanSkeleton() {
  return (
    <div
      role="status"
      aria-label="Carregando Kanban"
      className="animate-pulse space-y-6"
    >
      <div className="h-10 w-56 rounded-xl bg-surface" />

      <div className="h-5 w-72 max-w-full rounded-lg bg-surface" />

      <div className="h-32 rounded-2xl border border-border bg-surface" />

      <div className="grid gap-4 xl:grid-cols-3">
        {[1, 2, 3].map((column) => (
          <div
            key={column}
            className="space-y-4 rounded-2xl border border-border p-4"
          >
            <div className="h-12 rounded-xl bg-surface" />

            <div className="h-40 rounded-xl bg-surface" />

            <div className="h-40 rounded-xl bg-surface" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function KanbanPage() {
  return (
    <Suspense fallback={<KanbanSkeleton />}>
      <KanbanContent />
    </Suspense>
  );
}
