import React from 'react';
import { Megaphone, LogOut, Sun, Moon, Sparkles, PanelLeftClose, PanelLeft, Sunset, Waves, Camera } from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  themeMode: 'light' | 'dark' | 'sunset' | 'ocean';
  onSelectTheme: (theme: 'light' | 'dark' | 'sunset' | 'ocean') => void;
  isOpen: boolean;
  onToggleSidebar: () => void;
  user: { name: string; email: string; avatar: string } | null;
  onLogout: () => void;
  onUpdateAvatar?: () => void;
}

export default function Sidebar({
  currentView,
  onNavigate,
  themeMode,
  onSelectTheme,
  isOpen,
  onToggleSidebar,
  user,
  onLogout,
  onUpdateAvatar
}: SidebarProps) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex flex-col justify-between border-r bg-white p-4 transition-all duration-300 dark:border-slate-800 dark:bg-slate-900 ${
        isOpen ? 'w-64' : 'w-0 -translate-x-full md:w-20 md:translate-x-0'
      }`}
    >
      {/* Top Part */}
      <div className="flex flex-col gap-8">
        {/* Brand Header */}
        <div className="flex items-center justify-between">
          <div className={`flex items-center gap-3 overflow-hidden ${!isOpen && 'md:justify-center md:w-full'}`}>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-campaign-blue text-white shadow-md shadow-brand-200 dark:shadow-none">
              <Sparkles className="h-5 w-5 animate-pulse" />
            </div>
            <span
              className={`font-sans text-lg font-bold tracking-tight text-slate-800 dark:text-slate-100 transition-opacity duration-200 ${
                isOpen ? 'opacity-100' : 'md:hidden opacity-0'
              }`}
            >
              Frontend Task
            </span>
          </div>

          <button
            onClick={onToggleSidebar}
            className="hidden md:flex rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
            title="Collapse Sidebar"
          >
            {isOpen ? <PanelLeftClose className="h-5 w-5" /> : <PanelLeft className="h-5 w-5" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex flex-col gap-2">
          <button
            onClick={() => onNavigate('campaigns')}
            className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
              currentView === 'campaigns' || currentView === 'stats' || currentView === 'create'
                ? 'bg-campaign-blue text-white shadow-lg shadow-brand-100 dark:shadow-none'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Megaphone className={`h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110`} />
            <span className={`transition-opacity duration-200 ${isOpen ? 'opacity-100' : 'md:hidden opacity-0'}`}>
              Campaign
            </span>
          </button>
        </nav>
      </div>

      {/* Bottom Part */}
      <div className="flex flex-col gap-4 border-t pt-4 dark:border-slate-800">
        {/* User Card */}
        <div
          className={`flex flex-col gap-3 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/50 ${
            !isOpen && 'md:p-2 md:items-center'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-3 overflow-hidden">
              <div 
                className="relative shrink-0 cursor-pointer group"
                onClick={onUpdateAvatar}
                title="Change Profile Picture"
              >
                <img
                  src={user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop&crop=faces"}
                  alt={user?.name || "Admin User"}
                  className="h-10 w-10 rounded-full object-cover ring-2 ring-white dark:ring-slate-800 group-hover:brightness-75 transition-all"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <Camera className="h-4 w-4 text-white" />
                </div>
                <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500 dark:border-slate-900" />
              </div>
              <div className={`overflow-hidden transition-opacity duration-200 ${isOpen ? 'opacity-100' : 'md:hidden'}`}>
                <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">{user?.name || "Admin"}</p>
                <p className="truncate text-xs text-slate-400">Authorized Admin</p>
              </div>
            </div>

            <button
              onClick={onLogout}
              className={`rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/50 hover:text-red-500 dark:hover:bg-slate-700 transition-colors ${
                isOpen ? 'block' : 'md:hidden'
              }`}
              title="Sign Out"
            >
              <LogOut className="h-4.5 w-4.5" />
            </button>
          </div>

          <div className={`overflow-hidden text-xs text-slate-400 transition-opacity duration-200 ${isOpen ? 'opacity-100' : 'md:hidden'}`}>
            <p className="text-slate-400">Email</p>
            <p className="truncate font-semibold text-slate-700 dark:text-slate-300">{user?.email || "johndoe@gmail.com"}</p>
          </div>
        </div>

        {/* Theme Switcher */}
        <div className="rounded-xl bg-slate-100 p-1.5 dark:bg-slate-800">
          {isOpen && (
            <p className="mb-1 px-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Theme Mode
            </p>
          )}
          <div className={`grid ${isOpen ? 'grid-cols-2' : 'grid-cols-1'} gap-1 text-[11px] font-bold`}>
            {/* Light Button */}
            <button
              onClick={() => onSelectTheme('light')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 transition-all ${
                themeMode === 'light'
                  ? 'bg-white text-slate-800 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
              title="Light Theme"
            >
              <Sun className="h-3.5 w-3.5 shrink-0 text-amber-500" />
              {isOpen && <span>Light</span>}
            </button>

            {/* Dark Button */}
            <button
              onClick={() => onSelectTheme('dark')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 transition-all ${
                themeMode === 'dark'
                  ? 'bg-white text-slate-800 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
              title="Dark Theme"
            >
              <Moon className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
              {isOpen && <span>Dark</span>}
            </button>

            {/* Sunset Button */}
            <button
              onClick={() => onSelectTheme('sunset')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 transition-all ${
                themeMode === 'sunset'
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
              title="Sunset Theme"
            >
              <Sunset className="h-3.5 w-3.5 shrink-0 text-orange-400 group-hover:text-white" />
              {isOpen && <span>Sunset</span>}
            </button>

            {/* Ocean Button */}
            <button
              onClick={() => onSelectTheme('ocean')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 transition-all ${
                themeMode === 'ocean'
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
              title="Ocean Theme"
            >
              <Waves className="h-3.5 w-3.5 shrink-0 text-sky-400 group-hover:text-white" />
              {isOpen && <span>Ocean</span>}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
