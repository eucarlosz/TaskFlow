import type { Task } from "@/types/task";
import type { Project } from "@/types/project";

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  color: string;
  type: "task" | "project";
  completed: boolean;
  task?: Task;
  project?: Project;
}

export function getCalendarEvents(
  tasks: Task[],
  projects: Project[]
): CalendarEvent[] {
  const events: CalendarEvent[] = [];

  const projectMap = new Map(
    projects.map((project) => [project.id, project])
  );

  for (const task of tasks) {
    if (!task.due_date) continue;

    const project = task.project_id
      ? projectMap.get(task.project_id)
      : undefined;

    events.push({
      id: `task-${task.id}`,
      title: task.title,
      date: task.due_date,
      color: project?.color ?? "#7856E8",
      type: "task",
      completed: task.status === "completed",
      task,
      project,
    });
  }

  for (const project of projects) {
    if (!project.due_date) continue;

    events.push({
      id: `project-${project.id}`,
      title: project.name,
      date: project.due_date,
      color: project.color,
      type: "project",
      completed: project.status === "completed",
      project,
    });
  }

  return events.sort(
    (a, b) => a.date.localeCompare(b.date)
  );
}
