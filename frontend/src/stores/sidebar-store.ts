
import { create } from "zustand";

interface SidebarState {
  collapsed: boolean;
  mobileOpen: boolean;

  toggleSidebar: () => void;
  setCollapsed: (collapsed: boolean) => void;
  setMobileOpen: (open: boolean) => void;
  toggleMobile: () => void;
}

export const useSidebarStore = create<SidebarState>((set) => ({
  collapsed: false,
  mobileOpen: false,

  toggleSidebar: () =>
    set((state) => ({
      collapsed: !state.collapsed,
    })),

  setCollapsed: (collapsed) =>
    set({ collapsed }),

  setMobileOpen: (mobileOpen) =>
    set({ mobileOpen }),

  toggleMobile: () =>
    set((state) => ({
      mobileOpen: !state.mobileOpen,
    })),
}));
