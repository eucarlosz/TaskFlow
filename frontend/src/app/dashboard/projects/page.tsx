import { Suspense } from "react";

import { getProjects } from "@/lib/projects";
import { getTasks } from "@/lib/tasks";

import { ProjectsWorkspace } from "@/components/projects/projects-workspace";

export const metadata = {
  title: "Projetos",
  description: "Gerencie seus projetos e acompanhe seu progresso.",
};

async function ProjectsContent() {
  const [projects, tasks] = await Promise.all([
    getProjects(),
    getTasks(),
  ]);

  return (
    <ProjectsWorkspace
      initialProjects={projects}
      tasks={tasks}
    />
  );
}

function ProjectsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Carregando projetos"
      className="animate-pulse space-y-7"
    >
      <div className="h-24 rounded-2xl bg-surface" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-36 rounded-2xl border border-border bg-surface"
          />
        ))}
      </div>

      <div className="h-20 rounded-2xl bg-surface" />

      <div className="grid gap-5 md:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <div
            key={index}
            className="h-80 rounded-2xl border border-border bg-surface"
          />
        ))}
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<ProjectsSkeleton />}>
      <ProjectsContent />
    </Suspense>
  );
}
