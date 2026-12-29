"use client";

import { useMemo, useState } from "react";

import {
  DEFAULT_TASK_FILTERS,
  filterTasks,
  hasActiveTaskFilters,
} from "@/lib/tasks/filters";

import type {
  Task,
  TaskFilters,
} from "@/types/task";

export function useTaskFilters(tasks: Task[]) {
  const [filters, setFilters] =
    useState<TaskFilters>({
      ...DEFAULT_TASK_FILTERS,
    });

  const filteredTasks = useMemo(
    () => filterTasks(tasks, filters),
    [tasks, filters]
  );

  function updateFilter<K extends keyof TaskFilters>(
    key: K,
    value: TaskFilters[K]
  ) {
    setFilters((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function clearFilters() {
    setFilters({
      ...DEFAULT_TASK_FILTERS,
    });
  }

  return {
    filters,
    filteredTasks,
    updateFilter,
    clearFilters,
    hasActiveFilters: hasActiveTaskFilters(filters),
    totalTasks: tasks.length,
    visibleTasks: filteredTasks.length,
  };
}
