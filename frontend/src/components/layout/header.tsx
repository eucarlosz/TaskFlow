
"use client";

import { usePathname } from "next/navigation";

import {
  Menu,
  Search,
  Bell,
  ChevronRight,
} from "lucide-react";

import { ThemeToggle } from "@/components/ui/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";

import { useSidebarStore } from "@/stores/sidebar-store";

import {
  workspaceNavigation,
  settingsNavigation,
} from "@/lib/navigation";

import type { User } from "@/types/auth";

interface HeaderProps {
  user: User;
}

export function Header({ user }: HeaderProps) {
  const pathname = usePathname();

  const toggleMobile = useSidebarStore(
    (state) => state.toggleMobile
  );

  const navigation = [
    ...workspaceNavigation,
    ...settingsNavigation,
  ];

  const currentPage = navigation.find(
    (item) => item.href === pathname
  );

  return (
    <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={toggleMobile}
          aria-label="Abrir menu de navegação"
          className="rounded-xl border border-border bg-surface p-2.5 text-muted transition-colors hover:text-foreground lg:hidden"
        >
          <Menu size={21} />
        </button>

        <div className="min-w-0">
          <div className="hidden items-center gap-2 text-xs text-muted sm:flex">
            <span>Workspace</span>

            <ChevronRight size={12} />

            <span>
              {currentPage?.label ?? "Dashboard"}
            </span>
          </div>

          <h1 className="truncate font-display text-lg font-semibold sm:mt-1">
            {currentPage?.label ?? "Dashboard"}
          </h1>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          disabled
          title="Busca global — Em breve"
          aria-label="Busca global indisponível"
          className="hidden h-11 items-center gap-3 rounded-xl border border-border bg-surface px-3 text-muted opacity-60 lg:flex"
        >
          <Search size={17} />

          <span className="text-xs">
            Buscar...
          </span>
        </button>

        <button
          type="button"
          disabled
          title="Notificações — Em breve"
          aria-label="Notificações indisponíveis"
          className="hidden h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-muted opacity-60 sm:flex"
        >
          <Bell size={19} />
        </button>

        <ThemeToggle />

        <div className="mx-1 hidden h-8 w-px bg-border sm:block" />

        <UserMenu user={user} />
      </div>
    </header>
  );
}
