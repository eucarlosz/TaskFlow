import "server-only";

import { BackendError } from "@/lib/auth/backend";

import type {
  CreateTaskData,
  UpdateTaskData,
  TaskPriority,
  TaskStatus,
} from "@/types/task";

function validateTitle(value: unknown): string {
  if (typeof value !== "string") {
    throw new BackendError(
      422,
      "Informe o título da tarefa."
    );
  }

  const title = value.trim();

  if (title.length < 1 || title.length > 150) {
    throw new BackendError(
      422,
      "O título deve conter entre 1 e 150 caracteres."
    );
  }

  return title;
}

function validateDescription(
  value: unknown
): string {
  if (typeof value !== "string") {
    throw new BackendError(
      422,
      "Informe uma descrição válida."
    );
  }

  return value.trim();
}

function validatePriority(
  value: unknown
): TaskPriority {
  if (
    value !== "low" &&
    value !== "medium" &&
    value !== "high"
  ) {
    throw new BackendError(
      422,
      "Selecione uma prioridade válida."
    );
  }

  return value;
}

function validateStatus(
  value: unknown
): TaskStatus {
  if (
    value !== "pending" &&
    value !== "in_progress" &&
    value !== "completed"
  ) {
    throw new BackendError(
      422,
      "Selecione um status válido."
    );
  }

  return value;
}

export function validateCreateTask(
  body: Record<string, unknown>
): CreateTaskData {
  return {
    title: validateTitle(body.title),

    description: validateDescription(
      body.description === undefined
        ? ""
        : body.description
    ),

    priority: validatePriority(
      body.priority === undefined
        ? "medium"
        : body.priority
    ),

    status: validateStatus(
      body.status === undefined
        ? "pending"
        : body.status
    ),
  };
}

export function validateUpdateTask(
  body: Record<string, unknown>
): UpdateTaskData {
  const data: UpdateTaskData = {};

  if ("title" in body) {
    data.title = validateTitle(body.title);
  }

  if ("description" in body) {
    data.description = validateDescription(
      body.description
    );
  }

  if ("priority" in body) {
    data.priority = validatePriority(
      body.priority
    );
  }

  if ("status" in body) {
    data.status = validateStatus(body.status);
  }

  if (Object.keys(data).length === 0) {
    throw new BackendError(
      422,
      "Nenhuma alteração foi informada."
    );
  }

  return data;
}

export function validateTaskId(
  value: string
): number {
  if (!/^[1-9]\d*$/.test(value)) {
    throw new BackendError(
      400,
      "Identificador de tarefa inválido."
    );
  }

  const id = Number(value);

  if (
    !Number.isSafeInteger(id) ||
    id > 2147483647
  ) {
    throw new BackendError(
      400,
      "Identificador de tarefa inválido."
    );
  }

  return id;
}
