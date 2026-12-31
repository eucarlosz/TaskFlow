import type {
  Task,
  TaskFilters,
} from "@/types/task";

import {
  TASK_PRIORITY_ORDER,
} from "@/lib/tasks/constants";

export const DEFAULT_TASK_FILTERS: TaskFilters = {
  search: "",
  status: "all",
  priority: "all",
  project: "all",
  sort: "newest",
};

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

export function filterTasks(
  tasks: Task[],
  filters: TaskFilters
): Task[] {
  const search = normalizeText(filters.search);

  const filtered = tasks.filter((task) => {
    const matchesSearch =
      !search ||
      normalizeText(task.title).includes(search) ||
      normalizeText(task.description).includes(search);

    const matchesStatus =
      filters.status === "all" ||
      task.status === filters.status;

    const matchesPriority =
      filters.priority === "all" ||
      task.priority === filters.priority;

    const matchesProject =
      filters.project === "all" ||
      (filters.project === "none"
        ? task.project_id === null
        : task.project_id === filters.project);

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPriority &&
      matchesProject
    );
  });

  return filtered.sort((a, b) => {
    switch (filters.sort) {
      case "oldest":
        return (
          Date.parse(a.created_at) -
          Date.parse(b.created_at)
        ) || a.id - b.id;

      case "priority":
        return (
          TASK_PRIORITY_ORDER[b.priority] -
          TASK_PRIORITY_ORDER[a.priority]
        ) || b.id - a.id;

      case "title":
        return a.title.localeCompare(
          b.title,
          "pt-BR",
          { sensitivity: "base" }
        );

      case "newest":
      default:
        return (
          Date.parse(b.created_at) -
          Date.parse(a.created_at)
        ) || b.id - a.id;
    }
  });
}

export function hasActiveTaskFilters(
  filters: TaskFilters
): boolean {
  return (
    filters.search.trim() !== "" ||
    filters.status !== "all" ||
    filters.priority !== "all" ||
    filters.project !== "all" ||
    filters.sort !== "newest"
  );
}
