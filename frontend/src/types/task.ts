export type TaskStatus =
  | "pending"
  | "in_progress"
  | "completed";

export type TaskPriority =
  | "low"
  | "medium"
  | "high";

export interface Task {
  id: number;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  project_id: number | null;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskStats {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  completionRate: number;
}

export interface CreateTaskData {
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  project_id?: number | null;
  due_date?: string | null;
}

export type UpdateTaskData =
  Partial<CreateTaskData>;

export type TaskStatusFilter =
  TaskStatus | "all";

export type TaskPriorityFilter =
  TaskPriority | "all";

export type TaskSort =
  | "newest"
  | "oldest"
  | "priority"
  | "title";

export type TaskProjectFilter =
  | "all"
  | "none"
  | number;

export interface TaskFilters {
  project: TaskProjectFilter;
  search: string;
  status: TaskStatusFilter;
  priority: TaskPriorityFilter;
  sort: TaskSort;
}
