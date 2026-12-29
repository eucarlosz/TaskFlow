"use client";

import { useState } from "react";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  pointerWithin,
  rectIntersection,
  type CollisionDetection,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";

import {
  KanbanColumn,
} from "@/components/kanban/kanban-column";

import {
  KanbanCard,
} from "@/components/kanban/kanban-card";

import {
  DroppableColumn,
} from "@/components/kanban/droppable-column";

import {
  KANBAN_COLUMNS,
  isKanbanStatus,
} from "@/lib/kanban/constants";

import {
  groupTasks,
  findTask,
} from "@/lib/kanban/board";

import type {
  Task,
  TaskStatus,
} from "@/types/task";

interface KanbanBoardProps {
  tasks: Task[];
  disabled?: boolean;
  onMove?: (
    taskId: number,
    status: TaskStatus
  ) => void;
  onCreate?: (status: TaskStatus) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
}

const collisionDetection: CollisionDetection = (args) => {
  if (args.pointerCoordinates) {
    return pointerWithin(args);
  }

  return rectIntersection(args);
};

export function KanbanBoard({
  tasks,
  disabled = false,
  onMove,
  onCreate,
  onEdit,
  onDelete,
}: KanbanBoardProps) {
  const [activeTaskId, setActiveTaskId] =
    useState<number | null>(null);

  const groups = groupTasks(tasks);

  const activeTask =
    activeTaskId !== null
      ? findTask(tasks, activeTaskId)
      : undefined;

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor)
  );

  function handleDragStart(event: DragStartEvent) {
    const taskId = event.active.data.current?.taskId;

    if (typeof taskId === "number") {
      setActiveTaskId(taskId);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveTaskId(null);

    if (disabled || !onMove) {
      return;
    }

    const taskId = event.active.data.current?.taskId;
    const destination = event.over?.id;

    if (
      typeof taskId !== "number" ||
      !isKanbanStatus(destination)
    ) {
      return;
    }

    const task = findTask(tasks, taskId);

    if (!task || task.status === destination) {
      return;
    }

    onMove(taskId, destination);
  }

  return (
    <DndContext
      id="taskflow-kanban"
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveTaskId(null)}
      accessibility={{
        screenReaderInstructions: {
          draggable:
            "Pressione espaco para iniciar a movimentacao. Use as setas para mover, espaco para soltar e Escape para cancelar.",
        },
      }}
    >
      <div
        aria-label="Quadro de tarefas"
        className="
          grid min-w-0 grid-cols-1
          items-stretch gap-4
          xl:grid-cols-3
        "
      >
        {KANBAN_COLUMNS.map((column) => (
          <DroppableColumn
            key={column.id}
            status={column.id}
            disabled={disabled || !onMove}
          >
            <KanbanColumn
              config={column}
              tasks={groups[column.id]}
              disabled={disabled || !onMove}
              onCreate={onCreate}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </DroppableColumn>
        ))}
      </div>

      <DragOverlay dropAnimation={null}>
        {activeTask ? (
          <div className="pointer-events-none rotate-2">
            <KanbanCard
              task={activeTask}
              dragging
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
