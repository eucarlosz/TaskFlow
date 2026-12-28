
import { AuthShowcase } from "@/components/auth/auth-showcase";
import { AuthForm } from "@/components/auth/auth-form";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Logo } from "@/components/brand/logo";

export default function Home() {
  return (
    <main className="grid min-h-dvh bg-background p-4 lg:grid-cols-[1.05fr_1fr]">

      <AuthShowcase />

      <section className="relative flex min-h-[calc(100dvh-32px)] flex-col">

        <header className="flex min-h-16 items-center justify-between px-3 sm:px-6">

          <div className="lg:hidden">
            <Logo className="!w-[125px]" priority />
          </div>

          <span className="hidden font-mono text-[10px] uppercase tracking-widest text-muted lg:block">
            TaskFlow / Authentication
          </span>

          <ThemeToggle />

        </header>

        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10">
          <AuthForm />
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 px-3 py-5 text-[11px] text-muted sm:px-6">

          <span>© 2026 TaskFlow</span>

          <span className="font-mono text-[10px] uppercase tracking-wider">
            Designed for focus.
          </span>

        </footer>

      </section>

    </main>
  );
}
