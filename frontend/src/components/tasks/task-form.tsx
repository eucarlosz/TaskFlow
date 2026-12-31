"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import {
  X,
  ClipboardPlus,

  AlertCircle,
  Plus,
  Pencil,
  Save,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { ProjectSelect } from "@/components/tasks/project-select";
import type { Project } from "@/types/project";

import {
  TASK_PRIORITY_LABELS,
  TASK_PRIORITY_OPTIONS,
  TASK_STATUS_LABELS,
  TASK_STATUS_OPTIONS,
} from "@/lib/tasks/constants";

import type {
  Task,
  CreateTaskData,
  TaskPriority,
  TaskStatus,
} from "@/types/task";

interface TaskFormProps {
  projects: Project[];
  task?: Task;
  initialStatus?: TaskStatus;
  initialDueDate?: string;
  onClose: () => void;
  onSubmit: (data: CreateTaskData) => Promise<void>;
}

const fieldClass = `
  w-full rounded-xl border border-border
  bg-background px-4 py-3 text-sm
  outline-none transition-colors
  focus:border-primary
  focus:ring-2 focus:ring-primary/20
  disabled:opacity-50
`;

export function TaskForm({
  projects,
  initialStatus = "pending",
  initialDueDate = "",
  task,
  onClose,
  onSubmit,
}: TaskFormProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const submittingRef = useRef(false);

  const isEditing = Boolean(task);
  const Icon = isEditing ? Pencil : ClipboardPlus;

  const [title, setTitle] = useState(task?.title ?? "");

  const [description, setDescription] =
    useState(task?.description ?? "");

  const [priority, setPriority] =
    useState<TaskPriority>(task?.priority ?? "medium");

  const [status, setStatus] =
    useState<TaskStatus>(task?.status ?? initialStatus);

  const [projectId, setProjectId] =
    useState<number | null>(task?.project_id ?? null);

  const [dueDate, setDueDate] =
    useState(task ? (task.due_date ?? "") : initialDueDate);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submittingRef.current) return;

    setError("");

    if (!title.trim()) {
      setError("Informe o título da tarefa.");
      return;
    }

    submittingRef.current = true;
    setLoading(true);

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        project_id: projectId,
        due_date: dueDate || null,
        priority,
        status,
      });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Não foi possível salvar a tarefa."
      );
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="task-form-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!submittingRef.current) onClose();
      }}
      className="
        fixed inset-0 m-auto
        max-h-[90dvh] w-[calc(100%-2rem)]
        max-w-lg overflow-y-auto
        rounded-3xl border border-border
        bg-surface p-0 text-foreground
        shadow-2xl backdrop:bg-black/65
        backdrop:backdrop-blur-sm
      "
    >
      <div className="flex items-center gap-4 border-b border-border p-6">
        <div className="rounded-2xl bg-primary/10 p-3 text-primary-light">
          <Icon size={25} />
        </div>

        <div className="min-w-0 flex-1">
          <h2
            id="task-form-title"
            className="font-display text-xl font-bold"
          >
            {isEditing ? "Editar tarefa" : "Nova tarefa"}
          </h2>

          <p className="mt-1 text-xs text-muted">
            {isEditing
              ? "Atualize os detalhes da sua atividade."
              : "Organize sua próxima atividade."}
          </p>
        </div>

        <button
          type="button"
          aria-label="Fechar formulário"
          disabled={loading}
          onClick={onClose}
          className="rounded-xl p-2 text-muted hover:bg-surface-hover"
        >
          <X size={21} />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 p-6"
      >
        <div>
          <label
            htmlFor="task-title"
            className="mb-2 block text-sm font-medium"
          >
            Título da tarefa *
          </label>

          <input
            id="task-title"
            value={title}
            onChange={(event) =>
              setTitle(event.target.value)
            }
            placeholder="Ex.: Desenvolver nova funcionalidade"
            maxLength={150}
            required
            disabled={loading}
            className={fieldClass}
          />

          <p className="mt-1 text-right text-xs text-muted">
            {title.length}/150
          </p>
        </div>

        <div>
          <label
            htmlFor="task-description"
            className="mb-2 block text-sm font-medium"
          >
            Descrição
          </label>

          <textarea
            id="task-description"
            value={description}
            onChange={(event) =>
              setDescription(event.target.value)
            }
            placeholder="Adicione detalhes sobre esta atividade..."
            rows={4}
            disabled={loading}
            className={`${fieldClass} resize-y`}
          />
        </div>

        <ProjectSelect
          projects={projects}
          value={projectId}
          onChange={setProjectId}
          disabled={loading}
        />

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="task-due-date"
              className="text-sm font-medium"
            >
              Prazo da tarefa
              <span className="ml-2 text-xs font-normal text-muted">
                Opcional
              </span>
            </label>

            {dueDate && (
              <button
                type="button"
                disabled={loading}
                onClick={() => setDueDate("")}
                className="text-xs text-muted transition-colors hover:text-danger"
              >
                Remover prazo
              </button>
            )}
          </div>

          <DatePicker
            id="task-due-date"
            value={dueDate}
            onChange={setDueDate}
            disabled={loading}
          />

          <p className="mt-2 text-xs text-muted">
            Acompanhe o prazo desta atividade no calendário.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="task-priority"
              className="mb-2 block text-sm font-medium"
            >
              Prioridade
            </label>

            <select
              id="task-priority"
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value as TaskPriority)
              }
              disabled={loading}
              className={fieldClass}
            >
              {TASK_PRIORITY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {TASK_PRIORITY_LABELS[option]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="task-status"
              className="mb-2 block text-sm font-medium"
            >
              Status
            </label>

            <select
              id="task-status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as TaskStatus)
              }
              disabled={loading}
              className={fieldClass}
            >
              {TASK_STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {TASK_STATUS_LABELS[option]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-xl border border-danger/20 bg-danger/10 p-3 text-sm text-danger"
          >
            <AlertCircle size={18} className="shrink-0" />
            {error}
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-5">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancelar
          </Button>

          <Button
            type="submit"
            variant="primary"
            loading={loading}
          >
            {isEditing ? (
              <Save size={17} />
            ) : (
              <Plus size={17} />
            )}

            {isEditing
              ? "Salvar alterações"
              : "Criar tarefa"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
