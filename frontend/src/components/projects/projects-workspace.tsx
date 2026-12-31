"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Plus, Search, FolderKanban, X } from "lucide-react";
import { toast } from "sonner";

import { ProjectsHeader } from "./projects-header";
import { ProjectsOverview } from "./projects-overview";
import { ProjectCard } from "./project-card";
import { ProjectForm } from "./project-form";
import { ProjectDeleteDialog } from "./project-delete-dialog";
import { ProjectDetails } from "./project-details";

import {
  DEFAULT_PROJECT_FILTERS,
  filterProjects,
} from "@/lib/projects/filters";

import { calculateProjectStats } from "@/lib/projects/stats";
import { PROJECT_STATUS_OPTIONS } from "@/lib/projects/constants";

import {
  projectService,
  ProjectError,
} from "@/services/project-service";

import type {
  Project,
  CreateProjectData,
  ProjectFilters,
  ProjectStatusFilter,
  ProjectSort,
} from "@/types/project";

import type { Task } from "@/types/task";

interface ProjectsWorkspaceProps {
  initialProjects: Project[];
  tasks: Task[];
}

type ProjectModal =
  | { type: "create" }
  | { type: "edit"; project: Project }
  | { type: "delete"; project: Project }
  | { type: "details"; project: Project }
  | null;

const fieldClass =
  "rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export function ProjectsWorkspace({
  initialProjects,
  tasks,
}: ProjectsWorkspaceProps) {
  const router = useRouter();

  const [projects, setProjects] = useState(initialProjects);
  const [previousProjects, setPreviousProjects] =
    useState(initialProjects);

  if (previousProjects !== initialProjects) {
    setPreviousProjects(initialProjects);
    setProjects(initialProjects);
  }
  const [filters, setFilters] = useState<ProjectFilters>(
    DEFAULT_PROJECT_FILTERS
  );
  const [modal, setModal] = useState<ProjectModal>(null);

  const stats = useMemo(
    () => calculateProjectStats(projects),
    [projects]
  );

  const visibleProjects = useMemo(
    () => filterProjects(projects, filters),
    [projects, filters]
  );

  const hasActiveFilters =
    filters.search !== "" ||
    filters.status !== "all" ||
    filters.sort !== "newest";

  function handleError(error: unknown): never {
    if (
      error instanceof ProjectError &&
      error.status === 401
    ) {
      toast.error("Sua sessão expirou.");
      router.replace("/");
      router.refresh();
    }

    throw error;
  }

  async function handleSave(data: CreateProjectData) {
    try {
      if (modal?.type === "edit") {
        const updated = await projectService.update(
          modal.project.id,
          data
        );

        setProjects((current) =>
          current.map((project) =>
            project.id === updated.id
              ? updated
              : project
          )
        );

        toast.success("Projeto atualizado com sucesso!");
      } else {
        const created = await projectService.create(data);

        setProjects((current) => [
          created,
          ...current,
        ]);

        toast.success("Projeto criado com sucesso!");
      }

      router.refresh();
    } catch (error) {
      handleError(error);
    }
  }

  async function handleDelete() {
    if (modal?.type !== "delete") return;

    const id = modal.project.id;

    try {
      await projectService.remove(id);

      setProjects((current) =>
        current.filter((project) => project.id !== id)
      );

      toast.success("Projeto excluído com sucesso!");

      router.refresh();
    } catch (error) {
      handleError(error);
    }
  }

  function openCreate() {
    setModal({ type: "create" });
  }

  function openEdit(project: Project) {
    setModal({ type: "edit", project });
  }

  return (
    <div className="space-y-7">
      <ProjectsHeader onCreate={openCreate} />

      <ProjectsOverview stats={stats} />

      <section className="rounded-2xl border border-border bg-surface p-4">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              aria-label="Buscar projetos"
              value={filters.search}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  search: event.target.value,
                }))
              }
              placeholder="Buscar projetos..."
              className={`${fieldClass} w-full pl-11`}
            />
          </div>

          <select
            aria-label="Filtrar por status"
            value={filters.status}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                status: event.target.value as ProjectStatusFilter,
              }))
            }
            className={fieldClass}
          >
            <option value="all">Todos os status</option>

            {PROJECT_STATUS_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Ordenar projetos"
            value={filters.sort}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                sort: event.target.value as ProjectSort,
              }))
            }
            className={fieldClass}
          >
            <option value="newest">Mais recentes</option>
            <option value="oldest">Mais antigos</option>
            <option value="name">Nome A-Z</option>
            <option value="progress">Maior progresso</option>
            <option value="due_date">Prazo mais próximo</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() =>
                setFilters(DEFAULT_PROJECT_FILTERS)
              }
              className="flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm text-muted hover:bg-surface-hover hover:text-foreground"
            >
              <X size={16} />
              Limpar
            </button>
          )}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">
            Meus projetos
          </h2>

          <span className="text-xs text-muted">
            {visibleProjects.length} de {projects.length}
          </span>
        </div>

        {visibleProjects.length === 0 && (
          <div className="mb-5 rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
            <FolderKanban
              size={36}
              className="mx-auto text-primary-light"
            />

            <h3 className="mt-4 font-display text-lg font-bold">
              {projects.length === 0
                ? "Seu próximo projeto começa aqui"
                : "Nenhum projeto encontrado"}
            </h3>

            <p className="mt-2 text-sm text-muted">
              {projects.length === 0
                ? "Crie um projeto e organize suas tarefas."
                : "Experimente alterar os filtros."}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
          <AnimatePresence>
            {visibleProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onEdit={openEdit}
                onDelete={(item) =>
                  setModal({ type: "delete", project: item })
                }
                onOpen={(item) =>
                  setModal({ type: "details", project: item })
                }
              />
            ))}
          </AnimatePresence>

          <motion.button
            type="button"
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={openCreate}
            className="group flex min-h-72 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-surface/40 p-8 transition-colors hover:border-primary/50 hover:bg-primary/5"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary-light transition-transform group-hover:scale-110">
              <Plus size={28} />
            </div>

            <span className="mt-4 font-display text-lg font-bold">
              Novo projeto
            </span>

            <span className="mt-2 text-sm text-muted">
              Comece uma nova ideia
            </span>
          </motion.button>
        </div>
      </section>

      {(modal?.type === "create" ||
        modal?.type === "edit") && (
        <ProjectForm
          key={
            modal.type === "edit"
              ? modal.project.id
              : "new"
          }
          project={
            modal.type === "edit"
              ? modal.project
              : undefined
          }
          onClose={() => setModal(null)}
          onSubmit={handleSave}
        />
      )}

      {modal?.type === "delete" && (
        <ProjectDeleteDialog
          project={modal.project}
          onClose={() => setModal(null)}
          onConfirm={handleDelete}
        />
      )}

      {modal?.type === "details" && (
        <ProjectDetails
          project={modal.project}
          tasks={tasks}
          onClose={() => setModal(null)}
          onEdit={openEdit}
        />
      )}
    </div>
  );
}
