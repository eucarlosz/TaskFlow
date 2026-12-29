"use client";

import {
  ClipboardList,
  SearchX,
  Plus,
} from "lucide-react";

import { Button } from "@/components/ui/button";

interface TasksEmptyProps {
  filtered?: boolean;
  onCreate?: () => void;
  onClearFilters?: () => void;
}

export function TasksEmpty({
  filtered = false,
  onCreate,
  onClearFilters,
}: TasksEmptyProps) {
  const Icon = filtered
    ? SearchX
    : ClipboardList;

  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-6 flex size-20 items-center justify-center rounded-3xl border border-primary/20 bg-primary/10 text-primary-light">
        <Icon size={36} strokeWidth={1.5} aria-hidden="true" />
      </div>

      <h3 className="font-display text-xl font-semibold">
        {filtered
          ? "Nenhuma tarefa encontrada"
          : "Tudo pronto para começar"}
      </h3>

      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
        {filtered
          ? "Tente alterar os filtros ou pesquisar por outro termo."
          : "Crie sua primeira tarefa e comece a organizar suas atividades com o TaskFlow."}
      </p>

      {filtered ? (
        <Button
          variant="secondary"
          className="mt-6"
          onClick={onClearFilters}
          disabled={!onClearFilters}
        >
          Limpar filtros
        </Button>
      ) : (
        <Button
          variant="primary"
          className="mt-6"
          onClick={onCreate}
          disabled={!onCreate}
        >
          <Plus size={17} aria-hidden="true" />
          Criar primeira tarefa
        </Button>
      )}
    </div>
  );
}
