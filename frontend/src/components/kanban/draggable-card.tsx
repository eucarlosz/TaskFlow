"use client";

import type { Project } from "@/types/project";

import { useDraggable } from "@dnd-kit/core";
import { GripVertical } from "lucide-react";

import {
  KanbanCard,
} from "@/components/kanban/kanban-card";

import type { Task } from "@/types/task";

interface DraggableCardProps {
  task: Task;
  project?: Project;
  disabled?: boolean;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
}

export function DraggableCard({
  project,
  task,
  disabled = false,
  onEdit,
  onDelete,
}: DraggableCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    isDragging,
  } = useDraggable({
    id: `task-${task.id}`,
    data: {
      type: "task",
      taskId: task.id,
      status: task.status,
    },
    disabled,
  });

  return (
    <div
      ref={setNodeRef}
      className={`
        relative min-w-0
        transition-opacity
        ${isDragging ? "opacity-30" : "opacity-100"}
      `}
    >
      <KanbanCard
        task={task}
        project={project}
        onEdit={disabled ? undefined : onEdit}
        onDelete={disabled ? undefined : onDelete}
        dragging={isDragging}
      />

      <button
        ref={setActivatorNodeRef}
        type="button"
        {...attributes}
        {...listeners}
        disabled={disabled}
        aria-label={`Mover tarefa: ${task.title}`}
        title="Arraste para mover a tarefa"
        className="
          absolute left-3 top-3
          flex size-8 touch-none
          cursor-grab items-center justify-center
          rounded-lg bg-surface text-muted
          transition-colors
          hover:bg-primary/10
          hover:text-primary-light
          focus-visible:outline-2
          focus-visible:outline-primary
          active:cursor-grabbing
          disabled:cursor-not-allowed
        "
      >
        <GripVertical size={20} aria-hidden="true" />
      </button>
    </div>
  );
}
