import React from 'react';
import { PenLine, Search, Bell, Sun, Moon, Menu, X, User } from 'lucide-react';
import { PWAInstallButton } from '../common/PWAInstallButton';
import { MyJournalLogo } from '../common/MyJournalLogo';
import { UserSettings } from '../../types/journal';

interface NavbarProps {
  onNewEntry: () => void;
  onOpenSearch: () => void;
  onOpenAboutCreator: () => void;
  settings: UserSettings;
  onToggleTheme: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onNewEntry,
  onOpenSearch,
  onOpenAboutCreator,
  settings,
  onToggleTheme,
  mobileMenuOpen,
  onToggleMobileMenu,
}) => {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 px-4 sm:px-8 py-3 bg-[#0c1417]/95 dark:bg-[#0c1417]/95 backdrop-blur-md border-b border-[#1f343a] no-print text-stone-200">
      {/* Zone 1: Mobile Hamburger & Brand for mobile */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 text-stone-400 hover:text-white hover:bg-[#16262a] rounded-lg transition-colors"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Mobile Brand with Logo */}
        <div
          onClick={onOpenAboutCreator}
          className="lg:hidden flex items-center gap-2 cursor-pointer"
        >
          <MyJournalLogo size={26} />
          <span className="text-base font-serif font-bold tracking-tight text-white">
            MyJournal
          </span>
        </div>
      </div>

      {/* Zone 2: Wide Search Bar matching the screenshot */}
      <div className="flex-1 max-w-xl mx-2 sm:mx-6">
        <button
          onClick={onOpenSearch}
          className="w-full flex items-center gap-3 px-4 py-2 rounded-xl bg-[#142226] border border-[#1f343a] hover:border-emerald-500/40 text-stone-400 text-xs transition-colors group text-left"
        >
          <Search className="w-4 h-4 text-stone-400 group-hover:text-emerald-400 transition-colors shrink-0" />
          <span className="truncate">Search your journal... (title, content, tags)</span>
          <kbd className="hidden sm:inline ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#0f1a1c] border border-[#1f343a] text-stone-400">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Zone 3: Utilities & User Profile */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <PWAInstallButton />

        {/* Theme Toggle */}
        <button
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          className="p-2 text-stone-400 hover:text-white rounded-lg hover:bg-[#16262a] transition-colors"
          title="Toggle theme"
        >
          {settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications / Reminder alert */}
        <button
          onClick={() => alert('Daily reminders active. Take time each evening to reflect.')}
          aria-label="Notifications"
          className="p-2 text-stone-400 hover:text-white rounded-lg hover:bg-[#16262a] transition-colors relative"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 absolute top-2 right-2" />
        </button>

        {/* User Avatar linking directly to About Creator (Harshit Tripathi) */}
        <button
          onClick={onOpenAboutCreator}
          className="flex items-center gap-2 p-1 pl-1.5 rounded-xl hover:bg-[#16262a] transition-all border border-[#1f343a] hover:border-emerald-500/60 ring-2 ring-emerald-500/20 group"
          title="About Creator (Harshit Tripathi)"
        >
          <div className="w-8 h-8 rounded-full bg-emerald-950 border border-emerald-500/60 flex items-center justify-center text-xs font-serif font-bold text-emerald-400 group-hover:scale-105 transition-transform">
            HT
          </div>
          <span className="hidden md:inline text-xs font-medium text-stone-300 group-hover:text-emerald-400 transition-colors pr-1">
            About Creator
          </span>
        </button>
      </div>
    </header>
  );
};
