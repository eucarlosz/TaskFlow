
import type {
  AuthResponse,
  LoginCredentials,
  RegisterCredentials,
} from "@/types/auth";

export class AuthError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "AuthError";
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`/api/auth${path}`, {
      ...options,
      credentials: "same-origin",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch {
    throw new AuthError(
      "Não foi possível conectar ao servidor.",
      503
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new AuthError(
      typeof data?.message === "string"
        ? data.message
        : "Não foi possível concluir a solicitação.",
      response.status
    );
  }

  return data as T;
}

export const authService = {
  login(credentials: LoginCredentials) {
    return request<AuthResponse>("/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
  },

  register(credentials: RegisterCredentials) {
    return request<AuthResponse>("/register", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
  },

  me() {
    return request<AuthResponse>("/me", {
      method: "GET",
    });
  },

  logout() {
    return request<{ message: string }>("/logout", {
      method: "POST",
    });
  },
};
