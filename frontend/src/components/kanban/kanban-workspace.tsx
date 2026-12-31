"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Project } from "@/types/project";
import { useTheme } from "next-themes";
import { Toaster, toast } from "sonner";
import {
  LoaderCircle,
  MousePointer2,
} from "lucide-react";

import { KanbanHeader } from "@/components/kanban/kanban-header";
import { KanbanBoard } from "@/components/kanban/kanban-board";

import { TaskForm } from "@/components/tasks/task-form";
import { TaskDeleteDialog } from "@/components/tasks/task-delete-dialog";
import { TasksToolbar } from "@/components/tasks/tasks-toolbar";

import { useTaskFilters } from "@/hooks/use-task-filters";

import {
  findTask,
  moveTask,
  replaceTask,
} from "@/lib/kanban/board";

import {
  TASK_STATUS_LABELS,
} from "@/lib/tasks/constants";

import {
  taskService,
  TaskError,
} from "@/services/task-service";

import type {
  Task,
  TaskStatus,
  CreateTaskData,
} from "@/types/task";

interface KanbanWorkspaceProps {
  initialTasks: Task[];
  projects: Project[];
}

export function KanbanWorkspace({
  initialTasks,
  projects,
}: KanbanWorkspaceProps) {
  const router = useRouter();
  const { resolvedTheme } = useTheme();

  const [tasks, setTasks] = useState(initialTasks);
  const [isUpdating, setIsUpdating] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  const [editingTask, setEditingTask] =
    useState<Task | null>(null);

  const [deletingTask, setDeletingTask] =
    useState<Task | null>(null);

  const [createStatus, setCreateStatus] =
    useState<TaskStatus>("pending");

  const updateLock = useRef(false);

  const {
    filters,
    filteredTasks,
    updateFilter,
    clearFilters,
    hasActiveFilters,
    totalTasks,
    visibleTasks,
  } = useTaskFilters(tasks);

  function handleSessionError(error: unknown) {
    if (
      error instanceof TaskError &&
      error.status === 401
    ) {
      toast.error("Sua sessão expirou.");
      router.replace("/");
      router.refresh();
      return true;
    }

    return false;
  }

  function openCreate(
    status: TaskStatus = "pending"
  ) {
    if (updateLock.current) return;

    setEditingTask(null);
    setCreateStatus(status);
    setFormOpen(true);
  }

  function openEdit(task: Task) {
    if (updateLock.current) return;

    setEditingTask(task);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingTask(null);
  }

  async function handleSave(data: CreateTaskData) {
    if (updateLock.current) {
      throw new Error("Aguarde a operação atual.");
    }

    updateLock.current = true;
    setIsUpdating(true);

    try {
      if (editingTask) {
        const updatedTask =
          await taskService.update(
            editingTask.id,
            data
          );

        setTasks((current) =>
          replaceTask(current, updatedTask)
        );

        toast.success("Tarefa atualizada!");
      } else {
        const createdTask =
          await taskService.create(data);

        setTasks((current) => [
          createdTask,
          ...current,
        ]);

        clearFilters();

        toast.success("Tarefa criada!");
      }

      closeForm();
      router.refresh();
    } catch (error) {
      handleSessionError(error);
      throw error;
    } finally {
      updateLock.current = false;
      setIsUpdating(false);
    }
  }

  async function handleDelete() {
    if (!deletingTask || updateLock.current) {
      throw new Error("Aguarde a operação atual.");
    }

    updateLock.current = true;
    setIsUpdating(true);

    try {
      await taskService.remove(deletingTask.id);

      setTasks((current) =>
        current.filter(
          (task) => task.id !== deletingTask.id
        )
      );

      setDeletingTask(null);

      toast.success("Tarefa excluída!");

      router.refresh();
    } catch (error) {
      handleSessionError(error);
      throw error;
    } finally {
      updateLock.current = false;
      setIsUpdating(false);
    }
  }

  async function handleMove(
    taskId: number,
    status: TaskStatus
  ) {
    if (updateLock.current) return;

    const previousTask = findTask(tasks, taskId);

    if (
      !previousTask ||
      previousTask.status === status
    ) {
      return;
    }

    updateLock.current = true;
    setIsUpdating(true);

    setTasks((current) =>
      moveTask(current, taskId, status)
    );

    try {
      const updatedTask =
        await taskService.update(
          taskId,
          { status }
        );

      setTasks((current) =>
        replaceTask(current, updatedTask)
      );

      toast.success("Tarefa movimentada!", {
        description:
          `Novo status: ${TASK_STATUS_LABELS[status]}`,
      });

      router.refresh();
    } catch (error) {
      setTasks((current) =>
        replaceTask(current, previousTask)
      );

      if (handleSessionError(error)) {
        return;
      }

      toast.error(
        "Não foi possível movimentar a tarefa.",
        {
          description:
            error instanceof Error
              ? error.message
              : "Tente novamente.",
        }
      );
    } finally {
      updateLock.current = false;
      setIsUpdating(false);
    }
  }

  return (
    <div className="space-y-6">
      <Toaster
        position="top-right"
        richColors
        closeButton
        theme={
          resolvedTheme === "light"
            ? "light"
            : "dark"
        }
      />

      <KanbanHeader
        tasks={tasks}
        onCreate={
          isUpdating
            ? undefined
            : () => openCreate()
        }
      />

      <TasksToolbar
        projects={projects}
        filters={filters}
        totalTasks={totalTasks}
        visibleTasks={visibleTasks}
        hasActiveFilters={hasActiveFilters}
        onChange={updateFilter}
        onClear={clearFilters}
      />

      <div
        role="status"
        aria-live="polite"
        className="
          flex items-center gap-3 rounded-xl
          border border-border bg-surface
          px-4 py-3 text-sm text-muted
        "
      >
        {isUpdating ? (
          <>
            <LoaderCircle
              size={18}
              className="animate-spin text-primary-light"
            />
            Salvando alteração...
          </>
        ) : (
          <>
            <MousePointer2
              size={18}
              className="text-primary-light"
            />
            Arraste os cartões entre as colunas
            para atualizar suas tarefas.
          </>
        )}
      </div>

      {hasActiveFilters && visibleTasks === 0 && (
        <div className="rounded-xl border border-border bg-surface p-4 text-sm text-muted">
          Nenhuma tarefa corresponde aos filtros selecionados.
        </div>
      )}

      <KanbanBoard
        projects={projects}
        tasks={filteredTasks}
        disabled={
          isUpdating ||
          formOpen ||
          deletingTask !== null
        }
        onMove={handleMove}
        onCreate={openCreate}
        onEdit={openEdit}
        onDelete={setDeletingTask}
      />

      {formOpen && (
        <TaskForm
          projects={projects}
          key={editingTask?.id ?? `new-${createStatus}`}
          task={editingTask ?? undefined}
          initialStatus={createStatus}
          onClose={closeForm}
          onSubmit={handleSave}
        />
      )}

      {deletingTask && (
        <TaskDeleteDialog
          task={deletingTask}
          onClose={() => setDeletingTask(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
