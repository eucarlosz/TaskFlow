import {
  ArrowDown,
  Minus,
  ArrowUp,
} from "lucide-react";

import type { TaskPriority } from "@/types/task";

import {
  TASK_PRIORITY_LABELS,
} from "@/lib/tasks/constants";

const priorityConfig = {
  low: {
    icon: ArrowDown,
    className: "bg-success/10 text-success",
  },

  medium: {
    icon: Minus,
    className: "bg-warning/10 text-warning",
  },

  high: {
    icon: ArrowUp,
    className: "bg-danger/10 text-danger",
  },
};

interface TaskPriorityBadgeProps {
  priority: TaskPriority;
}

export function TaskPriorityBadge({
  priority,
}: TaskPriorityBadgeProps) {
  const config = priorityConfig[priority];
  const Icon = config.icon;

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        whitespace-nowrap rounded-lg
        px-2.5 py-1.5
        text-xs font-medium
        ${config.className}
      `}
    >
      <Icon size={13} aria-hidden="true" />

      {TASK_PRIORITY_LABELS[priority]}
    </span>
  );
}
