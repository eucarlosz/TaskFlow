"use client";

import { useRef, useState } from "react";
import { Trash2, AlertTriangle, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Project } from "@/types/project";

interface ProjectDeleteDialogProps {
  project: Project;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export function ProjectDeleteDialog({
  project,
  onClose,
  onConfirm,
}: ProjectDeleteDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const submitLock = useRef(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const hasTasks = project.total_tasks > 0;

  function closeDialog() {
    if (submitLock.current) return;

    dialogRef.current?.close();
    onClose();
  }

  async function handleConfirm() {
    if (submitLock.current || hasTasks) return;

    submitLock.current = true;
    setLoading(true);
    setError("");

    try {
      await onConfirm();
      dialogRef.current?.close();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível excluir o projeto."
      );
    } finally {
      submitLock.current = false;
      setLoading(false);
    }
  }

  return (
    <dialog
      ref={(element) => {
        dialogRef.current = element;

        if (element && !element.open) {
          element.showModal();
        }
      }}
      aria-labelledby="delete-project-title"
      onCancel={(event) => {
        event.preventDefault();
        closeDialog();
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border border-border bg-surface p-6 text-foreground shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-start justify-between">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/10 text-danger">
          <Trash2 size={26} />
        </div>

        <button
          type="button"
          aria-label="Fechar"
          disabled={loading}
          onClick={closeDialog}
          className="rounded-lg p-2 text-muted hover:bg-surface-hover"
        >
          <X size={20} />
        </button>
      </div>

      <h2
        id="delete-project-title"
        className="mt-5 font-display text-xl font-bold"
      >
        Excluir projeto?
      </h2>

      <p className="mt-3 break-words text-sm leading-relaxed text-muted">
        Você está prestes a excluir o projeto{" "}
        <strong className="text-foreground">
          {project.name}
        </strong>.
        Esta ação não poderá ser desfeita.
      </p>

      {hasTasks && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-xl border border-warning/20 bg-warning/10 p-4 text-sm text-warning"
        >
          <AlertTriangle size={20} className="shrink-0" />

          <div>
            <p className="font-semibold">
              Existem tarefas vinculadas
            </p>

            <p className="mt-1 text-xs leading-relaxed">
              Desvincule as {project.total_tasks} tarefas
              deste projeto antes de excluí-lo.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl bg-danger/10 p-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      <div className="mt-6 flex justify-end gap-3 border-t border-border pt-5">
        <Button
          type="button"
          variant="secondary"
          disabled={loading}
          onClick={closeDialog}
        >
          Cancelar
        </Button>

        <Button
          type="button"
          variant="danger"
          loading={loading}
          disabled={hasTasks}
          onClick={handleConfirm}
        >
          Excluir projeto
        </Button>
      </div>
    </dialog>
  );
}
