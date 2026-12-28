
import { Suspense } from "react";

import {
  ArrowUpRight,
  Layers3,
  ListTodo,
} from "lucide-react";

import { requireUser } from "@/lib/auth/require-user";

import {
  getTasks,
  calculateTaskStats,
} from "@/lib/tasks";

import { WelcomeBanner } from "@/components/dashboard/welcome-banner";
import { DashboardStats } from "@/components/dashboard/dashboard-stats";
import { DashboardCharts } from "@/components/dashboard/dashboard-charts";

export const metadata = {
  title: "Visão geral",
};

async function DashboardContent() {
  const [user, tasks] = await Promise.all([
    requireUser(),
    getTasks(),
  ]);

  const stats = calculateTaskStats(tasks);

  const firstName = user.name
    .trim()
    .split(/\s+/)[0];

  return (
    <div className="space-y-8">
      <WelcomeBanner firstName={firstName} />

      <DashboardStats stats={stats} />

      <DashboardCharts
        tasks={tasks}
        stats={stats}
      />

      <div className="grid gap-5 md:grid-cols-2">
        <article className="rounded-2xl border border-border bg-surface p-6">
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-primary/10 p-3 text-primary-light">
              <ListTodo size={23} />
            </div>

            <ArrowUpRight
              size={19}
              className="text-muted"
            />
          </div>

          <h3 className="mt-5 text-lg font-semibold">
            Minhas tarefas
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-muted">
            Acompanhe suas atividades e mantenha
            o foco no que realmente importa.
          </p>

          <span className="mt-5 inline-block rounded-lg bg-surface-elevated px-3 py-1.5 text-xs text-muted">
            Em desenvolvimento
          </span>
        </article>

        <article className="rounded-2xl border border-border bg-surface p-6">
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-primary/10 p-3 text-primary-light">
              <Layers3 size={23} />
            </div>

            <ArrowUpRight
              size={19}
              className="text-muted"
            />
          </div>

          <h3 className="mt-5 text-lg font-semibold">
            Seus projetos
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-muted">
            Centralize seus projetos e acompanhe
            cada etapa do seu planejamento.
          </p>

          <span className="mt-5 inline-block rounded-lg bg-surface-elevated px-3 py-1.5 text-xs text-muted">
            Em desenvolvimento
          </span>
        </article>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Carregando dashboard"
      className="space-y-8"
    >
      <div className="h-[280px] animate-pulse rounded-3xl border border-border bg-surface" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-56 animate-pulse rounded-2xl border border-border bg-surface"
          />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <div
            key={index}
            className="h-[460px] animate-pulse rounded-2xl border border-border bg-surface"
          />
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="h-48 animate-pulse rounded-2xl border border-border bg-surface" />

        <div className="h-48 animate-pulse rounded-2xl border border-border bg-surface" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
