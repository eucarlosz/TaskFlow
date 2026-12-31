import type {
  Project,
  ProjectFilters,
} from "@/types/project";

export const DEFAULT_PROJECT_FILTERS: ProjectFilters = {
  search: "",
  status: "all",
  sort: "newest",
};

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

export function filterProjects(
  projects: Project[],
  filters: ProjectFilters
): Project[] {
  const search = normalize(filters.search);

  const filtered = projects.filter((project) => {
    const matchesSearch =
      !search ||
      normalize(project.name).includes(search) ||
      normalize(project.description).includes(search);

    const matchesStatus =
      filters.status === "all" ||
      project.status === filters.status;

    return matchesSearch && matchesStatus;
  });

  return filtered.sort((a, b) => {
    switch (filters.sort) {
      case "oldest":
        return (
          new Date(a.created_at).getTime() -
          new Date(b.created_at).getTime()
        );

      case "name":
        return a.name.localeCompare(b.name, "pt-BR");

      case "progress":
        return b.progress - a.progress;

      case "due_date":
        if (!a.due_date && !b.due_date) return 0;
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;

        return a.due_date.localeCompare(b.due_date);

      case "newest":
      default:
        return (
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
        );
    }
  });
}
