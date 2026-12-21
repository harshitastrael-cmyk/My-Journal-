import {
  LayoutDashboard,
  PenTool,
  Clock,
  BookOpen,
  CalendarDays,
  Smile,
  BarChart3,
  Target,
  Settings,
  UserCheck,
  ChevronRight,
  Sparkles,
  BookMarked
} from 'lucide-react';
import { MyJournalLogo } from '../common/MyJournalLogo';

export type NavTab = 
  | 'dashboard'
  | 'write'
  | 'tasks'
  | 'diary'
  | 'history'
  | 'calendar'
  | 'mood'
  | 'insights'
  | 'goals'
  | 'reviews'
  | 'settings'
  | 'about';

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  isOpen: boolean;
  onClose: () => void;
  entriesCount: number;
  userName: string;
  onOpenAboutCreator: () => void;
  todayTasksCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  isOpen,
  onClose,
  entriesCount,
  userName,
  onOpenAboutCreator,
  todayTasksCount,
}) => {
  const navItems = [
    { id: 'dashboard' as NavTab, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'write' as NavTab, label: 'Write Entry', icon: PenTool },
    { id: 'tasks' as NavTab, label: 'Tasks & Timer', icon: Clock, badge: todayTasksCount },
    { id: 'diary' as NavTab, label: 'Meri Diary Book', icon: BookMarked },
    { id: 'history' as NavTab, label: 'Journal History', icon: BookOpen, badge: entriesCount },
    { id: 'calendar' as NavTab, label: 'Calendar', icon: CalendarDays },
    { id: 'mood' as NavTab, label: 'Mood Tracker', icon: Smile },
    { id: 'insights' as NavTab, label: 'Insights', icon: BarChart3 },
    { id: 'goals' as NavTab, label: 'Goals & Habits', icon: Target },
    { id: 'settings' as NavTab, label: 'Settings', icon: Settings },
    { id: 'about' as NavTab, label: 'About Creator', icon: Sparkles },
  ];

  const handleNavClick = (tab: NavTab) => {

    if (tab === 'about') {
      onOpenAboutCreator();
      onClose();
      return;
    }
    onSelectTab(tab);
    onClose();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:sticky top-0 bottom-0 left-0 z-40 w-64 flex flex-col justify-between bg-[#0c1417] border-r border-[#1f343a] transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } no-print h-screen overflow-y-auto text-stone-200`}
      >
        <div className="flex flex-col p-5 space-y-6">
          {/* Brand Logo & Tagline matching uploaded artwork */}
          <div
            onClick={onOpenAboutCreator}
            className="flex items-center gap-3 pt-1 cursor-pointer group"
            title="About MyJournal & Harshit Tripathi"
          >
            <MyJournalLogo size={38} />
            <div>
              <span className="text-lg font-serif font-bold tracking-tight text-white block leading-tight group-hover:text-emerald-400 transition-colors">
                MyJournal
              </span>
              <span className="text-[10px] text-emerald-400/90 block mt-0.5 font-sans font-medium tracking-wider uppercase">
                Reflect • Grow • Be Better
              </span>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="space-y-1.5 pt-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-[#142226] text-white font-semibold border-l-2 border-emerald-400 shadow-xs'
                      : 'text-stone-400 hover:text-white hover:bg-[#142226]/50'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-400' : 'text-stone-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-[#16262a] text-stone-400 tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Lower Section: Mountain quote & User profile */}
        <div className="p-4 space-y-4">
          {/* Mountain Illustration & Inspiring Quote Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-b from-[#142226] to-[#0f1a1c] border border-[#1f343a] text-[11px] text-stone-400 leading-relaxed relative overflow-hidden">
            <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none">
              <svg width="120" height="70" viewBox="0 0 120 70" fill="none">
                <path d="M10 70L50 20L80 50L100 30L120 70H10Z" fill="white" />
              </svg>
            </div>
            <p className="italic text-stone-300 relative z-10">
              "A journal is not just about what happened, but how you felt, what you learned, and who you are becoming."
            </p>
          </div>

          {/* User Profile Pill */}
          <div
            onClick={onOpenAboutCreator}
            className="flex items-center justify-between p-2.5 rounded-xl bg-[#142226] border border-[#1f343a] hover:border-emerald-500/40 cursor-pointer transition-colors group"
            title="View About Creator"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-emerald-950 border border-emerald-500/40 flex items-center justify-center text-xs font-serif font-bold text-emerald-400 shrink-0">
                HT
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate group-hover:text-emerald-400 transition-colors">
                  {userName || 'Harshit'}
                </p>
                <p className="text-[10px] text-stone-400 truncate">
                  Free Plan · Local
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-stone-500 group-hover:text-emerald-400 transition-colors shrink-0" />
          </div>
        </div>
      </aside>
    </>
  );
};
