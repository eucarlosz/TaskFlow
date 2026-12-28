
import {
  Sparkles,
  ShieldCheck,
} from "lucide-react";

import { DashboardVisual } from "@/components/dashboard/dashboard-visual";

interface WelcomeBannerProps {
  firstName: string;
}

export function WelcomeBanner({
  firstName,
}: WelcomeBannerProps) {
  return (
    <section className="relative isolate overflow-hidden rounded-3xl border border-border bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-24 h-96 w-96 rounded-full bg-primary/15 blur-[110px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(var(--muted) 1px, transparent 1px), linear-gradient(90deg, var(--muted) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="relative grid items-center lg:grid-cols-[1.15fr_1fr]">
        <div className="p-7 sm:p-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary-light">
            <Sparkles size={14} />
            Seu espaço de trabalho
          </div>

          <h2 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Olá, {firstName}.
          </h2>

          <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
            Organize suas ideias, acompanhe seus
            projetos e transforme planejamento
            em resultados.
          </p>

          <div className="mt-8 flex items-center gap-2 text-xs font-medium text-success">
            <ShieldCheck size={17} />
            Workspace autenticado
          </div>
        </div>

        <DashboardVisual />
      </div>
    </section>
  );
}
