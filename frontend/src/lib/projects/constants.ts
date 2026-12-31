import type { ProjectStatus } from "@/types/project";

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  planning: "Planejamento",
  in_progress: "Em andamento",
  completed: "Concluído",
  archived: "Arquivado",
};

export const PROJECT_STATUS_STYLES: Record<ProjectStatus, string> = {
  planning: "bg-warning/10 text-warning",
  in_progress: "bg-info/10 text-info",
  completed: "bg-success/10 text-success",
  archived: "bg-muted/10 text-muted",
};

export const PROJECT_STATUS_OPTIONS: {
  value: ProjectStatus;
  label: string;
}[] = [
  { value: "planning", label: "Planejamento" },
  { value: "in_progress", label: "Em andamento" },
  { value: "completed", label: "Concluído" },
  { value: "archived", label: "Arquivado" },
];

export const PROJECT_COLORS = [
  "#7856E8",
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#EC4899",
  "#06B6D4",
  "#64748B",
] as const;

export const DEFAULT_PROJECT_COLOR = "#7856E8";
