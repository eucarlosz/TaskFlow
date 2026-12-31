"use client";

import type { Project } from "@/types/project";

import { Plus, Inbox } from "lucide-react";

import {
  DraggableCard,
} from "@/components/kanban/draggable-card";

import type {
  KanbanColumnConfig,
} from "@/lib/kanban/constants";

import type {
  Task,
  TaskStatus,
} from "@/types/task";

interface KanbanColumnProps {
  config: KanbanColumnConfig;
  tasks: Task[];
  projects: Project[];
  disabled?: boolean;
  onCreate?: (status: TaskStatus) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
}

export function KanbanColumn({
  projects,
  config,
  tasks,
  disabled = false,
  onCreate,
  onEdit,
  onDelete,
}: KanbanColumnProps) {
  const Icon = config.icon;

  return (
    <section
      aria-label={config.title}
      className="
        flex min-h-[520px] min-w-0 flex-col
        rounded-2xl border border-border
        bg-surface/40
      "
    >
      <div className="border-b border-border p-4">
        <div className="flex items-center gap-3">
          <div
            className={`
              rounded-xl p-2.5
              ${config.background}
              ${config.color}
            `}
          >
            <Icon size={21} aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold">
                {config.title}
              </h2>

              <span
                className={`
                  rounded-lg px-2 py-0.5
                  text-xs font-semibold
                  ${config.background}
                  ${config.color}
                `}
              >
                {tasks.length}
              </span>
            </div>

            <p className="mt-1 text-xs text-muted">
              {config.description}
            </p>
          </div>

          <button
            type="button"
            aria-label={`Adicionar tarefa em ${config.title}`}
            title="Adicionar tarefa"
            disabled={!onCreate || disabled}
            onClick={() => onCreate?.(config.id)}
            className="
              rounded-lg p-2 text-muted
              transition-colors
              hover:bg-primary/10
              hover:text-primary-light
              disabled:opacity-40
            "
          >
            <Plus size={19} />
          </button>
        </div>

        <div
          className={`
            mt-4 h-1 rounded-full
            ${config.indicator}
          `}
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-3">
        {tasks.map((task) => (
          <DraggableCard
            key={task.id}
            task={task}
            project={projects.find((project) => project.id === task.project_id)}
            disabled={disabled}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}

        {tasks.length === 0 && (
          <div
            className="
              flex min-h-40 flex-col
              items-center justify-center
              rounded-xl border border-dashed
              border-border p-5 text-center
            "
          >
            <div
              className={`
                mb-3 rounded-xl p-3
                ${config.background}
                ${config.color}
              `}
            >
              <Inbox size={25} aria-hidden="true" />
            </div>

            <p className="text-sm font-medium">
              Nenhuma tarefa
            </p>

            <p className="mt-1 text-xs text-muted">
              Arraste uma tarefa para esta coluna.
            </p>
          </div>
        )}

        <button
          type="button"
          disabled={!onCreate || disabled}
          onClick={() => onCreate?.(config.id)}
          className="
            flex w-full items-center justify-center
            gap-2 rounded-xl border border-dashed
            border-border px-4 py-3
            text-xs font-medium text-muted
            transition-colors
            hover:border-primary/40
            hover:bg-primary/5
            hover:text-primary-light
            disabled:opacity-40
          "
        >
          <Plus size={16} aria-hidden="true" />
          Adicionar tarefa
        </button>
      </div>
    </section>
  );
}
