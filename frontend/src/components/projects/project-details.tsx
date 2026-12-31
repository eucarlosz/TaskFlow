"use client";

import { useRef } from "react";

import {
  X,
  FolderKanban,
  CalendarDays,
  ListTodo,
  CircleCheck,
  Pencil,
  Circle,
  Timer,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_STYLES,
} from "@/lib/projects/constants";

import type { Project } from "@/types/project";
import type { Task, TaskStatus } from "@/types/task";

interface ProjectDetailsProps {
  project: Project;
  tasks: Task[];
  onClose: () => void;
  onEdit: (project: Project) => void;
}

const taskStatusConfig = {
  pending: {
    label: "Pendente",
    icon: Circle,
    color: "text-warning",
  },
  in_progress: {
    label: "Em andamento",
    icon: Timer,
    color: "text-info",
  },
  completed: {
    label: "Concluída",
    icon: CircleCheck,
    color: "text-success",
  },
} satisfies Record<
  TaskStatus,
  {
    label: string;
    icon: typeof Circle;
    color: string;
  }
>;

function formatDate(value: string | null): string {
  if (!value) return "Sem prazo definido";

  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

export function ProjectDetails({
  project,
  tasks,
  onClose,
  onEdit,
}: ProjectDetailsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const linkedTasks = tasks.filter(
    (task) => task.project_id === project.id
  );

  function closeDialog() {
    dialogRef.current?.close();
    onClose();
  }

  return (
    <dialog
      ref={(element) => {
        dialogRef.current = element;

        if (element && !element.open) {
          element.showModal();
        }
      }}
      aria-labelledby="project-details-title"
      onCancel={(event) => {
        event.preventDefault();
        closeDialog();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-3xl border border-border bg-surface p-0 text-foreground shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <div
        className="h-1.5"
        style={{ backgroundColor: project.color }}
      />

      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: `${project.color}20`,
                color: project.color,
              }}
            >
              <FolderKanban size={28} />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium text-muted">
                Detalhes do projeto
              </p>

              <h2
                id="project-details-title"
                className="mt-1 break-words font-display text-2xl font-bold"
              >
                {project.name}
              </h2>
            </div>
          </div>

          <button
            type="button"
            aria-label="Fechar detalhes"
            onClick={closeDialog}
            className="rounded-lg p-2 text-muted hover:bg-surface-hover"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-5">
          <span
            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-medium ${PROJECT_STATUS_STYLES[project.status]}`}
          >
            {PROJECT_STATUS_LABELS[project.status]}
          </span>

          <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted">
            {project.description || "Nenhuma descrição informada."}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-background p-4">
            <ListTodo size={19} className="text-primary-light" />

            <p className="mt-3 font-display text-2xl font-bold">
              {project.total_tasks}
            </p>

            <p className="mt-1 text-xs text-muted">
              Total de tarefas
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-background p-4">
            <CircleCheck size={19} className="text-success" />

            <p className="mt-3 font-display text-2xl font-bold">
              {project.completed_tasks}
            </p>

            <p className="mt-1 text-xs text-muted">
              Concluídas
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-background p-4">
            <CalendarDays size={19} className="text-info" />

            <p className="mt-3 font-display text-lg font-bold">
              {formatDate(project.due_date)}
            </p>

            <p className="mt-1 text-xs text-muted">
              Prazo do projeto
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-border bg-background p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">
              Progresso geral
            </span>

            <span className="font-display text-xl font-bold">
              {project.progress}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Progresso geral"
            aria-valuenow={project.progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-4 h-2.5 overflow-hidden rounded-full bg-surface-elevated"
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${project.progress}%`,
                backgroundColor: project.color,
              }}
            />
          </div>
        </div>

        <section className="mt-7">
          <h3 className="font-display text-lg font-bold">
            Tarefas vinculadas
          </h3>

          <div className="mt-4 space-y-2">
            {linkedTasks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted">
                Nenhuma tarefa vinculada a este projeto.
              </div>
            ) : (
              linkedTasks.map((task) => {
                const config = taskStatusConfig[task.status];
                const Icon = config.icon;

                return (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 rounded-xl border border-border bg-background p-4"
                  >
                    <Icon
                      size={19}
                      className={`shrink-0 ${config.color}`}
                    />

                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-medium">
                        {task.title}
                      </p>

                      <p className={`mt-1 text-xs ${config.color}`}>
                        {config.label}
                      </p>
                    </div>

                    <span className="text-xs text-muted">
                      #{task.id}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <div className="mt-6 flex justify-end gap-3 border-t border-border pt-5">
          <Button
            type="button"
            variant="secondary"
            onClick={closeDialog}
          >
            Fechar
          </Button>

          <Button
            type="button"
            onClick={() => {
              closeDialog();
              onEdit(project);
            }}
          >
            <Pencil size={16} />
            Editar projeto
          </Button>
        </div>
      </div>
    </dialog>
  );
}
