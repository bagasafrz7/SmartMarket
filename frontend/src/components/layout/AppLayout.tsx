import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { useSidebarStore } from '../../stores/sidebarStore';

export const AppLayout: React.FC = () => {
  const { mobileOpen, setMobileOpen } = useSidebarStore();

  // Tutup drawer saat menekan ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setMobileOpen]);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-800">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex shrink-0 h-full">
        <Sidebar variant="desktop" />
      </div>

      {/* Mobile Drawer Overlay */}
      <div className="lg:hidden">
        {/* Backdrop */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Sliding Panel */}
        <div
          className={`fixed inset-y-0 left-0 z-50 w-[280px] bg-white transition-transform duration-200 ease-in-out shadow-2xl ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <Sidebar variant="mobile" />
        </div>
      </div>

      {/* Main Body (Topbar + Scrollable Page Outlet) */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
