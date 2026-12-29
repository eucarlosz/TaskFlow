"use client";

import { useEffect, useRef, useState } from "react";

import {
  Trash2,
  AlertCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import type { Task } from "@/types/task";

interface TaskDeleteDialogProps {
  task: Task;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export function TaskDeleteDialog({
  task,
  onClose,
  onConfirm,
}: TaskDeleteDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const submittingRef = useRef(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  async function handleConfirm() {
    if (submittingRef.current) return;

    submittingRef.current = true;
    setLoading(true);
    setError("");

    try {
      await onConfirm();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Não foi possível excluir a tarefa."
      );
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-task-title"
      aria-describedby="delete-task-description"
      onCancel={(event) => {
        event.preventDefault();

        if (!submittingRef.current) onClose();
      }}
      className="
        fixed inset-0 m-auto
        max-h-[90dvh] w-[calc(100%-2rem)]
        max-w-md overflow-y-auto
        rounded-3xl border border-border
        bg-surface p-0 text-foreground
        shadow-2xl backdrop:bg-black/65
        backdrop:backdrop-blur-sm
      "
    >
      <div className="space-y-5 p-6">
        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-danger/10 p-3 text-danger">
            <Trash2 size={26} />
          </div>

          <div>
            <h2
              id="delete-task-title"
              className="font-display text-xl font-bold"
            >
              Excluir tarefa?
            </h2>

            <p className="mt-1 text-xs text-muted">
              Esta ação não poderá ser desfeita.
            </p>
          </div>
        </div>

        <p
          id="delete-task-description"
          className="text-sm leading-relaxed text-muted"
        >
          Você está prestes a excluir permanentemente
          a seguinte tarefa:
        </p>

        <div className="rounded-xl border border-border bg-background p-4">
          <p className="break-words font-medium">
            {task.title}
          </p>

          {task.description && (
            <p className="mt-2 line-clamp-3 break-words text-xs text-muted">
              {task.description}
            </p>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl bg-danger/10 p-3 text-sm text-danger"
          >
            <AlertCircle size={18} className="shrink-0" />
            {error}
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-5">
          <Button
            type="button"
            variant="secondary"
            disabled={loading}
            onClick={onClose}
          >
            Cancelar
          </Button>

          <Button
            type="button"
            variant="danger"
            loading={loading}
            onClick={handleConfirm}
          >
            <Trash2 size={17} />
            Excluir tarefa
          </Button>
        </div>
      </div>
    </dialog>
  );
}
