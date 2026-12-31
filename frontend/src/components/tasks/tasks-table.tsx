"use client";

import {
  ListTodo,
  Pencil,
  Trash2,
  CalendarDays,
} from "lucide-react";

import {
  TaskStatusBadge,
} from "@/components/tasks/task-status-badge";

import {
  TaskPriorityBadge,
} from "@/components/tasks/task-priority-badge";

import {
  TasksEmpty,
} from "@/components/tasks/tasks-empty";

import type { Task } from "@/types/task";
import type { Project } from "@/types/project";
import { TaskProjectBadge } from "@/components/tasks/task-project-badge";

interface TasksTableProps {
  tasks: Task[];
  projects: Project[];
  filtered?: boolean;
  onCreate?: () => void;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  onClearFilters?: () => void;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(value));
}

export function TasksTable({
  projects,
  tasks,
  filtered = false,
  onCreate,
  onEdit,
  onDelete,
  onClearFilters,
}: TasksTableProps) {
  function renderActions(task: Task) {
    return (
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          title="Editar tarefa"
          aria-label={`Editar ${task.title}`}
          disabled={!onEdit}
          onClick={() => onEdit?.(task)}
          className="
            rounded-lg p-2 text-muted
            transition-colors
            hover:bg-primary/10
            hover:text-primary-light
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
        >
          <Pencil size={17} />
        </button>

        <button
          type="button"
          title="Excluir tarefa"
          aria-label={`Excluir ${task.title}`}
          disabled={!onDelete}
          onClick={() => onDelete?.(task)}
          className="
            rounded-lg p-2 text-muted
            transition-colors
            hover:bg-danger/10
            hover:text-danger
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
        >
          <Trash2 size={17} />
        </button>
      </div>
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="flex items-center justify-between gap-4 border-b border-border p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-2.5 text-primary-light">
            <ListTodo size={21} />
          </div>

          <div>
            <h2 className="font-semibold">
              Lista de tarefas
            </h2>

            <p className="mt-0.5 text-xs text-muted">
              Acompanhe suas atividades
            </p>
          </div>
        </div>

        <span className="rounded-lg bg-surface-elevated px-3 py-1.5 text-xs text-muted">
          {tasks.length} {tasks.length === 1 ? "tarefa" : "tarefas"}
        </span>
      </div>

      {tasks.length === 0 ? (
        <TasksEmpty
          filtered={filtered}
          onCreate={onCreate}
          onClearFilters={onClearFilters}
        />
      ) : (
        <>
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-elevated/40 text-xs text-muted">
                <tr>
                  <th scope="col" className="px-5 py-4 font-medium">
                    Tarefa
                  </th>

                  <th scope="col" className="px-5 py-4 font-medium">
                    Prioridade
                  </th>

                  <th scope="col" className="px-5 py-4 font-medium">
                    Status
                  </th>

                  <th scope="col" className="px-5 py-4 font-medium">
                    Criada em
                  </th>

                  <th scope="col" className="px-5 py-4 text-right font-medium">
                    Ações
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {tasks.map((task) => (
                  <tr
                    key={task.id}
                    className="transition-colors hover:bg-surface-hover/50"
                  >
                    <td className="min-w-56 px-5 py-5">
                      <div className="max-w-md">
                        <p className="break-words font-medium">
                          {task.title}
                        </p>

                        {task.project_id !== null && (
                          <div className="mt-2">
                            <TaskProjectBadge
                              project={projects.find(
                                (project) => project.id === task.project_id
                              )}
                            />
                          </div>
                        )}
                        
                        {task.description && (
                          <p className="mt-1 line-clamp-2 break-words text-xs leading-relaxed text-muted">
                            {task.description}
                          </p>
                        )}
                      </div>
                    </td>

                    <td className="px-5 py-5">
                      <TaskPriorityBadge priority={task.priority} />
                    </td>

                    <td className="px-5 py-5">
                      <TaskStatusBadge status={task.status} />
                    </td>

                    <td className="whitespace-nowrap px-5 py-5 text-xs text-muted">
                      {formatDate(task.created_at)}
                    </td>

                    <td className="px-5 py-5">
                      {renderActions(task)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-border lg:hidden">
            {tasks.map((task) => (
              <article
                key={task.id}
                className="space-y-4 p-5"
              >
                <div>
                  <h3 className="break-words font-semibold">
                    {task.title}
                  </h3>

                  {task.project_id !== null && (
                    <div className="mt-2">
                      <TaskProjectBadge
                        project={projects.find(
                          (project) => project.id === task.project_id
                        )}
                      />
                    </div>
                  )}
                  
                  {task.description && (
                    <p className="mt-2 break-words text-sm leading-relaxed text-muted">
                      {task.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <TaskPriorityBadge priority={task.priority} />
                  <TaskStatusBadge status={task.status} />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-xs text-muted">
                    <CalendarDays size={14} />
                    {formatDate(task.created_at)}
                  </span>

                  {renderActions(task)}
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
