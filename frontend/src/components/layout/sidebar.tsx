
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import { Logo } from "@/components/brand/logo";

import { useSidebarStore } from "@/stores/sidebar-store";

import {
  workspaceNavigation,
  settingsNavigation,
} from "@/lib/navigation";

import type { NavigationItem } from "@/lib/navigation";

interface SidebarProps {
  mobile?: boolean;
}

interface SidebarLinkProps {
  item: NavigationItem;
  collapsed: boolean;
  onNavigate: () => void;
}

function SidebarLink({
  item,
  collapsed,
  onNavigate,
}: SidebarLinkProps) {
  const pathname = usePathname();
  const Icon = item.icon;

  const active =
    item.href === "/dashboard"
      ? pathname === item.href
      : pathname === item.href ||
        pathname.startsWith(`${item.href}/`);

  const className = `
    group relative flex h-11 w-full items-center
    gap-3 rounded-xl px-3 text-sm font-medium
    transition-colors
    ${collapsed ? "justify-center" : ""}
    ${
      active
        ? "bg-primary/15 text-primary-light"
        : "text-muted hover:bg-surface-hover hover:text-foreground"
    }
  `;

  const content = (
    <>
      {active && (
        <span
          aria-hidden="true"
          className="absolute left-0 h-6 w-[3px] rounded-r-full bg-primary"
        />
      )}

      <Icon size={19} className="shrink-0" />

      {!collapsed && (
        <span className="flex-1 truncate">
          {item.label}
        </span>
      )}

      {!collapsed && !item.available && (
        <span className="rounded-md bg-surface-elevated px-1.5 py-1 font-mono text-[8px] uppercase">
          Em breve
        </span>
      )}
    </>
  );

  if (!item.available) {
    return (
      <button
        type="button"
        disabled
        aria-label={`${item.label} — Em breve`}
        title={`${item.label} — Em breve`}
        className={`${className} cursor-not-allowed opacity-50`}
      >
        {content}
      </button>
    );
  }

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-label={item.label}
      aria-current={active ? "page" : undefined}
      title={collapsed ? item.label : undefined}
      className={className}
    >
      {content}
    </Link>
  );
}

export function Sidebar({
  mobile = false,
}: SidebarProps) {
  const reducedMotion = useReducedMotion();

  const collapsed = useSidebarStore(
    (state) => state.collapsed
  );

  const toggleSidebar = useSidebarStore(
    (state) => state.toggleSidebar
  );

  const setMobileOpen = useSidebarStore(
    (state) => state.setMobileOpen
  );

  const compact = mobile ? false : collapsed;

  function handleNavigate() {
    if (mobile) {
      setMobileOpen(false);
    }
  }

  return (
    <motion.aside
      initial={false}
      animate={{
        width: compact ? 84 : 264,
      }}
      transition={{
        duration: reducedMotion ? 0 : 0.25,
        ease: "easeInOut",
      }}
      className="flex h-dvh shrink-0 flex-col overflow-hidden border-r border-border bg-surface"
    >
      <div className="flex min-h-24 items-center justify-between gap-2 px-4">
        <AnimatePresence mode="wait" initial={false}>
          {compact ? (
            <motion.div
              key="compact"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.15,
              }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary font-display text-lg font-bold italic text-white"
            >
              TF
            </motion.div>
          ) : (
            <motion.div
              key="expanded"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.15,
              }}
              className="min-w-0 flex-1"
            >
              <Logo className="!w-[140px]" />
            </motion.div>
          )}
        </AnimatePresence>

        {!compact && (
          <button
            type="button"
            onClick={
              mobile
                ? () => setMobileOpen(false)
                : toggleSidebar
            }
            aria-label={
              mobile
                ? "Fechar menu"
                : "Recolher menu"
            }
            className="rounded-lg p-2 text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            {mobile ? (
              <X size={19} />
            ) : (
              <PanelLeftClose size={19} />
            )}
          </button>
        )}
      </div>

      {compact && (
        <div className="mb-4 flex justify-center">
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Expandir menu"
            title="Expandir menu"
            className="rounded-lg p-2 text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            <PanelLeftOpen size={19} />
          </button>
        </div>
      )}

      <nav
        aria-label="Navegação principal"
        className="flex flex-1 flex-col overflow-y-auto px-3 pb-4"
      >
        {!compact && (
          <p className="mb-3 px-3 font-mono text-[10px] font-medium uppercase tracking-widest text-muted">
            Workspace
          </p>
        )}

        <div className="flex flex-col gap-1">
          {workspaceNavigation.map((item) => (
            <SidebarLink
              key={item.href}
              item={item}
              collapsed={compact}
              onNavigate={handleNavigate}
            />
          ))}
        </div>

        <div className="mt-auto pt-8">
          <div className="mb-4 border-t border-border" />

          {!compact && (
            <p className="mb-3 px-3 font-mono text-[10px] font-medium uppercase tracking-widest text-muted">
              Preferências
            </p>
          )}

          {settingsNavigation.map((item) => (
            <SidebarLink
              key={item.href}
              item={item}
              collapsed={compact}
              onNavigate={handleNavigate}
            />
          ))}
        </div>
      </nav>

      <footer className="border-t border-border p-4">
        {compact ? (
          <div className="flex justify-center">
            <span
              title="TaskFlow"
              className="h-2 w-2 rounded-full bg-primary"
            />
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />

            <div>
              <p className="text-xs font-medium">
                TaskFlow
              </p>

              <p className="mt-1 font-mono text-[9px] uppercase tracking-wider text-muted">
                Make work flow.
              </p>
            </div>
          </div>
        )}
      </footer>
    </motion.aside>
  );
}
