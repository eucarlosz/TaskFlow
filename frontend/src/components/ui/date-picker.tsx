"use client";

import { useState } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { DayPicker } from "react-day-picker";
import { ptBR } from "date-fns/locale";
import { dateKey } from "@/lib/calendar/dates";

interface DatePickerProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function DatePicker({
  id,
  value,
  onChange,
  disabled = false,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);

  const selected = value
    ? new Date(`${value}T12:00:00`)
    : undefined;

  function selectDate(date: Date | undefined) {
    onChange(date ? dateKey(date) : "");
    setOpen(false);
  }

  return (
    <div className="relative">
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-controls={`${id}-calendar`}
        onClick={() => setOpen(!open)}
        className="
          flex w-full items-center gap-3 rounded-xl
          border border-border bg-background px-4 py-3
          text-left text-sm transition-all
          hover:border-primary/60
          focus-visible:outline-none
          focus-visible:ring-2 focus-visible:ring-primary/30
          disabled:opacity-50
        "
      >
        <CalendarDays
          size={19}
          className="shrink-0 text-primary-light"
        />

        <span className={`flex-1 ${value ? "" : "text-muted"}`}>
          {selected
            ? selected.toLocaleDateString("pt-BR")
            : "Selecionar data"}
        </span>

        <ChevronDown
          size={16}
          className={`text-muted transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && !disabled && (
          <motion.div
            id={`${id}-calendar`}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="
              mt-3 rounded-2xl border border-border
              bg-surface p-3 shadow-xl sm:p-4
            "
          >
            <DayPicker
              mode="single"
              locale={ptBR}
              selected={selected}
              defaultMonth={selected}
              onSelect={selectDate}
              captionLayout="dropdown"
              startMonth={new Date(1900, 0)}
              endMonth={new Date(2100, 11)}
              showOutsideDays
              className="taskflow-datepicker"
            />

            <div className="
              mt-3 flex items-center justify-between
              border-t border-border pt-3
            ">
              <button
                type="button"
                onClick={() => selectDate(undefined)}
                className="rounded-lg px-3 py-2 text-xs text-muted hover:bg-surface-hover"
              >
                Limpar
              </button>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-xs text-muted hover:bg-surface-hover"
              >
                Fechar
              </button>

              <button
                type="button"
                onClick={() => selectDate(new Date())}
                className="rounded-lg bg-primary/10 px-3 py-2 text-xs font-medium text-primary-light hover:bg-primary/20"
              >
                Hoje
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
