import type {
  Project,
  CreateProjectData,
  UpdateProjectData,
} from "@/types/project";

export class ProjectError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "ProjectError";
  }
}

async function request<T>(
  path = "",
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  if (options.body) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;

  try {
    response = await fetch(`/api/projects${path}`, {
      ...options,
      headers,
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw new ProjectError(
      503,
      "Não foi possível conectar ao servidor."
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ProjectError(
      response.status,
      typeof data?.message === "string"
        ? data.message
        : "Não foi possível concluir a operação."
    );
  }

  if (data === null) {
    throw new ProjectError(
      502,
      "O servidor retornou uma resposta inválida."
    );
  }

  return data as T;
}

export const projectService = {
  list(): Promise<Project[]> {
    return request<Project[]>();
  },

  get(id: number): Promise<Project> {
    return request<Project>(`/${id}`);
  },

  create(data: CreateProjectData): Promise<Project> {
    return request<Project>("", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update(
    id: number,
    data: UpdateProjectData
  ): Promise<Project> {
    return request<Project>(`/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  remove(id: number): Promise<void> {
    return request<void>(`/${id}`, {
      method: "DELETE",
    });
  },
};
