
"use client";

import { motion, useReducedMotion } from "motion/react";
import { Logo } from "@/components/brand/logo";
import { SceneWrapper } from "@/components/three/scene-wrapper";

export function AuthShowcase() {
  const reducedMotion = useReducedMotion();

  return (
    <aside className="relative hidden min-h-[calc(100dvh-32px)] flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#15151c] p-10 text-white lg:flex">

      {/* Iluminação ambiente */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-[#7856e8]/10 blur-[120px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#7856e8]/15 blur-[120px]"
      />

      {/* Identidade visual */}

      <header className="relative z-10 flex items-center justify-between">

        <Logo className="!max-w-[180px]" priority />

        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

          <span className="font-mono text-[10px] uppercase tracking-widest text-white/40">
            Workspace
          </span>
        </div>

      </header>

      {/* Objeto 3D */}

      <div className="relative flex flex-1 items-center justify-center">
        <SceneWrapper />
      </div>

      {/* Apresentação */}

      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative z-10"
      >

        <span className="mb-5 block font-mono text-[10px] uppercase tracking-[0.25em] text-[#a99af5]">
          A new way to work
        </span>

        <h2 className="max-w-lg font-display text-4xl font-semibold leading-[1.1] tracking-tight xl:text-5xl">
          Menos distrações.
          <br />
          <span className="text-[#a99af5]">
            Mais resultados.
          </span>
        </h2>

        <p className="mt-5 max-w-sm text-sm leading-7 text-white/50">
          Um espaço para organizar suas ideias,
          acompanhar seus projetos e transformar
          planejamento em resultados.
        </p>

      </motion.div>

      <footer className="relative mt-10 flex items-center justify-between border-t border-white/10 pt-5">

        <span className="font-mono text-[10px] uppercase tracking-widest text-white/35">
          Make work flow.
        </span>

        <span className="font-mono text-[10px] text-white/35">
          01 — 02
        </span>

      </footer>

    </aside>
  );
}
