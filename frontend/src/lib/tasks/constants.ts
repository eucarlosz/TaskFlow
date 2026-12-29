import type {
  TaskStatus,
  TaskPriority,
} from "@/types/task";

export const TASK_STATUS_LABELS: Record<
  TaskStatus,
  string
> = {
  pending: "Pendente",
  in_progress: "Em andamento",
  completed: "Concluída",
};

export const TASK_PRIORITY_LABELS: Record<
  TaskPriority,
  string
> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
};

export const TASK_PRIORITY_ORDER: Record<
  TaskPriority,
  number
> = {
  low: 1,
  medium: 2,
  high: 3,
};

export const TASK_STATUS_OPTIONS: TaskStatus[] = [
  "pending",
  "in_progress",
  "completed",
];

export const TASK_PRIORITY_OPTIONS: TaskPriority[] = [
  "low",
  "medium",
  "high",
];
