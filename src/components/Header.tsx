import React from 'react';
import { Home, ChevronRight, Menu } from 'lucide-react';

interface HeaderProps {
  breadcrumbs: { label: string; active?: boolean; action?: () => void }[];
  onToggleMobileSidebar: () => void;
  user: { name: string; email: string; avatar: string } | null;
}

export default function Header({ breadcrumbs, onToggleMobileSidebar, user }: HeaderProps) {
  return (
    <header className="mb-6 flex items-center justify-between rounded-2xl border border-slate-100 bg-white px-6 py-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {/* Breadcrumbs Left */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleMobileSidebar}
          className="mr-2 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav className="flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">
          <Home className="h-4 w-4 text-campaign-blue shrink-0" />
          <ChevronRight className="h-4 w-4 text-slate-300" />
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <ChevronRight className="h-4 w-4 text-slate-300" />}
              {crumb.active ? (
                <span className="font-semibold text-slate-800 dark:text-slate-100">{crumb.label}</span>
              ) : (
                <button
                  onClick={crumb.action}
                  className="hover:text-campaign-blue transition-colors cursor-pointer"
                >
                  {crumb.label}
                </button>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Profile Right */}
      <div className="flex items-center gap-3">
        <div className="hidden sm:block text-right">
          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{user?.name || "Admin User"}</p>
          <p className="text-xs font-semibold text-slate-400">Authorized Admin</p>
        </div>
        <div className="relative">
          <img
            src={user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop&crop=faces"}
            alt={user?.name || "Admin User"}
            className="h-9 w-9 rounded-full object-cover ring-2 ring-slate-100 dark:ring-slate-800"
            referrerPolicy="no-referrer"
          />
          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-green-500 dark:border-slate-900" />
        </div>
      </div>
    </header>
  );
}
