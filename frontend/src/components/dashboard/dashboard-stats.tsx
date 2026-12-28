
import { StatsCard } from "@/components/dashboard/stats-card";

import type { TaskStats } from "@/types/task";

interface DashboardStatsProps {
  stats: TaskStats;
}

export function DashboardStats({
  stats,
}: DashboardStatsProps) {
  function percentage(value: number) {
    return stats.total > 0
      ? Math.round((value / stats.total) * 100)
      : 0;
  }

  return (
    <section aria-labelledby="dashboard-stats-title">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="dashboard-stats-title"
            className="font-display text-xl font-semibold"
          >
            Visão geral das tarefas
          </h2>

          <p className="mt-1 text-xs text-muted">
            Acompanhe o desempenho do seu workspace.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-success" />

          <span className="text-xs text-muted">
            Dados atualizados na consulta
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Total de tarefas"
          value={stats.total}
          description="Todas as suas atividades"
          variant="total"
          percentage={stats.total > 0 ? 100 : 0}
          index={0}
        />

        <StatsCard
          title="Pendentes"
          value={stats.pending}
          description="Aguardando início"
          variant="pending"
          percentage={percentage(stats.pending)}
          index={1}
        />

        <StatsCard
          title="Em andamento"
          value={stats.inProgress}
          description="Atividades em execução"
          variant="progress"
          percentage={percentage(stats.inProgress)}
          index={2}
        />

        <StatsCard
          title="Concluídas"
          value={stats.completed}
          description="Atividades finalizadas"
          variant="completed"
          percentage={stats.completionRate}
          index={3}
        />
      </div>
    </section>
  );
}
