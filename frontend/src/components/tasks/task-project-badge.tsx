import { FolderKanban } from "lucide-react";
import type { Project } from "@/types/project";

interface TaskProjectBadgeProps {
  project?: Project | null;
}

export function TaskProjectBadge({
  project,
}: TaskProjectBadgeProps) {
  if (!project) return null;

  return (
    <span
      title={project.name}
      className="inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-medium text-foreground"
      style={{
        backgroundColor: `${project.color}15`,
        borderColor: `${project.color}40`,
      }}
    >
      <FolderKanban
        size={13}
        className="shrink-0"
        style={{ color: project.color }}
        aria-hidden="true"
      />

      <span className="truncate">
        {project.name}
      </span>
    </span>
  );
}
