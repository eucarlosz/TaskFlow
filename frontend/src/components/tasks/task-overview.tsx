"use client";

import {
  ListTodo,
  Clock3,
  Timer,
  CircleCheck,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import type { Task } from "@/types/task";

interface TaskOverviewProps {
  tasks: Task[];
}

export function TaskOverview({
  tasks,
}: TaskOverviewProps) {
  const reducedMotion = useReducedMotion();

  const total = tasks.length;

  const cards = [
    {
      label: "Total de tarefas",
      value: total,
      description: "Todas as atividades",
      icon: ListTodo,
      color: "text-primary-light",
      background: "bg-primary/10",
      progress: "bg-primary",
    },
    {
      label: "Pendentes",
      value: tasks.filter(
        (task) => task.status === "pending"
      ).length,
      description: "Aguardando início",
      icon: Clock3,
      color: "text-warning",
      background: "bg-warning/10",
      progress: "bg-warning",
    },
    {
      label: "Em andamento",
      value: tasks.filter(
        (task) => task.status === "in_progress"
      ).length,
      description: "Atividades em execução",
      icon: Timer,
      color: "text-info",
      background: "bg-info/10",
      progress: "bg-info",
    },
    {
      label: "Concluídas",
      value: tasks.filter(
        (task) => task.status === "completed"
      ).length,
      description: "Atividades finalizadas",
      icon: CircleCheck,
      color: "text-success",
      background: "bg-success/10",
      progress: "bg-success",
    },
  ];

  return (
    <section
      aria-label="Resumo das tarefas"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card, index) => {
        const Icon = card.icon;

        const percentage =
          total > 0
            ? Math.round((card.value / total) * 100)
            : 0;

        return (
          <motion.article
            key={card.label}
            initial={
              reducedMotion
                ? false
                : { opacity: 0, y: 12 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.3,
              delay: reducedMotion ? 0 : index * 0.06,
            }}
            className="
              rounded-2xl border border-border
              bg-surface p-5
              transition-colors
              hover:border-primary/40
            "
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-muted">
                {card.label}
              </span>

              <div
                className={`
                  rounded-xl p-2.5
                  ${card.background}
                  ${card.color}
                `}
              >
                <Icon size={21} aria-hidden="true" />
              </div>
            </div>

            <div className="mt-3 text-3xl font-bold tracking-tight">
              {card.value.toLocaleString("pt-BR")}
            </div>

            <p className="mt-1 text-xs text-muted">
              {card.description}
            </p>

            <div
              role="progressbar"
              aria-label={card.label}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percentage}
              className="mt-5 h-1.5 overflow-hidden rounded-full bg-surface-elevated"
            >
              <motion.div
                initial={
                  reducedMotion
                    ? false
                    : { width: 0 }
                }
                animate={{
                  width: `${percentage}%`,
                }}
                transition={{
                  duration: reducedMotion ? 0 : 0.6,
                }}
                className={`
                  h-full rounded-full
                  ${card.progress}
                `}
              />
            </div>
          </motion.article>
        );
      })}
    </section>
  );
}
