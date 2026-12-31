"use client";

import { motion } from "motion/react";

import {
  FolderKanban,
  CalendarDays,
  ListTodo,
  Pencil,
  Trash2,
  ArrowUpRight,
} from "lucide-react";

import {
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_STYLES,
} from "@/lib/projects/constants";

import type { Project } from "@/types/project";

interface ProjectCardProps {
  project: Project;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
  onOpen: (project: Project) => void;
}

function formatDate(value: string | null): string {
  if (!value) return "Sem prazo";

  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

export function ProjectCard({
  project,
  onEdit,
  onDelete,
  onOpen,
}: ProjectCardProps) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      whileHover={{ y: -4 }}
      className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-shadow hover:shadow-xl"
    >
      <div
        className="absolute inset-x-0 top-0 h-[3px]"
        style={{ backgroundColor: project.color }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-10 blur-3xl"
        style={{ backgroundColor: project.color }}
      />

      <div className="relative flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: `${project.color}20`,
              color: project.color,
            }}
          >
            <FolderKanban size={24} />
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label={`Editar ${project.name}`}
              title="Editar projeto"
              onClick={() => onEdit(project)}
              className="rounded-lg p-2 text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
            >
              <Pencil size={16} />
            </button>

            <button
              type="button"
              aria-label={`Excluir ${project.name}`}
              title="Excluir projeto"
              onClick={() => onDelete(project)}
              className="rounded-lg p-2 text-muted transition-colors hover:bg-danger/10 hover:text-danger"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        <div className="mt-5">
          <h2 className="truncate font-display text-lg font-bold">
            {project.name}
          </h2>

          <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-muted">
            {project.description || "Nenhuma descrição informada."}
          </p>
        </div>

        <div className="mt-4">
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${PROJECT_STATUS_STYLES[project.status]}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {PROJECT_STATUS_LABELS[project.status]}
          </span>
        </div>

        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-muted">
              Progresso
            </span>

            <span className="text-sm font-bold">
              {project.progress}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Progresso do projeto"
            aria-valuenow={project.progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 overflow-hidden rounded-full bg-surface-elevated"
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${project.progress}%` }}
              transition={{ duration: 0.7 }}
              className="h-full rounded-full"
              style={{ backgroundColor: project.color }}
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
          <span className="flex items-center gap-2">
            <ListTodo size={15} />
            {project.completed_tasks}/{project.total_tasks} tarefas
          </span>

          <span className="flex items-center gap-2">
            <CalendarDays size={15} />
            {formatDate(project.due_date)}
          </span>
        </div>

        <div className="mt-auto pt-5">
          <button
            type="button"
            onClick={() => onOpen(project)}
            className="flex w-full items-center justify-between border-t border-border pt-4 text-sm font-medium text-primary-light transition-colors hover:text-foreground"
          >
            Ver projeto
            <ArrowUpRight size={17} />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
