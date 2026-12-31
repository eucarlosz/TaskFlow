import { Suspense } from "react";
import { connection } from "next/server";

import { getTasks } from "@/lib/tasks";
import { getProjects } from "@/lib/projects";

import { CalendarWorkspace } from "@/components/calendar/calendar-workspace";

export const metadata = {
  title: "Calendário",
  description: "Organize suas tarefas e acompanhe seus prazos.",
};

async function CalendarContent() {
  await connection();

  const [tasks, projects] = await Promise.all([
    getTasks(),
    getProjects(),
  ]);

  const initialDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return (
    <CalendarWorkspace
      initialTasks={tasks}
      projects={projects}
      initialDate={initialDate}
    />
  );
}

function CalendarSkeleton() {
  return (
    <div
      role="status"
      aria-label="Carregando calendário"
      className="animate-pulse space-y-6"
    >
      <div className="h-40 rounded-3xl bg-surface" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-32 rounded-2xl border border-border bg-surface"
          />
        ))}
      </div>

      <div className="h-[650px] rounded-3xl border border-border bg-surface" />
    </div>
  );
}

export default function CalendarPage() {
  return (
    <Suspense fallback={<CalendarSkeleton />}>
      <CalendarContent />
    </Suspense>
  );
}
