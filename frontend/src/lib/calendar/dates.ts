export type CalendarView = "month" | "week" | "day";

export const WEEKDAYS = [
  "Dom", "Seg", "Ter", "Qua",
  "Qui", "Sex", "Sab",
];

export function dateKey(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function addDays(date: Date, amount: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

export function startOfWeek(date: Date): Date {
  return addDays(date, -date.getDay());
}

export function getCalendarDays(
  date: Date,
  view: CalendarView
): Date[] {
  if (view === "day") {
    return [date];
  }

  if (view === "week") {
    const start = startOfWeek(date);

    return Array.from(
      { length: 7 },
      (_, index) => addDays(start, index)
    );
  }

  const firstDay = new Date(
    date.getFullYear(),
    date.getMonth(),
    1
  );

  const start = startOfWeek(firstDay);

  return Array.from(
    { length: 42 },
    (_, index) => addDays(start, index)
  );
}

export function navigateDate(
  date: Date,
  view: CalendarView,
  direction: number
): Date {
  if (view === "month") {
    return new Date(
      date.getFullYear(),
      date.getMonth() + direction,
      1
    );
  }

  return addDays(
    date,
    direction * (view === "week" ? 7 : 1)
  );
}

export function formatCalendarTitle(
  date: Date,
  view: CalendarView
): string {
  if (view === "day") {
    return date.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  if (view === "week") {
    const start = startOfWeek(date);
    const end = addDays(start, 6);

    return `${start.toLocaleDateString("pt-BR")} - ${end.toLocaleDateString("pt-BR")}`;
  }

  return date.toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });
}
