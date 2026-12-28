
"use client";

import {
  ListTodo,
  Clock3,
  Timer,
  CircleCheck,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

type StatsVariant =
  | "total"
  | "pending"
  | "progress"
  | "completed";

interface StatsCardProps {
  title: string;
  value: number;
  description: string;
  variant: StatsVariant;
  percentage: number;
  index?: number;
}

const variants = {
  total: {
    icon: ListTodo,
    color: "text-primary-light",
    background: "bg-primary/10",
    bar: "bg-primary",
  },
  pending: {
    icon: Clock3,
    color: "text-warning",
    background: "bg-warning/10",
    bar: "bg-warning",
  },
  progress: {
    icon: Timer,
    color: "text-info",
    background: "bg-info/10",
    bar: "bg-info",
  },
  completed: {
    icon: CircleCheck,
    color: "text-success",
    background: "bg-success/10",
    bar: "bg-success",
  },
};

export function StatsCard({
  title,
  value,
  description,
  variant,
  percentage,
  index = 0,
}: StatsCardProps) {
  const reducedMotion = useReducedMotion();

  const config = variants[variant];
  const Icon = config.icon;

  const progress = Math.max(
    0,
    Math.min(100, percentage)
  );

  return (
    <motion.article
      initial={{
        opacity: reducedMotion ? 1 : 0,
        y: reducedMotion ? 0 : 16,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      whileHover={
        reducedMotion ? undefined : { y: -4 }
      }
      transition={{
        duration: reducedMotion ? 0 : 0.3,
        delay: reducedMotion ? 0 : index * 0.07,
      }}
      className="group relative min-w-0 overflow-hidden rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-primary/30 sm:p-6"
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100 ${config.background}`}
      />

      <div className="relative">
        <div className="flex items-center justify-between">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-xl ${config.background} ${config.color}`}
          >
            <Icon size={23} strokeWidth={1.8} />
          </div>

          <span className="font-mono text-xs tabular-nums text-muted">
            {progress}%
          </span>
        </div>

        <p className="mt-6 text-sm font-medium text-muted">
          {title}
        </p>

        <p className="mt-2 font-display text-4xl font-semibold tracking-tight tabular-nums">
          {value.toLocaleString("pt-BR")}
        </p>

        <p className="mt-2 text-xs leading-relaxed text-muted">
          {description}
        </p>

        <div
          role="progressbar"
          aria-label={`Proporção de ${title.toLowerCase()}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="mt-6 h-1.5 overflow-hidden rounded-full bg-surface-elevated"
        >
          <motion.div
            initial={{
              width: reducedMotion
                ? `${progress}%`
                : 0,
            }}
            animate={{
              width: `${progress}%`,
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.8,
              delay: reducedMotion ? 0 : index * 0.1,
              ease: "easeOut",
            }}
            className={`h-full rounded-full ${config.bar}`}
          />
        </div>
      </div>
    </motion.article>
  );
}
