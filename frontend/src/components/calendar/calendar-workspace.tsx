"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import { Toaster, toast } from "sonner";
import { useTheme } from "next-themes";

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  CheckCircle2,
  FolderKanban,
  Clock3,
  ListTodo,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { TaskForm } from "@/components/tasks/task-form";
import { taskService, TaskError } from "@/services/task-service";

import {
  dateKey,
  getCalendarDays,
  navigateDate,
  formatCalendarTitle,
  WEEKDAYS,
} from "@/lib/calendar/dates";

import type { CalendarView } from "@/lib/calendar/dates";
import { getCalendarEvents } from "@/lib/calendar/events";

import type { Task, CreateTaskData } from "@/types/task";
import type { Project } from "@/types/project";

interface CalendarWorkspaceProps {
  initialTasks: Task[];
  projects: Project[];
  initialDate: string;
}

const views: { value: CalendarView; label: string }[] = [
  { value: "month", label: "Mês" },
  { value: "week", label: "Semana" },
  { value: "day", label: "Dia" },
];

export function CalendarWorkspace({
  initialTasks,
  projects,
  initialDate,
}: CalendarWorkspaceProps) {
  const router = useRouter();
  const { resolvedTheme } = useTheme();

  const [tasks, setTasks] = useState(initialTasks);
  const [view, setView] = useState<CalendarView>("month");

  const [currentDate, setCurrentDate] = useState(
    () => new Date(`${initialDate}T12:00:00`)
  );

  const [today, setToday] = useState(initialDate);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [selectedDate, setSelectedDate] = useState(initialDate);

  const events = useMemo(
    () => getCalendarEvents(tasks, projects),
    [tasks, projects]
  );

  const days = useMemo(
    () => getCalendarDays(currentDate, view),
    [currentDate, view]
  );

  const eventsByDate = useMemo(() => {
    const result = new Map<string, typeof events>();

    for (const event of events) {
      const existing = result.get(event.date) ?? [];
      result.set(event.date, [...existing, event]);
    }

    return result;
  }, [events]);

  const stats = [
    {
      label: "Tarefas agendadas",
      value: events.filter(e => e.type === "task").length,
      icon: CalendarDays,
      color: "text-primary-light",
      background: "bg-primary/10",
    },
    {
      label: "Prazos pendentes",
      value: events.filter(e => !e.completed).length,
      icon: Clock3,
      color: "text-warning",
      background: "bg-warning/10",
    },
    {
      label: "Concluídos",
      value: events.filter(e => e.completed).length,
      icon: CheckCircle2,
      color: "text-success",
      background: "bg-success/10",
    },
    {
      label: "Projetos agendados",
      value: events.filter(e => e.type === "project").length,
      icon: FolderKanban,
      color: "text-info",
      background: "bg-info/10",
    },
  ];

  function openCreate(date: string) {
    setEditingTask(null);
    setSelectedDate(date);
    setFormOpen(true);
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setSelectedDate(task.due_date ?? today);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingTask(null);
  }

  function goToday() {
    const now = new Date();
    setToday(dateKey(now));
    setCurrentDate(now);
  }

  async function handleSave(data: CreateTaskData) {
    try {
      if (editingTask) {
        const updated = await taskService.update(
          editingTask.id,
          data
        );

        setTasks(current =>
          current.map(task =>
            task.id === updated.id ? updated : task
          )
        );

        toast.success("Tarefa atualizada!");
      } else {
        const created = await taskService.create(data);

        setTasks(current => [...current, created]);

        toast.success("Tarefa agendada com sucesso!");
      }

      if (data.due_date) {
        setCurrentDate(
          new Date(`${data.due_date}T12:00:00`)
        );
      }

      closeForm();
      router.refresh();
    } catch (error) {
      if (error instanceof TaskError && error.status === 401) {
        router.replace("/");
        router.refresh();
      }

      throw error;
    }
  }

  return (
    <div className="min-w-0 space-y-7">
      <Toaster
        theme={resolvedTheme === "light" ? "light" : "dark"}
        position="bottom-right"
        richColors
        closeButton
      />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="
          relative overflow-hidden rounded-3xl
          border border-border bg-surface p-6 sm:p-8
        "
      >
        <div className="
          pointer-events-none absolute -right-20 -top-32
          h-80 w-80 rounded-full bg-primary/15 blur-3xl
        " />

        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm text-primary-light">
              <CalendarDays size={17} />
              Planejamento e produtividade
            </div>

            <h1 className="font-display text-3xl font-bold sm:text-4xl">
              Calendário
            </h1>

            <p className="mt-2 text-sm text-muted">
              Organize seu tempo e acompanhe seus próximos prazos.
            </p>
          </div>

          <Button
            onClick={() => openCreate(dateKey(currentDate))}
          >
            <Plus size={18} />
            Nova tarefa
          </Button>
        </div>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06 }}
            className="rounded-2xl border border-border bg-surface p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted">
                {stat.label}
              </span>

              <div className={`rounded-xl p-2.5 ${stat.background} ${stat.color}`}>
                <stat.icon size={20} />
              </div>
            </div>

            <div className="mt-3 font-display text-3xl font-bold">
              {stat.value}
            </div>
          </motion.div>
        ))}
      </div>

      <section className="overflow-hidden rounded-3xl border border-border bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border p-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-xl border border-border bg-background p-1">
              <button
                type="button"
                aria-label="Período anterior"
                onClick={() => setCurrentDate(
                  date => navigateDate(date, view, -1)
                )}
                className="rounded-lg p-2 text-muted hover:bg-surface-hover hover:text-foreground"
              >
                <ChevronLeft size={19} />
              </button>

              <button
                type="button"
                aria-label="Próximo período"
                onClick={() => setCurrentDate(
                  date => navigateDate(date, view, 1)
                )}
                className="rounded-lg p-2 text-muted hover:bg-surface-hover hover:text-foreground"
              >
                <ChevronRight size={19} />
              </button>
            </div>

            <h2 className="font-display text-lg font-bold capitalize">
              {formatCalendarTitle(currentDate, view)}
            </h2>

            <Button variant="secondary" size="sm" onClick={goToday}>
              Hoje
            </Button>
          </div>

          <div className="flex rounded-xl border border-border bg-background p-1">
            {views.map(item => (
              <button
                key={item.value}
                type="button"
                aria-pressed={view === item.value}
                onClick={() => setView(item.value)}
                className={`rounded-lg px-4 py-2 text-xs font-medium transition-colors ${
                  view === item.value
                    ? "bg-primary text-white"
                    : "text-muted hover:bg-surface-hover"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <div className={view === "day" ? "" : "min-w-[700px]"}>
            {view !== "day" && (
              <div className="grid grid-cols-7 border-b border-border">
                {WEEKDAYS.map(day => (
                  <div
                    key={day}
                    className="p-3 text-center text-xs font-semibold uppercase tracking-wider text-muted"
                  >
                    {day}
                  </div>
                ))}
              </div>
            )}

            <div className={`grid gap-px bg-border ${
              view === "day" ? "grid-cols-1" : "grid-cols-7"
            }`}>
              {days.map(day => {
                const key = dateKey(day);
                const dayEvents = eventsByDate.get(key) ?? [];
                const isToday = key === today;

                const outsideMonth =
                  view === "month" &&
                  day.getMonth() !== currentDate.getMonth();

                return (
                  <div
                    key={key}
                    className={`
                      group min-w-0 p-3 transition-colors
                      ${view === "month" ? "min-h-32" : "min-h-80"}
                      ${outsideMonth ? "bg-background" : "bg-surface"}
                      ${isToday ? "ring-1 ring-inset ring-primary/50" : ""}
                    `}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <button
                        type="button"
                        aria-label={`Ver dia ${day.toLocaleDateString("pt-BR")}`}
                        onClick={() => {
                          setCurrentDate(day);
                          setView("day");
                        }}
                        className={`flex h-8 w-8 items-center justify-center rounded-xl text-sm font-medium ${
                          isToday
                            ? "bg-primary text-white"
                            : outsideMonth
                              ? "text-muted opacity-50"
                              : "hover:bg-surface-hover"
                        }`}
                      >
                        {day.getDate()}
                      </button>

                      <button
                        type="button"
                        aria-label={`Criar tarefa em ${day.toLocaleDateString("pt-BR")}`}
                        onClick={() => openCreate(key)}
                        className="rounded-lg p-1.5 text-muted hover:bg-primary/10 hover:text-primary-light"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <div className="space-y-2">
                      {dayEvents.map(event => {
                        const Icon = event.type === "project"
                          ? FolderKanban
                          : event.completed
                            ? CheckCircle2
                            : ListTodo;

                        const eventClass = `
                          flex w-full items-center gap-2
                          rounded-lg border-l-2 px-2.5 py-2
                          text-left text-xs transition-opacity
                          hover:opacity-80
                        `;

                        const style = {
                          backgroundColor: `${event.color}15`,
                          borderColor: event.color,
                        };

                        const content = (
                          <>
                            <Icon
                              size={14}
                              className="shrink-0"
                              style={{ color: event.color }}
                            />

                            <span className={`min-w-0 truncate ${
                              event.completed ? "line-through opacity-60" : ""
                            }`}>
                              {event.title}
                            </span>
                          </>
                        );

                        return event.task ? (
                          <button
                            key={event.id}
                            type="button"
                            title={event.title}
                            onClick={() => openEdit(event.task!)}
                            className={eventClass}
                            style={style}
                          >
                            {content}
                          </button>
                        ) : (
                          <Link
                            key={event.id}
                            href="/dashboard/projects"
                            title={event.title}
                            className={eventClass}
                            style={style}
                          >
                            {content}
                          </Link>
                        );
                      })}

                      {view !== "month" && dayEvents.length === 0 && (
                        <p className="py-6 text-center text-xs text-muted">
                          Nenhum prazo agendado.
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 border-t border-border p-4 text-xs text-muted">
          <span className="flex items-center gap-2">
            <ListTodo size={15} className="text-primary-light" />
            Tarefas
          </span>

          <span className="flex items-center gap-2">
            <FolderKanban size={15} className="text-info" />
            Projetos
          </span>

          <span className="flex items-center gap-2">
            <CheckCircle2 size={15} className="text-success" />
            Concluídos
          </span>
        </div>
      </section>

      {formOpen && (
        <TaskForm
          key={editingTask?.id ?? selectedDate}
          projects={projects}
          task={editingTask ?? undefined}
          initialDueDate={selectedDate}
          onClose={closeForm}
          onSubmit={handleSave}
        />
      )}
    </div>
  );
}
