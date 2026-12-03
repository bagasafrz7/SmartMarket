import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type SidebarState = {
  /** Desktop sidebar collapse state */
  collapsed: boolean;
  /** Mobile drawer open state (tidak di-persist) */
  mobileOpen: boolean;
};

type SidebarActions = {
  toggleCollapsed: () => void;
  setCollapsed: (collapsed: boolean) => void;
  toggleMobile: () => void;
  setMobileOpen: (open: boolean) => void;
};

export const useSidebarStore = create<SidebarState & SidebarActions>()(
  persist(
    (set) => ({
      collapsed: false,
      mobileOpen: false,
      toggleCollapsed: () => set((s) => ({ collapsed: !s.collapsed })),
      setCollapsed: (collapsed) => set({ collapsed }),
      toggleMobile: () => set((s) => ({ mobileOpen: !s.mobileOpen })),
      setMobileOpen: (mobileOpen) => set({ mobileOpen }),
    }),
    {
      name: 'smartmarket-sidebar',
      partialize: (state) => ({ collapsed: state.collapsed }),
    },
  ),
);
