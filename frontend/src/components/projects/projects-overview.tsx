"use client";

import { motion } from "motion/react";

import {
  FolderKanban,
  Timer,
  CircleCheck,
  TrendingUp,
} from "lucide-react";

import type { ProjectStats } from "@/types/project";

interface ProjectsOverviewProps {
  stats: ProjectStats;
}

export function ProjectsOverview({
  stats,
}: ProjectsOverviewProps) {
  const items = [
    {
      label: "Total de projetos",
      value: stats.total,
      icon: FolderKanban,
      color: "text-primary-light",
      background: "bg-primary/10",
      detail: `${stats.planning} em planejamento`,
    },
    {
      label: "Em andamento",
      value: stats.inProgress,
      icon: Timer,
      color: "text-info",
      background: "bg-info/10",
      detail: "Projetos ativos",
    },
    {
      label: "Concluídos",
      value: stats.completed,
      icon: CircleCheck,
      color: "text-success",
      background: "bg-success/10",
      detail: `${stats.archived} arquivados`,
    },
    {
      label: "Progresso médio",
      value: `${stats.averageProgress}%`,
      icon: TrendingUp,
      color: "text-primary-light",
      background: "bg-primary/10",
      detail: `${stats.completedTasks}/${stats.totalTasks} tarefas concluídas`,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item, index) => {
        const Icon = item.icon;

        return (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.07 }}
            className="relative overflow-hidden rounded-2xl border border-border bg-surface p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="text-sm font-medium text-muted">
                {item.label}
              </span>

              <div className={`rounded-xl p-3 ${item.background}`}>
                <Icon size={20} className={item.color} />
              </div>
            </div>

            <div className="mt-4 font-display text-3xl font-bold tracking-tight">
              {item.value}
            </div>

            <p className="mt-2 text-xs text-muted">
              {item.detail}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}
