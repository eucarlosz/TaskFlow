
import { TaskStatusChart } from "@/components/dashboard/task-status-chart";

import { TaskPriorityChart } from "@/components/dashboard/task-priority-chart";

import type {
  Task,
  TaskStats,
} from "@/types/task";

interface DashboardChartsProps {
  tasks: Task[];
  stats: TaskStats;
}

export function DashboardCharts({
  tasks,
  stats,
}: DashboardChartsProps) {
  return (
    <section aria-labelledby="dashboard-charts-title">
      <div className="mb-5">
        <h2
          id="dashboard-charts-title"
          className="font-display text-xl font-semibold"
        >
          Análise de produtividade
        </h2>

        <p className="mt-1 text-xs text-muted">
          Visualize a distribuição das suas atividades
          e acompanhe suas prioridades.
        </p>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">
        <TaskStatusChart stats={stats} />

        <TaskPriorityChart tasks={tasks} />
      </div>
    </section>
  );
}
