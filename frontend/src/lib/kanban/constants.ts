import {
  Clock3,
  Timer,
  CircleCheck,
  type LucideIcon,
} from "lucide-react";

import type { TaskStatus } from "@/types/task";

export interface KanbanColumnConfig {
  id: TaskStatus;
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  background: string;
  indicator: string;
  border: string;
}

export const KANBAN_COLUMNS: KanbanColumnConfig[] = [
  {
    id: "pending",
    title: "Pendentes",
    description: "Aguardando início",
    icon: Clock3,
    color: "text-warning",
    background: "bg-warning/10",
    indicator: "bg-warning",
    border: "border-warning/30",
  },
  {
    id: "in_progress",
    title: "Em andamento",
    description: "Atividades em execução",
    icon: Timer,
    color: "text-info",
    background: "bg-info/10",
    indicator: "bg-info",
    border: "border-info/30",
  },
  {
    id: "completed",
    title: "Concluídas",
    description: "Atividades finalizadas",
    icon: CircleCheck,
    color: "text-success",
    background: "bg-success/10",
    indicator: "bg-success",
    border: "border-success/30",
  },
];

export function isKanbanStatus(
  value: unknown
): value is TaskStatus {
  return (
    value === "pending" ||
    value === "in_progress" ||
    value === "completed"
  );
}
