
"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  CircleAlert,
  CircleCheck,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/auth-service";

type AuthMode = "login" | "register";

interface Feedback {
  type: "success" | "error";
  message: string;
}

export function AuthForm() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();

  const [mode, setMode] = useState<AuthMode>("login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [feedback, setFeedback] =
    useState<Feedback | null>(null);

  function changeMode(nextMode: AuthMode) {
    if (loading || nextMode === mode) return;

    setMode(nextMode);
    setFeedback(null);
    setPassword("");
    setShowPassword(false);
  }

  function handleNameChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    setName(event.currentTarget.value);
  }

  function handleEmailChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    setEmail(event.currentTarget.value);
  }

  function handlePasswordChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    setPassword(event.currentTarget.value);
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setFeedback(null);

    try {
      if (mode === "register") {
        await authService.register({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        });

        setMode("login");
        setPassword("");
        setShowPassword(false);

        setFeedback({
          type: "success",
          message:
            "Conta criada com sucesso! Entre para continuar.",
        });

        return;
      }

      await authService.login({
        email: email.trim().toLowerCase(),
        password,
      });

      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Ocorreu um erro inesperado.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[400px]">
      <div className="mb-9 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-primary" />

        <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
          Seu espaço de trabalho
        </span>
      </div>

      <div
        role="group"
        aria-label="Modo de autenticação"
        className="mb-9 grid grid-cols-2 rounded-xl border border-border bg-surface p-1"
      >
        <button
          type="button"
          disabled={loading}
          aria-pressed={mode === "login"}
          onClick={() => changeMode("login")}
          className={`rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
            mode === "login"
              ? "bg-surface-elevated text-foreground"
              : "text-muted hover:text-foreground"
          }`}
        >
          Entrar
        </button>

        <button
          type="button"
          disabled={loading}
          aria-pressed={mode === "register"}
          onClick={() => changeMode("register")}
          className={`rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
            mode === "register"
              ? "bg-surface-elevated text-foreground"
              : "text-muted hover:text-foreground"
          }`}
        >
          Criar conta
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={{
            opacity: reducedMotion ? 1 : 0,
            y: reducedMotion ? 0 : 8,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          exit={{
            opacity: reducedMotion ? 1 : 0,
            y: reducedMotion ? 0 : -8,
          }}
          transition={{
            duration: reducedMotion ? 0 : 0.2,
          }}
        >
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {mode === "register"
              ? "Comece por aqui."
              : "Bem-vindo de volta."}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-muted">
            {mode === "register"
              ? "Crie sua conta e organize seu próximo grande projeto."
              : "Entre na sua conta e continue de onde parou."}
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-8 flex flex-col gap-5"
          >
            {mode === "register" && (
              <Input
                label="Nome completo"
                name="name"
                type="text"
                placeholder="Seu nome"
                autoComplete="name"
                value={name}
                onChange={handleNameChange}
                icon={<UserRound size={18} />}
                minLength={2}
                maxLength={100}
                disabled={loading}
                required
              />
            )}

            <Input
              label="E-mail"
              name="email"
              type="email"
              placeholder="seu@email.com"
              autoComplete="email"
              value={email}
              onChange={handleEmailChange}
              icon={<Mail size={18} />}
              maxLength={254}
              disabled={loading}
              required
            />

            <Input
              label="Senha"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder={
                mode === "register"
                  ? "No mínimo 8 caracteres"
                  : "Digite sua senha"
              }
              autoComplete={
                mode === "register"
                  ? "new-password"
                  : "current-password"
              }
              value={password}
              onChange={handlePasswordChange}
              minLength={mode === "register" ? 8 : 1}
              maxLength={128}
              icon={<LockKeyhole size={18} />}
              disabled={loading}
              trailing={
                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword
                      ? "Ocultar senha"
                      : "Mostrar senha"
                  }
                  className="rounded-md p-1.5 text-muted transition-colors hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              }
              required
            />

            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={loading}
              className="mt-2"
            >
              <span>
                {loading
                  ? mode === "register"
                    ? "Criando conta..."
                    : "Entrando..."
                  : mode === "register"
                    ? "Criar minha conta"
                    : "Entrar"}
              </span>

              {!loading && <ArrowRight size={18} />}
            </Button>

            <AnimatePresence>
              {feedback && (
                <motion.div
                  role={
                    feedback.type === "error"
                      ? "alert"
                      : "status"
                  }
                  initial={{
                    opacity: reducedMotion ? 1 : 0,
                    y: reducedMotion ? 0 : 6,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  exit={{
                    opacity: reducedMotion ? 1 : 0,
                  }}
                  className={`flex items-start gap-3 rounded-xl border p-3 text-xs leading-relaxed ${
                    feedback.type === "error"
                      ? "border-danger/30 bg-danger/10 text-danger"
                      : "border-success/30 bg-success/10 text-success"
                  }`}
                >
                  {feedback.type === "error" ? (
                    <CircleAlert
                      size={17}
                      className="shrink-0"
                    />
                  ) : (
                    <CircleCheck
                      size={17}
                      className="shrink-0"
                    />
                  )}

                  <span>{feedback.message}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          <p className="mt-8 text-center text-sm text-muted">
            {mode === "register"
              ? "Já possui uma conta? "
              : "Ainda não possui uma conta? "}

            <button
              type="button"
              disabled={loading}
              onClick={() =>
                changeMode(
                  mode === "register"
                    ? "login"
                    : "register"
                )
              }
              className="font-medium text-primary-light hover:underline"
            >
              {mode === "register"
                ? "Entrar"
                : "Cadastre-se"}
            </button>
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
