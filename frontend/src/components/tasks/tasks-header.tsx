"use client";

import {
  Plus,
  ListTodo,
} from "lucide-react";

import { Button } from "@/components/ui/button";

interface TasksHeaderProps {
  onCreate?: () => void;
}

export function TasksHeader({
  onCreate,
}: TasksHeaderProps) {
  return (
    <section className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="mb-3 inline-flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary-light">
          <ListTodo size={14} aria-hidden="true" />
          Gerenciamento de atividades
        </div>

        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Minhas tarefas
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-muted">
          Organize suas atividades, defina prioridades
          e acompanhe seu progresso.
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
    </section>
  );
}
