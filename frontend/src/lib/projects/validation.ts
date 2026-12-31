import "server-only";

import { BackendError } from "@/lib/auth/backend";

import type {
  CreateProjectData,
  UpdateProjectData,
  ProjectStatus,
} from "@/types/project";

function validateName(value: unknown): string {
  if (
    typeof value !== "string" ||
    value.trim().length < 1 ||
    value.trim().length > 100
  ) {
    throw new BackendError(
      422,
      "O nome deve conter entre 1 e 100 caracteres."
    );
  }

  return value.trim();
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

function validateColor(value: unknown): string {
  if (
    typeof value !== "string" ||
    !/^#[0-9a-fA-F]{6}$/.test(value)
  ) {
    throw new BackendError(
      422,
      "Selecione uma cor válida."
    );
  }

  return value.toUpperCase();
}

function validateStatus(value: unknown): ProjectStatus {
  if (
    value !== "planning" &&
    value !== "in_progress" &&
    value !== "completed" &&
    value !== "archived"
  ) {
    throw new BackendError(
      422,
      "Selecione um status válido."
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
    throw new BackendError(422, "Informe uma data válida.");
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new BackendError(422, "Informe uma data válida.");
  }

  return value;
}

export function validateCreateProject(
  body: Record<string, unknown>
): CreateProjectData {
  return {
    name: validateName(body.name),

    description: validateDescription(
      body.description === undefined ? "" : body.description
    ),

    color: validateColor(
      body.color === undefined ? "#7856E8" : body.color
    ),

    status: validateStatus(
      body.status === undefined ? "planning" : body.status
    ),

    due_date: validateDueDate(
      body.due_date === undefined ? null : body.due_date
    ),
  };
}

export function validateUpdateProject(
  body: Record<string, unknown>
): UpdateProjectData {
  const data: UpdateProjectData = {};

  if ("name" in body) {
    data.name = validateName(body.name);
  }

  if ("description" in body) {
    data.description = validateDescription(body.description);
  }

  if ("color" in body) {
    data.color = validateColor(body.color);
  }

  if ("status" in body) {
    data.status = validateStatus(body.status);
  }

  if ("due_date" in body) {
    data.due_date = validateDueDate(body.due_date);
  }

  if (Object.keys(data).length === 0) {
    throw new BackendError(
      422,
      "Nenhuma alteração foi informada."
    );
  }

  return data;
}

export function validateProjectId(value: string): number {
  const id = Number(value);

  if (
    !/^[1-9]\d*$/.test(value) ||
    !Number.isSafeInteger(id) ||
    id > 2147483647
  ) {
    throw new BackendError(
      400,
      "Identificador de projeto inválido."
    );
  }

  return id;
}
