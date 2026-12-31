"use client";

import { motion } from "motion/react";
import { Plus, FolderKanban } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProjectsHeaderProps {
  onCreate: () => void;
}

export function ProjectsHeader({
  onCreate,
}: ProjectsHeaderProps) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <div className="mb-3 flex items-center gap-2 text-sm font-medium text-primary-light">
          <FolderKanban size={16} />
          Workspace / Projetos
        </div>

        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Projetos
        </h1>

        <p className="mt-2 text-sm text-muted">
          Transforme suas ideias em resultados.
          Organize e acompanhe cada etapa.
        </p>
      </div>

      <Button onClick={onCreate}>
        <Plus size={18} />
        Novo projeto
      </Button>
    </motion.header>
  );
}
