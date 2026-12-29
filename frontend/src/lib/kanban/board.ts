import type {
  Task,
  TaskStatus,
} from "@/types/task";

export type KanbanGroups = Record<
  TaskStatus,
  Task[]
>;

export function groupTasks(
  tasks: Task[]
): KanbanGroups {
  const groups: KanbanGroups = {
    pending: [],
    in_progress: [],
    completed: [],
  };

  for (const task of tasks) {
    groups[task.status].push(task);
  }

  return groups;
}

export function findTask(
  tasks: Task[],
  taskId: number
): Task | undefined {
  return tasks.find(
    (task) => task.id === taskId
  );
}

export function moveTask(
  tasks: Task[],
  taskId: number,
  status: TaskStatus
): Task[] {
  return tasks.map((task) => {
    if (
      task.id !== taskId ||
      task.status === status
    ) {
      return task;
    }

    return {
      ...task,
      status,
    };
  });
}

export function replaceTask(
  tasks: Task[],
  updatedTask: Task
): Task[] {
  return tasks.map((task) =>
    task.id === updatedTask.id
      ? updatedTask
      : task
  );
}

export function getKanbanProgress(
  tasks: Task[]
): number {
  if (tasks.length === 0) {
    return 0;
  }

  const completed = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  return Math.round(
    (completed / tasks.length) * 100
  );
}
