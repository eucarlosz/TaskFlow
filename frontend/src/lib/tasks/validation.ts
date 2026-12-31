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

function validateDescription(value: unknown): string {
  if (
    typeof value !== "string" ||
    value.trim().length > 2000
  ) {
    throw new BackendError(
      422,
      "A descrição deve conter até 2000 caracteres."
    );
  }

  return value.trim();
}

function validatePriority(value: unknown): TaskPriority {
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

function validateStatus(value: unknown): TaskStatus {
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

function validateProjectId(
  value: unknown
): number | null {
  if (value === null) {
    return null;
  }

  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 1 ||
    value > 2147483647
  ) {
    throw new BackendError(
      422,
      "Selecione um projeto válido."
    );
  }

  return value;
}

function validateDueDate(value: unknown): string | null {
  if (value === null) {
    return null;
  }

  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value.startsWith("0000")
  ) {
    throw new BackendError(
      422,
      "Informe uma data de prazo válida."
    );
  }

  const date = new Date(`${value}T00:00:00Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new BackendError(
      422,
      "Informe uma data de prazo válida."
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

    due_date: validateDueDate(
      body.due_date === undefined
        ? null
        : body.due_date
    ),

    project_id: validateProjectId(
      body.project_id === undefined
        ? null
        : body.project_id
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
    data.priority = validatePriority(body.priority);
  }

  if ("status" in body) {
    data.status = validateStatus(body.status);
  }

  if ("due_date" in body) {
    data.due_date = validateDueDate(body.due_date);
  }

  if ("project_id" in body) {
    data.project_id = validateProjectId(
      body.project_id
    );
  }

  if (Object.keys(data).length === 0) {
    throw new BackendError(
      422,
      "Nenhuma alteração foi informada."
    );
  }

  return data;
}

export function validateTaskId(value: string): number {
  const id = Number(value);

  if (
    !/^[1-9]\d*$/.test(value) ||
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
