
"use client";

import { useId } from "react";

import type {
  ComponentPropsWithoutRef,
  ReactNode,
} from "react";

interface InputProps
  extends ComponentPropsWithoutRef<"input"> {
  label?: string;
  error?: string;
  icon?: ReactNode;
  trailing?: ReactNode;
}

export function Input({
  label,
  error,
  icon,
  trailing,
  id,
  className = "",
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="flex w-full flex-col gap-2">
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-foreground"
        >
          {label}
        </label>
      )}

      <div
        className={`
          relative flex items-center
          rounded-xl border bg-surface
          transition-colors
          focus-within:border-primary
          focus-within:ring-2
          focus-within:ring-primary/15
          ${error ? "border-danger" : "border-border"}
        `}
      >
        {icon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-4 flex items-center text-muted"
          >
            {icon}
          </span>
        )}

        <input
          {...props}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${inputId}-error` : undefined
          }
          className={`
            h-12 w-full rounded-xl
            bg-transparent text-sm text-foreground
            placeholder:text-muted
            outline-none focus-visible:outline-none
            disabled:opacity-50
            ${icon ? "pl-12" : "pl-4"}
            ${trailing ? "pr-12" : "pr-4"}
            ${className}
          `}
        />

        {trailing && (
          <div className="absolute right-3 flex items-center">
            {trailing}
          </div>
        )}
      </div>

      {error && (
        <span
          id={`${inputId}-error`}
          role="alert"
          className="text-xs text-danger"
        >
          {error}
        </span>
      )}
    </div>
  );
}
