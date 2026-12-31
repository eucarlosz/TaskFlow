"use client";

import { FolderKanban } from "lucide-react";
import type { Project } from "@/types/project";

interface ProjectSelectProps {
  projects: Project[];
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
}

export function ProjectSelect({
  projects,
  value,
  onChange,
  disabled,
}: ProjectSelectProps) {
  const selected = projects.find(
    (project) => project.id === value
  );

  return (
    <div>
      <label
        htmlFor="task-project"
        className="mb-2 block text-sm font-medium"
      >
        Projeto
        <span className="ml-2 text-xs font-normal text-muted">
          Opcional
        </span>
      </label>

      <div className="relative">
        <FolderKanban
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2"
          style={{
            color: selected?.color ?? "var(--muted)",
          }}
        />

        <select
          id="task-project"
          value={value ?? ""}
          onChange={(event) =>
            onChange(
              event.target.value
                ? Number(event.target.value)
                : null
            )
          }
          disabled={disabled}
          className="w-full rounded-xl border border-border bg-background py-3 pl-11 pr-4 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
        >
          <option value="">Sem projeto</option>

          {value !== null && !selected && (
            <option value={value}>
              Projeto vinculado
            </option>
          )}

          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
              {project.status === "archived"
                ? " (Arquivado)"
                : ""}
            </option>
          ))}
        </select>
      </div>

      <p className="mt-2 text-xs text-muted">
        Vincule esta tarefa a um projeto para acompanhar seu progresso.
      </p>
    </div>
  );
}
