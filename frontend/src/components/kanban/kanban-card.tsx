"use client";

import {
  CalendarDays,
  GripHorizontal,
  Pencil,
  Trash2,
  AlignLeft,
} from "lucide-react";

import {
  TaskPriorityBadge,
} from "@/components/tasks/task-priority-badge";

import type { Task } from "@/types/task";
import type { Project } from "@/types/project";
import { TaskProjectBadge } from "@/components/tasks/task-project-badge";

interface KanbanCardProps {
  task: Task;
  project?: Project;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  dragging?: boolean;
}

const priorityBorder = {
  low: "border-l-success",
  medium: "border-l-warning",
  high: "border-l-danger",
};

const dateFormatter = new Intl.DateTimeFormat(
  "pt-BR",
  {
    day: "2-digit",
    month: "short",
    timeZone: "America/Sao_Paulo",
  }
);

export function KanbanCard({
  project,
  task,
  onEdit,
  onDelete,
  dragging = false,
}: KanbanCardProps) {
  return (
    <article
      className={`
        group relative min-w-0 rounded-xl
        border border-border border-l-[3px]
        bg-surface p-4
        transition-colors
        hover:border-primary/40
        ${priorityBorder[task.priority]}
        ${dragging ? "shadow-2xl ring-2 ring-primary" : "shadow-sm"}
      `}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="text-muted">
          <GripHorizontal
            size={20}
            aria-hidden="true"
          />
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={`Editar ${task.title}`}
            title="Editar tarefa"
            disabled={!onEdit || dragging}
            onClick={() => onEdit?.(task)}
            className="rounded-lg p-2 text-muted transition-colors hover:bg-primary/10 hover:text-primary-light disabled:opacity-40"
          >
            <Pencil size={15} />
          </button>

          <button
            type="button"
            aria-label={`Excluir ${task.title}`}
            title="Excluir tarefa"
            disabled={!onDelete || dragging}
            onClick={() => onDelete?.(task)}
            className="rounded-lg p-2 text-muted transition-colors hover:bg-danger/10 hover:text-danger disabled:opacity-40"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <h3 className="wrap-break-word text-sm font-semibold leading-relaxed">
        {task.title}
      </h3>

      {project && (
        <div className="mt-2">
          <TaskProjectBadge project={project} />
        </div>
      )}

      {task.description && (
        <div className="mt-2 flex items-start gap-2">
          <AlignLeft
            size={14}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-muted"
          />

          <p className="line-clamp-3 wrap-break-word text-xs leading-relaxed text-muted">
            {task.description}
          </p>
        </div>
      )}

      <div className="mt-4">
        <TaskPriorityBadge priority={task.priority} />
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
        <div className="flex items-center gap-1.5 text-xs text-muted">
          <CalendarDays
            size={14}
            aria-hidden="true"
          />

          <time dateTime={task.created_at}>
            {dateFormatter.format(
              new Date(task.created_at)
            )}
          </time>
        </div>

        <span className="text-xs text-muted">
          #{String(task.id).padStart(3, "0")}
        </span>
      </div>
    </article>
  );
}
