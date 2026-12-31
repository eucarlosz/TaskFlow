export type ProjectStatus =
  | "planning"
  | "in_progress"
  | "completed"
  | "archived";

export interface Project {
  id: number;
  name: string;
  description: string;
  color: string;
  status: ProjectStatus;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  total_tasks: number;
  completed_tasks: number;
  progress: number;
}

export interface CreateProjectData {
  name: string;
  description: string;
  color: string;
  status: ProjectStatus;
  due_date: string | null;
}

export type UpdateProjectData = Partial<CreateProjectData>;

export type ProjectStatusFilter = ProjectStatus | "all";

export type ProjectSort =
  | "newest"
  | "oldest"
  | "name"
  | "progress"
  | "due_date";

export interface ProjectFilters {
  search: string;
  status: ProjectStatusFilter;
  sort: ProjectSort;
}

export interface ProjectStats {
  total: number;
  planning: number;
  inProgress: number;
  completed: number;
  archived: number;
  averageProgress: number;
  totalTasks: number;
  completedTasks: number;
}
