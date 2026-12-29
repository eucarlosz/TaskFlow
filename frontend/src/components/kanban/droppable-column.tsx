"use client";

import { useDroppable } from "@dnd-kit/core";

import type { ReactNode } from "react";
import type { TaskStatus } from "@/types/task";

interface DroppableColumnProps {
  status: TaskStatus;
  children: ReactNode;
  disabled?: boolean;
}

export function DroppableColumn({
  status,
  children,
  disabled = false,
}: DroppableColumnProps) {
  const {
    setNodeRef,
    isOver,
  } = useDroppable({
    id: status,
    data: {
      type: "column",
      status,
    },
    disabled,
  });

  return (
    <div
      ref={setNodeRef}
      className={`
        flex min-w-0 flex-col
        rounded-2xl
        transition-all duration-200
        motion-reduce:transition-none
        [&>section]:flex-1
        ${
          isOver
            ? "bg-primary/5 ring-2 ring-primary ring-offset-2 ring-offset-background"
            : "ring-0"
        }
      `}
    >
      {children}
    </div>
  );
}
