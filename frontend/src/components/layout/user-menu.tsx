
"use client";

import { useState, useEffect, useRef } from "react";

import {
  ChevronDown,
  Mail,
  ShieldCheck,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import { LogoutButton } from "@/components/auth/logout-button";

import type { User } from "@/types/auth";

interface UserMenuProps {
  user: User;
}

export function UserMenu({ user }: UserMenuProps) {
  const [open, setOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join("")
    .toUpperCase();

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(event: PointerEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-label="Menu do usuário"
        aria-expanded={open}
        aria-controls="user-profile-menu"
        onClick={() => setOpen((previous) => !previous)}
        className="flex items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-surface-hover"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-hover text-sm font-bold text-white">
          {initials}
        </div>

        <div className="hidden max-w-32 text-left sm:block">
          <p className="truncate text-sm font-semibold">
            {user.name}
          </p>

          <p className="text-[11px] text-muted">
            Minha conta
          </p>
        </div>

        <ChevronDown
          size={15}
          className={`hidden text-muted transition-transform sm:block ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="user-profile-menu"
            initial={{
              opacity: reducedMotion ? 1 : 0,
              y: reducedMotion ? 0 : -6,
            }}
            animate={{ opacity: 1, y: 0 }}
            exit={{
              opacity: reducedMotion ? 1 : 0,
              y: reducedMotion ? 0 : -6,
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.18,
            }}
            className="absolute right-0 top-full z-50 mt-3 w-64 max-w-[calc(100vw-32px)] rounded-2xl border border-border bg-surface p-4 shadow-xl"
          >
            <p className="truncate text-sm font-semibold">
              {user.name}
            </p>

            <div className="mt-2 flex items-center gap-2 text-xs text-muted">
              <Mail size={14} className="shrink-0" />

              <span className="truncate">
                {user.email}
              </span>
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-lg bg-success/10 p-3 text-xs text-success">
              <ShieldCheck size={16} />
              Conta autenticada
            </div>

            <div className="my-4 border-t border-border" />

            <LogoutButton />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
