
"use client";

import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { ChartNoAxesColumn } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import type { Task } from "@/types/task";

interface TaskPriorityChartProps {
  tasks: Task[];
}

export function TaskPriorityChart({
  tasks,
}: TaskPriorityChartProps) {
  const reducedMotion = useReducedMotion();

  const data = [
    {
      name: "Baixa",
      value: tasks.filter(
        (task) => task.priority === "low"
      ).length,
      color: "var(--success)",
    },
    {
      name: "Média",
      value: tasks.filter(
        (task) => task.priority === "medium"
      ).length,
      color: "var(--warning)",
    },
    {
      name: "Alta",
      value: tasks.filter(
        (task) => task.priority === "high"
      ).length,
      color: "var(--danger)",
    },
  ];

  const maxValue = Math.max(
    4,
    ...data.map((item) => item.value)
  );

  const highPriority = data[2].value;

  return (
    <motion.section
      initial={{
        opacity: reducedMotion ? 1 : 0,
        y: reducedMotion ? 0 : 15,
      }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reducedMotion ? 0 : 0.4,
        delay: reducedMotion ? 0 : 0.1,
      }}
      className="min-w-0 rounded-2xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary-light">
          <ChartNoAxesColumn size={22} />
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold">
            Prioridade das tarefas
          </h3>

          <p className="mt-1 text-xs text-muted">
            Organize suas demandas por importância.
          </p>
        </div>
      </div>

      <div className="mt-6 h-[260px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{
              top: 15,
              right: 10,
              left: -20,
              bottom: 5,
            }}
            barCategoryGap="35%"
          >
            <CartesianGrid
              vertical={false}
              stroke="var(--border)"
              strokeDasharray="4 4"
            />

            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{
                fill: "var(--muted)",
                fontSize: 12,
              }}
              tickMargin={12}
            />

            <YAxis
              allowDecimals={false}
              domain={[0, maxValue]}
              axisLine={false}
              tickLine={false}
              tick={{
                fill: "var(--muted)",
                fontSize: 11,
              }}
            />

            <Tooltip
              cursor={{
                fill: "var(--surface-elevated)",
                opacity: 0.4,
              }}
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

            <Bar
              dataKey="value"
              name="Tarefas"
              radius={[7, 7, 0, 0]}
              maxBarSize={64}
              isAnimationActive={!reducedMotion}
              animationDuration={900}
            >
              {data.map((item) => (
                <Cell
                  key={item.name}
                  fill={item.color}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
        {data.map((item) => (
          <div
            key={item.name}
            className="rounded-xl border border-border bg-background p-3"
          >
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor: item.color,
                }}
              />

              <span className="text-xs text-muted">
                {item.name}
              </span>
            </div>

            <p className="mt-2 font-display text-2xl font-semibold tabular-nums">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-5 border-t border-border pt-4 text-center text-xs text-muted">
        {tasks.length === 0
          ? "Nenhuma tarefa cadastrada."
          : `${highPriority} ${
              highPriority === 1
                ? "tarefa de alta prioridade"
                : "tarefas de alta prioridade"
            }.`}
      </p>
    </motion.section>
  );
}
