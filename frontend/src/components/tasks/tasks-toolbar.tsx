"use client";

import {
  Search,
  SlidersHorizontal,
  ArrowDownUp,
  RotateCcw,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Project } from "@/types/project";

import {
  TASK_STATUS_LABELS,
  TASK_STATUS_OPTIONS,
  TASK_PRIORITY_LABELS,
  TASK_PRIORITY_OPTIONS,
} from "@/lib/tasks/constants";

import type {
  TaskFilters,
  TaskStatusFilter,
  TaskPriorityFilter,
  TaskSort,
} from "@/types/task";

interface TasksToolbarProps {
  projects: Project[];
  filters: TaskFilters;
  totalTasks: number;
  visibleTasks: number;
  hasActiveFilters: boolean;
  onChange: <K extends keyof TaskFilters>(
    key: K,
    value: TaskFilters[K]
  ) => void;
  onClear: () => void;
}

const selectClass = `
  w-full rounded-xl border border-border
  bg-background px-3 py-3 text-sm
  outline-none transition-colors
  focus:border-primary
  focus:ring-2 focus:ring-primary/20
`;

export function TasksToolbar({
  projects,
  filters,
  totalTasks,
  visibleTasks,
  hasActiveFilters,
  onChange,
  onClear,
}: TasksToolbarProps) {
  return (
    <section
      aria-label="Pesquisa e filtros de tarefas"
      className="space-y-5 rounded-2xl border border-border bg-surface p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-2.5 text-primary-light">
            <SlidersHorizontal size={20} />
          </div>

          <div>
            <h2 className="text-sm font-semibold">
              Pesquisa e filtros
            </h2>

            <p className="mt-1 text-xs text-muted">
              Encontre rapidamente suas atividades.
            </p>
          </div>
        </div>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClear}
          >
            <RotateCcw size={15} />
            Limpar filtros
          </Button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
        <div className="relative">
          <Search
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
          />

          <input
            type="search"
            aria-label="Buscar tarefas"
            placeholder="Buscar tarefas..."
            value={filters.search}
            onChange={(event) =>
              onChange("search", event.target.value)
            }
            className={`${selectClass} pl-11 pr-10 [&::-webkit-search-cancel-button]:hidden`}
          />

          {filters.search && (
            <button
              type="button"
              aria-label="Limpar pesquisa"
              onClick={() => onChange("search", "")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted hover:text-foreground"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <select
          aria-label="Filtrar por status"
          value={filters.status}
          onChange={(event) =>
            onChange(
              "status",
              event.target.value as TaskStatusFilter
            )
          }
          className={selectClass}
        >
          <option value="all">
            Todos os status
          </option>

          {TASK_STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {TASK_STATUS_LABELS[status]}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por prioridade"
          value={filters.priority}
          onChange={(event) =>
            onChange(
              "priority",
              event.target.value as TaskPriorityFilter
            )
          }
          className={selectClass}
        >
          <option value="all">
            Todas as prioridades
          </option>

          {TASK_PRIORITY_OPTIONS.map((priority) => (
            <option key={priority} value={priority}>
              {TASK_PRIORITY_LABELS[priority]}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por projeto"
          value={filters.project}
          onChange={(event) => {
            const value = event.target.value;

            onChange(
              "project",
              value === "all" || value === "none"
                ? value
                : Number(value)
            );
          }}
          className={selectClass}
        >
          <option value="all">Todos os projetos</option>
          <option value="none">Sem projeto</option>

          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
              {project.status === "archived"
                ? " (Arquivado)"
                : ""}
            </option>
          ))}
        </select>

        <select
          aria-label="Ordenar tarefas"
          value={filters.sort}
          onChange={(event) =>
            onChange(
              "sort",
              event.target.value as TaskSort
            )
          }
          className={selectClass}
        >
          <option value="newest">Mais recentes</option>
          <option value="oldest">Mais antigas</option>
          <option value="priority">Maior prioridade</option>
          <option value="title">Nome A-Z</option>
        </select>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
        <p
          aria-live="polite"
          className="text-xs text-muted"
        >
          Exibindo{" "}
          <strong className="text-foreground">
            {visibleTasks}
          </strong>
          {" "}de{" "}
          <strong className="text-foreground">
            {totalTasks}
          </strong>
          {" "}tarefas
        </p>

        <div className="flex items-center gap-2 text-xs text-muted">
          <ArrowDownUp size={14} />
          Ordenação ativa
        </div>
      </div>
    </section>
  );
}
