
"use client";

import type { ReactNode } from "react";

import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { MobileNav } from "@/components/layout/mobile-nav";

import type { User } from "@/types/auth";

interface DashboardShellProps {
  user: User;
  children: ReactNode;
}

export function DashboardShell({
  user,
  children,
}: DashboardShellProps) {
  return (
    <div className="flex min-h-dvh bg-background">
      <div className="sticky top-0 hidden h-dvh shrink-0 lg:block">
        <Sidebar />
      </div>

      <MobileNav />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header user={user} />

        <main
          id="dashboard-content"
          className="min-w-0 flex-1"
        >
          <div className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>

        <footer className="border-t border-border px-6 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-muted">
              © 2026 TaskFlow
            </span>

            <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
              Make work flow.
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
