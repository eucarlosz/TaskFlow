"use client";

import {
  Kanban,
  Plus,
  Layers3,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import { Button } from "@/components/ui/button";
import { getKanbanProgress } from "@/lib/kanban/board";

import type { Task } from "@/types/task";

interface KanbanHeaderProps {
  tasks: Task[];
  onCreate?: () => void;
}

export function KanbanHeader({
  tasks,
  onCreate,
}: KanbanHeaderProps) {
  const reducedMotion = useReducedMotion();
  const progress = getKanbanProgress(tasks);

  const completed = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary-light">
            <Kanban size={15} aria-hidden="true" />
            Fluxo de trabalho
          </div>

          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Quadro Kanban
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-muted">
            Visualize suas atividades e acompanhe
            cada etapa do seu progresso.
          </p>
        </div>

        <Button
          variant="primary"
          size="lg"
          onClick={onCreate}
          disabled={!onCreate}
          className="shrink-0"
        >
          <Plus size={19} aria-hidden="true" />
          Nova tarefa
        </Button>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 size-64 rounded-full bg-primary/10 blur-3xl"
        />

        <div className="relative flex items-center gap-4">
          <div className="rounded-2xl bg-primary/10 p-3 text-primary-light">
            <Layers3 size={25} aria-hidden="true" />
          </div>

          <div className="flex-1">
            <h2 className="font-semibold">
              Progresso do quadro
            </h2>

            <p className="mt-1 text-xs text-muted">
              {completed} de {tasks.length} tarefas concluídas
            </p>
          </div>

          <span className="font-display text-3xl font-bold text-primary-light">
            {progress}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Progresso do quadro"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="relative mt-5 h-2 overflow-hidden rounded-full bg-surface-elevated"
        >
          <motion.div
            initial={
              reducedMotion
                ? false
                : { width: 0 }
            }
            animate={{
              width: `${progress}%`,
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.6,
            }}
            className="h-full rounded-full bg-linear-to-r from-primary to-primary-light"
          />
        </div>
      </div>
    </section>
  );
}
