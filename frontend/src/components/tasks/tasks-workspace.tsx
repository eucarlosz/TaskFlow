"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Project } from "@/types/project";
import { Toaster, toast } from "sonner";
import { useTheme } from "next-themes";

import { TasksHeader } from "@/components/tasks/tasks-header";
import { TaskOverview } from "@/components/tasks/task-overview";
import { TasksTable } from "@/components/tasks/tasks-table";
import { TaskForm } from "@/components/tasks/task-form";
import { TaskDeleteDialog } from "@/components/tasks/task-delete-dialog";
import { TasksToolbar } from "@/components/tasks/tasks-toolbar";

import { useTaskFilters } from "@/hooks/use-task-filters";

import {
  taskService,
  TaskError,
} from "@/services/task-service";

import type {
  Task,
  CreateTaskData,
} from "@/types/task";

interface TasksWorkspaceProps {
  initialTasks: Task[];
  projects: Project[];
}

export function TasksWorkspace({
  initialTasks,
  projects,
}: TasksWorkspaceProps) {
  const router = useRouter();
  const { resolvedTheme } = useTheme();

  const [tasks, setTasks] =
    useState<Task[]>(initialTasks);

  const [formOpen, setFormOpen] =
    useState(false);

  const [editingTask, setEditingTask] =
    useState<Task | null>(null);

  const [deletingTask, setDeletingTask] =
    useState<Task | null>(null);

  const {
    filters,
    filteredTasks,
    updateFilter,
    clearFilters,
    hasActiveFilters,
    totalTasks,
    visibleTasks,
  } = useTaskFilters(tasks);

  function openCreateForm() {
    setEditingTask(null);
    setFormOpen(true);
  }

  function openEditForm(task: Task) {
    setEditingTask(task);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingTask(null);
  }

  function handleError(error: unknown): never {
    if (
      error instanceof TaskError &&
      error.status === 401
    ) {
      router.replace("/");
      router.refresh();
    }

    throw error;
  }

  async function handleSave(
    data: CreateTaskData
  ): Promise<void> {
    try {
      if (editingTask) {
        const updatedTask =
          await taskService.update(
            editingTask.id,
            data
          );

        setTasks((current) =>
          current.map((task) =>
            task.id === updatedTask.id
              ? updatedTask
              : task
          )
        );

        toast.success(
          "Tarefa atualizada com sucesso!",
          {
            description: updatedTask.title,
          }
        );
      } else {
        const newTask =
          await taskService.create(data);

        setTasks((current) => [
          newTask,
          ...current,
        ]);

        clearFilters();

        toast.success(
          "Tarefa criada com sucesso!",
          {
            description: newTask.title,
          }
        );
      }

      closeForm();
      router.refresh();
    } catch (error) {
      handleError(error);
    }
  }

  async function handleDelete(): Promise<void> {
    if (!deletingTask) return;

    const task = deletingTask;

    try {
      await taskService.remove(task.id);

      setTasks((current) =>
        current.filter(
          (item) => item.id !== task.id
        )
      );

      setDeletingTask(null);

      toast.success(
        "Tarefa excluída com sucesso!",
        {
          description: task.title,
        }
      );

      router.refresh();
    } catch (error) {
      handleError(error);
    }
  }

  return (
    <div className="min-w-0 space-y-8">
      <Toaster
        theme={
          resolvedTheme === "light"
            ? "light"
            : "dark"
        }
        position="bottom-right"
        richColors
        closeButton
      />

      <TasksHeader
        onCreate={openCreateForm}
      />

      <TaskOverview tasks={tasks} />

      <TasksToolbar
        projects={projects}
        filters={filters}
        totalTasks={totalTasks}
        visibleTasks={visibleTasks}
        hasActiveFilters={hasActiveFilters}
        onChange={updateFilter}
        onClear={clearFilters}
      />

      <TasksTable
        projects={projects}
        tasks={filteredTasks}
        filtered={tasks.length > 0 && hasActiveFilters}
        onCreate={openCreateForm}
        onEdit={openEditForm}
        onDelete={setDeletingTask}
        onClearFilters={clearFilters}
      />

      {formOpen && (
        <TaskForm
          projects={projects}
          key={editingTask?.id ?? "new"}
          task={editingTask ?? undefined}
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
