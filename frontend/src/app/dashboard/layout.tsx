
import { Suspense } from "react";

import type { ReactNode } from "react";

import { LoaderCircle } from "lucide-react";

import { requireUser } from "@/lib/auth/require-user";
import { DashboardShell } from "@/components/layout/dashboard-shell";

interface DashboardLayoutProps {
  children: ReactNode;
}

function DashboardLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <LoaderCircle
          size={30}
          className="animate-spin text-primary"
        />

        <p className="text-sm text-muted">
          Preparando seu workspace...
        </p>
      </div>
    </div>
  );
}

async function ProtectedDashboard({
  children,
}: DashboardLayoutProps) {
  const user = await requireUser();

  return (
    <DashboardShell user={user}>
      {children}
    </DashboardShell>
  );
}

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ProtectedDashboard>
        {children}
      </ProtectedDashboard>
    </Suspense>
  );
}
