
import {
  LayoutDashboard,
  ListTodo,
  Kanban,
  FolderKanban,
  CalendarDays,
  UsersRound,
  ChartNoAxesColumn,
  Settings,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

export interface NavigationItem {
  label: string;
  href: string;
  icon: LucideIcon;
  available: boolean;
}

export const workspaceNavigation: NavigationItem[] = [
  {
    label: "Visão geral",
    href: "/dashboard",
    icon: LayoutDashboard,
    available: true,
  },
  {
    label: "Minhas tarefas",
    href: "/dashboard/tasks",
    icon: ListTodo,
    available: false,
  },
  {
    label: "Kanban",
    href: "/dashboard/kanban",
    icon: Kanban,
    available: false,
  },
  {
    label: "Projetos",
    href: "/dashboard/projects",
    icon: FolderKanban,
    available: false,
  },
  {
    label: "Calendário",
    href: "/dashboard/calendar",
    icon: CalendarDays,
    available: false,
  },
  {
    label: "Equipes",
    href: "/dashboard/teams",
    icon: UsersRound,
    available: false,
  },
  {
    label: "Relatórios",
    href: "/dashboard/reports",
    icon: ChartNoAxesColumn,
    available: false,
  },
];

export const settingsNavigation: NavigationItem[] = [
  {
    label: "Configurações",
    href: "/dashboard/settings",
    icon: Settings,
    available: false,
  },
];
