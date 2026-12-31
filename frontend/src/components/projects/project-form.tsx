"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Check, FolderKanban, Palette, X } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  PROJECT_COLORS,
  DEFAULT_PROJECT_COLOR,
  PROJECT_STATUS_OPTIONS,
} from "@/lib/projects/constants";

import type {
  Project,
  ProjectStatus,
  CreateProjectData,
} from "@/types/project";

interface ProjectFormProps {
  project?: Project;
  onClose: () => void;
  onSubmit: (data: CreateProjectData) => Promise<void>;
}

const fieldClass =
  "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60";

export function ProjectForm({
  project,
  onClose,
  onSubmit,
}: ProjectFormProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const submitLock = useRef(false);

  const [name, setName] = useState(project?.name ?? "");
  const [description, setDescription] = useState(
    project?.description ?? ""
  );
  const [color, setColor] = useState(
    project?.color ?? DEFAULT_PROJECT_COLOR
  );
  const [status, setStatus] = useState<ProjectStatus>(
    project?.status ?? "planning"
  );
  const [dueDate, setDueDate] = useState(
    project?.due_date ?? ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function closeForm() {
    if (!submitLock.current) {
      dialogRef.current?.close();
      onClose();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitLock.current) return;

    setError("");

    if (!name.trim() || name.trim().length > 100) {
      setError("Informe um nome entre 1 e 100 caracteres.");
      return;
    }

    if (description.trim().length > 2000) {
      setError("A descrição deve conter até 2000 caracteres.");
      return;
    }

    submitLock.current = true;
    setLoading(true);

    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        color,
        status,
        due_date: dueDate || null,
      });

      dialogRef.current?.close();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível salvar o projeto."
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
      aria-labelledby="project-form-title"
      onCancel={(event) => {
        event.preventDefault();
        closeForm();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-3xl border border-border bg-surface p-0 text-foreground shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <div className="p-6 sm:p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: `${color}20`,
                color,
              }}
            >
              <FolderKanban size={24} />
            </div>

            <div>
              <h2
                id="project-form-title"
                className="font-display text-xl font-bold"
              >
                {project ? "Editar projeto" : "Novo projeto"}
              </h2>

              <p className="mt-1 text-xs text-muted">
                Organize suas ideias em um só lugar.
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Fechar formulário"
            disabled={loading}
            onClick={closeForm}
            className="rounded-lg p-2 text-muted hover:bg-surface-hover disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="project-name"
              className="mb-2 block text-sm font-medium"
            >
              Nome do projeto
            </label>

            <input
              id="project-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ex.: TaskFlow 2.0"
              maxLength={100}
              required
              disabled={loading}
              className={fieldClass}
            />
          </div>

          <div>
            <label
              htmlFor="project-description"
              className="mb-2 block text-sm font-medium"
            >
              Descrição
            </label>

            <textarea
              id="project-description"
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              placeholder="Descreva os objetivos do projeto..."
              rows={4}
              maxLength={2000}
              disabled={loading}
              className={`${fieldClass} resize-y`}
            />

            <p className="mt-1 text-right text-xs text-muted">
              {description.length}/2000
            </p>
          </div>

          <fieldset disabled={loading}>
            <legend className="mb-3 text-sm font-medium">
              Cor do projeto
            </legend>

            <div className="flex flex-wrap items-center gap-3">
              {PROJECT_COLORS.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-label={`Selecionar cor ${item}`}
                  aria-pressed={color === item}
                  onClick={() => setColor(item)}
                  className={`flex h-9 w-9 items-center justify-center rounded-full transition-transform hover:scale-110 ${
                    color === item
                      ? "ring-2 ring-foreground ring-offset-4 ring-offset-surface"
                      : ""
                  }`}
                  style={{ backgroundColor: item }}
                >
                  {color === item && (
                    <Check size={17} className="text-white" />
                  )}
                </button>
              ))}

              <div
  title="Escolher cor personalizada"
  className="relative flex h-9 w-9 items-center justify-center rounded-full p-[3px] transition-transform hover:scale-110 focus-within:ring-2 focus-within:ring-primary"
  style={{
    background: "conic-gradient(#EF4444, #F59E0B, #10B981, #06B6D4, #3B82F6, #EC4899, #EF4444)",
  }}
>
  <div className="flex h-full w-full items-center justify-center rounded-full bg-surface">
    <Palette size={17} />
  </div>

  <input
    type="color"
    aria-label="Escolher cor personalizada"
    value={color}
    onChange={(event) =>
      setColor(event.target.value.toUpperCase())
    }
    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
  />
</div>
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="project-status"
                className="mb-2 block text-sm font-medium"
              >
                Status
              </label>

              <select
                id="project-status"
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as ProjectStatus)
                }
                disabled={loading}
                className={fieldClass}
              >
                {PROJECT_STATUS_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="project-due-date"
                className="mb-2 block text-sm font-medium"
              >
                Prazo
              </label>

              <input
                id="project-due-date"
                type="date"
                value={dueDate}
                onChange={(event) =>
                  setDueDate(event.target.value)
                }
                disabled={loading}
                className={fieldClass}
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-danger/20 bg-danger/10 p-3 text-sm text-danger"
            >
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-border pt-5">
            <Button
              type="button"
              variant="secondary"
              disabled={loading}
              onClick={closeForm}
            >
              Cancelar
            </Button>

            <Button type="submit" loading={loading}>
              {project ? "Salvar alterações" : "Criar projeto"}
            </Button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
