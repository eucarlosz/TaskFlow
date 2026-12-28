
"use client";

import { motion, useReducedMotion } from "motion/react";
import { LoaderCircle } from "lucide-react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

interface ButtonProps
  extends Omit<
    ComponentPropsWithoutRef<typeof motion.button>,
    "children"
  > {
  children?: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  fullWidth?: boolean;
}

const variants = {
  primary:
    "bg-primary text-primary-foreground hover:bg-primary-hover",
  secondary:
    "border border-border bg-surface text-foreground hover:bg-surface-hover",
  ghost:
    "bg-transparent text-muted hover:bg-surface-hover hover:text-foreground",
  danger:
    "bg-red-600 text-white hover:bg-red-700",
};

const sizes = {
  sm: "h-9 px-3 text-xs",
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-6 text-sm",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  disabled,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      whileHover={
        reducedMotion || disabled || loading
          ? undefined
          : { y: -1 }
      }
      whileTap={
        reducedMotion || disabled || loading
          ? undefined
          : { scale: 0.98 }
      }
      transition={{
        duration: 0.15,
      }}
      className={`
        inline-flex items-center justify-center gap-2
        rounded-xl font-semibold
        transition-colors
        disabled:cursor-not-allowed disabled:opacity-50
        ${variants[variant]}
        ${sizes[size]}
        ${fullWidth ? "w-full" : ""}
        ${className}
      `}
    >
      {loading && (
        <LoaderCircle
          size={18}
          className="animate-spin"
          aria-hidden="true"
        />
      )}

      {children}
    </motion.button>
  );
}
