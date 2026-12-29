import type {
  Task,
  CreateTaskData,
  UpdateTaskData,
} from "@/types/task";

export class TaskError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "TaskError";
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
    response = await fetch(`/api/tasks${path}`, {
      ...options,
      headers,
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw new TaskError(
      503,
      "Não foi possível conectar ao servidor."
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new TaskError(
      response.status,
      typeof data?.message === "string"
        ? data.message
        : "Não foi possível concluir a operação."
    );
  }

  if (data === null) {
    throw new TaskError(
      502,
      "O servidor retornou uma resposta inválida."
    );
  }

  return data as T;
}

export const taskService = {
  list(): Promise<Task[]> {
    return request<Task[]>();
  },

  get(id: number): Promise<Task> {
    return request<Task>(`/${id}`);
  },

  create(data: CreateTaskData): Promise<Task> {
    return request<Task>("", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update(
    id: number,
    data: UpdateTaskData
  ): Promise<Task> {
    return request<Task>(`/${id}`, {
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
