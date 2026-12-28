
"use client";

import { useEffect, useRef } from "react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import { Sidebar } from "@/components/layout/sidebar";
import { useSidebarStore } from "@/stores/sidebar-store";

export function MobileNav() {
  const reducedMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const mobileOpen = useSidebarStore(
    (state) => state.mobileOpen
  );

  const setMobileOpen = useSidebarStore(
    (state) => state.setMobileOpen
  );

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (mobileOpen && !dialog.open) {
      dialog.showModal();
    }

    if (!mobileOpen && dialog.open) {
      dialog.close();
    }
  }, [mobileOpen]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");

    function handleResize() {
      if (media.matches) {
        setMobileOpen(false);
      }
    }

    media.addEventListener("change", handleResize);

    return () => {
      media.removeEventListener("change", handleResize);
    };
  }, [setMobileOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Menu de navegação"
      onCancel={(event) => {
        event.preventDefault();
        setMobileOpen(false);
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          setMobileOpen(false);
        }
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none border-0 bg-transparent p-0 text-foreground backdrop:bg-black/60 lg:hidden"
    >
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ x: reducedMotion ? 0 : -280 }}
            animate={{ x: 0 }}
            exit={{ x: reducedMotion ? 0 : -280 }}
            transition={{
              duration: reducedMotion ? 0 : 0.25,
              ease: "easeInOut",
            }}
            className="w-fit max-w-full"
          >
            <Sidebar mobile />
          </motion.div>
        )}
      </AnimatePresence>
    </dialog>
  );
}
