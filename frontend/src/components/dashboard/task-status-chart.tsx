
"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { ChartPie } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import type { TaskStats } from "@/types/task";

interface TaskStatusChartProps {
  stats: TaskStats;
}

export function TaskStatusChart({
  stats,
}: TaskStatusChartProps) {
  const reducedMotion = useReducedMotion();

  const data = [
    {
      name: "Pendentes",
      value: stats.pending,
      color: "var(--warning)",
    },
    {
      name: "Em andamento",
      value: stats.inProgress,
      color: "var(--info)",
    },
    {
      name: "Concluídas",
      value: stats.completed,
      color: "var(--success)",
    },
  ];

  const chartData =
    stats.total > 0
      ? data.filter((item) => item.value > 0)
      : [
          {
            name: "Sem tarefas",
            value: 1,
            color: "var(--surface-elevated)",
          },
        ];

  return (
    <motion.section
      initial={{
        opacity: reducedMotion ? 1 : 0,
        y: reducedMotion ? 0 : 15,
      }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reducedMotion ? 0 : 0.4,
      }}
      className="min-w-0 rounded-2xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary-light">
          <ChartPie size={22} />
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold">
            Distribuição de tarefas
          </h3>

          <p className="mt-1 text-xs text-muted">
            Acompanhe suas atividades por status.
          </p>
        </div>
      </div>

      <div className="relative mt-6 h-[260px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={78}
              outerRadius={105}
              paddingAngle={stats.total > 0 ? 4 : 0}
              cornerRadius={6}
              stroke="none"
              isAnimationActive={!reducedMotion}
              animationDuration={900}
            >
              {chartData.map((item) => (
                <Cell
                  key={item.name}
                  fill={item.color}
                />
              ))}
            </Pie>

            {stats.total > 0 && (
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "12px",
                  color: "var(--foreground)",
                }}
                itemStyle={{
                  color: "var(--foreground)",
                }}
              />
            )}
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-4xl font-semibold tabular-nums">
            {stats.total}
          </span>

          <span className="mt-1 text-xs text-muted">
            Total de tarefas
          </span>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {data.map((item) => {
          const percentage =
            stats.total > 0
              ? Math.round(
                  (item.value / stats.total) * 100
                )
              : 0;

          return (
            <div
              key={item.name}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor: item.color,
                  }}
                />

                <span className="text-sm text-muted">
                  {item.name}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold tabular-nums">
                  {item.value}
                </span>

                <span className="w-10 text-right font-mono text-xs text-muted">
                  {percentage}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {stats.total === 0 && (
        <p className="mt-5 border-t border-border pt-4 text-center text-xs text-muted">
          Seus indicadores aparecerão conforme você
          cadastrar tarefas.
        </p>
      )}
    </motion.section>
  );
}
