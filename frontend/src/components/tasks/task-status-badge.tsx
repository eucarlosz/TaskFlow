import {
  Clock3,
  Timer,
  CircleCheck,
} from "lucide-react";

import type { TaskStatus } from "@/types/task";

import {
  TASK_STATUS_LABELS,
} from "@/lib/tasks/constants";

const statusConfig = {
  pending: {
    icon: Clock3,
    className: "bg-warning/10 text-warning",
  },

  in_progress: {
    icon: Timer,
    className: "bg-info/10 text-info",
  },

  completed: {
    icon: CircleCheck,
    className: "bg-success/10 text-success",
  },
};

interface TaskStatusBadgeProps {
  status: TaskStatus;
}

export function TaskStatusBadge({
  status,
}: TaskStatusBadgeProps) {
  const config = statusConfig[status];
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

      {TASK_STATUS_LABELS[status]}
    </span>
  );
}
