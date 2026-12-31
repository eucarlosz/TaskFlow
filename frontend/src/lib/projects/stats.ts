import type {
  Project,
  ProjectStats,
} from "@/types/project";

export function calculateProjectStats(
  projects: Project[]
): ProjectStats {
  const total = projects.length;

  const planning = projects.filter(
    (project) => project.status === "planning"
  ).length;

  const inProgress = projects.filter(
    (project) => project.status === "in_progress"
  ).length;

  const completed = projects.filter(
    (project) => project.status === "completed"
  ).length;

  const archived = projects.filter(
    (project) => project.status === "archived"
  ).length;

  const totalTasks = projects.reduce(
    (sum, project) => sum + project.total_tasks,
    0
  );

  const completedTasks = projects.reduce(
    (sum, project) => sum + project.completed_tasks,
    0
  );

  const averageProgress = total > 0
    ? Math.round(
        projects.reduce(
          (sum, project) => sum + project.progress,
          0
        ) / total
      )
    : 0;

  return {
    total,
    planning,
    inProgress,
    completed,
    archived,
    averageProgress,
    totalTasks,
    completedTasks,
  };
}
