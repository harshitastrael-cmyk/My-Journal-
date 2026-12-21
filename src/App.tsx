import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Sidebar, NavTab } from './components/layout/Sidebar';
import { DashboardView } from './components/dashboard/DashboardView';
import { JournalEditor } from './components/editor/JournalEditor';
import { HistoryView } from './components/history/HistoryView';
import { CalendarView } from './components/calendar/CalendarView';
import { MoodTrackerView } from './components/mood/MoodTrackerView';
import { StatsView } from './components/stats/StatsView';
import { GoalsView } from './components/goals/GoalsView';
import { ReviewsView } from './components/reviews/ReviewsView';
import { SettingsView } from './components/settings/SettingsView';
import { TasksTimerView } from './components/tasks/TasksTimerView';
import { PasscodeLock } from './components/auth/PasscodeLock';
import { SearchModal } from './components/common/SearchModal';
import { AboutCreatorModal } from './components/about/AboutCreatorModal';
import { storage, DEFAULT_SETTINGS } from './services/storage';
import { JournalEntry, Goal, PeriodicReview, UserSettings, ReflectionPrompt, DayTask } from './types/journal';
import { calculateStreaks } from './utils/journalStats';

export default function App() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [reviews, setReviews] = useState<PeriodicReview[]>([]);
  const [tasks, setTasks] = useState<DayTask[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  // Active timer state
  const [activeTimerTaskId, setActiveTimerTaskId] = useState<string | null>(null);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [activeTimerSeconds, setActiveTimerSeconds] = useState<number>(0);

  // Active navigation tab
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);

  // Lock status
  const [isLocked, setIsLocked] = useState(false);

  // Modals & Menu
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [storageUsageStr, setStorageUsageStr] = useState<string>('0 KB');

  // Load initial data from local disk IndexedDB
  const refreshAllData = useCallback(async () => {
    try {
      const [allEntries, allGoals, allReviews, allTasks, userSettings, stats] = await Promise.all([
        storage.getEntries(),
        storage.getGoals(),
        storage.getReviews(),
        storage.getTasks(),
        storage.getSettings(),
        storage.getStorageStats(),
      ]);

      // Default name to Harshit if it was placeholder Journaler
      if (!userSettings.userName || userSettings.userName === 'Journaler') {
        userSettings.userName = 'Harshit';
        storage.saveSettings(userSettings);
      }

      setEntries(allEntries);
      setGoals(allGoals);
      setReviews(allReviews);
      setTasks(allTasks);
      setSettings(userSettings);


      // Lock on initial load if user enabled passcode
      if (userSettings.hasPasscode && userSettings.passcodeHash) {
        setIsLocked(true);
      }

      // Storage estimate string
      const bytes = stats.estimatedBytes || 0;
      if (bytes > 1024 * 1024) {
        setStorageUsageStr(`${(bytes / (1024 * 1024)).toFixed(1)} MB`);
      } else {
        setStorageUsageStr(`${Math.max(1, Math.round(bytes / 1024))} KB`);
      }
    } catch (err) {
      console.error('Failed to load local journal data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  // Apply Theme effect
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else if (settings.theme === 'light') {
      root.classList.remove('dark');
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [settings.theme]);

  // Global Keyboard Shortcuts (Cmd+K / Ctrl+K for search)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Streak calculation
  const streaks = useMemo(() => calculateStreaks(entries), [entries]);

  // Create new entry
  const handleNewEntry = (prompt?: ReflectionPrompt, specificDate?: string) => {
    const now = new Date();
    const newEntry: JournalEntry = {
      id: 'entry-' + Date.now(),
      title: '',
      content: '',
      date: specificDate || now.toISOString().split('T')[0],
      time: now.toTimeString().slice(0, 5),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      mood: null,
      emotions: [],
      tags: [],
      category: 'Daily Reflection',
      gratitudeNotes: ['', '', ''],
      promptQuestion: prompt?.question || '',
      promptAnswer: '',
      isFavorite: false,
      wordCount: 0,
      characterCount: 0,
    };

    setEditingEntry(newEntry);
    setCurrentTab('write');
  };

  // Select existing entry
  const handleSelectEntry = (entry: JournalEntry) => {
    setEditingEntry(entry);
    setCurrentTab('write');
  };

  // Save entry
  const handleSaveEntry = async (entry: JournalEntry) => {
    await storage.saveEntry(entry);
    setEntries(prev => {
      const idx = prev.findIndex(e => e.id === entry.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = entry;
        return next;
      }
      return [entry, ...prev];
    });
    setEditingEntry(entry);

    // Refresh quota estimate quietly
    storage.getStorageStats().then(stats => {
      const bytes = stats.estimatedBytes || 0;
      setStorageUsageStr(bytes > 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`);
    });
  };

  // Delete entry
  const handleDeleteEntry = async (id: string) => {
    await storage.deleteEntry(id);
    setEntries(prev => prev.filter(e => e.id !== id));
    if (editingEntry?.id === id) {
      setEditingEntry(null);
      setCurrentTab('history');
    }
  };

  // Duplicate entry
  const handleDuplicateEntry = (entry: JournalEntry) => {
    const dup: JournalEntry = {
      ...entry,
      id: 'entry-' + Date.now(),
      title: `${entry.title || 'Reflection'} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    handleSaveEntry(dup);
  };

  // Toggle favorite on entry
  const handleToggleFavorite = async (id: string) => {
    const entry = entries.find(e => e.id === id);
    if (!entry) return;
    const updated = { ...entry, isFavorite: !entry.isFavorite, updatedAt: new Date().toISOString() };
    await handleSaveEntry(updated);
  };

  // Toggle goal for a date
  const handleToggleGoalDate = async (goalId: string, dateStr: string) => {
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;

    let updatedDates = [...goal.completedDates];
    if (updatedDates.includes(dateStr)) {
      updatedDates = updatedDates.filter(d => d !== dateStr);
    } else {
      updatedDates.push(dateStr);
    }

    const updatedGoal = { ...goal, completedDates: updatedDates };
    await storage.saveGoal(updatedGoal);
    setGoals(prev => prev.map(g => g.id === goalId ? updatedGoal : g));
  };

  // Save goal
  const handleSaveGoal = async (goal: Goal) => {
    await storage.saveGoal(goal);
    setGoals(prev => {
      const idx = prev.findIndex(g => g.id === goal.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = goal;
        return next;
      }
      return [...prev, goal];
    });
  };

  // Delete goal
  const handleDeleteGoal = async (id: string) => {
    await storage.deleteGoal(id);
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  // Save periodic review
  const handleSaveReview = async (review: PeriodicReview) => {
    await storage.saveReview(review);
    setReviews(prev => [review, ...prev.filter(r => r.id !== review.id)]);
  };

  // Live Timer Ticker effect
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && activeTimerTaskId) {
      interval = setInterval(() => {
        setActiveTimerSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, activeTimerTaskId]);

  // Save day task and sync with dictionary
  const handleSaveTask = async (task: DayTask) => {
    await storage.saveTask(task);
    setTasks(prev => {
      const idx = prev.findIndex(t => t.id === task.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = task;
        return next;
      }
      return [task, ...prev];
    });

    // If an entry exists for this date, keep entries state updated too
    setEntries(prev => {
      const entryIdx = prev.findIndex(e => e.date === task.date);
      if (entryIdx >= 0) {
        const updatedEntry = { ...prev[entryIdx] };
        const entryTasks = (updatedEntry.tasks || []).filter(t => t.id !== task.id);
        entryTasks.push(task);
        updatedEntry.tasks = entryTasks;
        updatedEntry.totalTimeSpentSeconds = entryTasks.reduce((sum, t) => sum + (t.durationSeconds || 0), 0);
        const next = [...prev];
        next[entryIdx] = updatedEntry;
        return next;
      }
      return prev;
    });
  };

  // Delete day task
  const handleDeleteTask = async (id: string, date: string) => {
    await storage.deleteTask(id, date);
    setTasks(prev => prev.filter(t => t.id !== id));
    if (activeTimerTaskId === id) {
      setActiveTimerTaskId(null);
      setIsTimerRunning(false);
      setActiveTimerSeconds(0);
    }
  };


  // Update user settings
  const handleUpdateSettings = async (newSettings: UserSettings) => {
    await storage.saveSettings(newSettings);
    setSettings(newSettings);
  };

  // Toggle theme quick action
  const handleToggleTheme = () => {
    const nextTheme = settings.theme === 'dark' ? 'light' : 'dark';
    handleUpdateSettings({ ...settings, theme: nextTheme });
  };

  // Editor Prev/Next Entry helpers
  const currentEntryIndex = editingEntry ? entries.findIndex(e => e.id === editingEntry.id) : -1;
  const hasPrev = currentEntryIndex > 0;
  const hasNext = currentEntryIndex >= 0 && currentEntryIndex < entries.length - 1;

  const handleNavigatePrev = () => {
    if (hasPrev) {
      setEditingEntry(entries[currentEntryIndex - 1]);
    }
  };

  const handleNavigateNext = () => {
    if (hasNext) {
      setEditingEntry(entries[currentEntryIndex + 1]);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 dark:bg-stone-950 text-stone-600 dark:text-stone-300 text-xs">
        <div className="space-y-2 text-center">
          <div className="w-6 h-6 border-2 border-stone-400 border-t-stone-900 dark:border-t-stone-100 rounded-full animate-spin mx-auto" />
          <p>Accessing local disk journal...</p>
        </div>
      </div>
    );
  }

  // Passcode lock screen if active
  if (isLocked && settings.passcodeHash) {
    return (
      <PasscodeLock
        passcodeHash={settings.passcodeHash}
        onUnlock={() => setIsLocked(false)}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0c1417] text-stone-100 antialiased">
      {/* Top Navbar Contract */}
      <Navbar
        onNewEntry={() => handleNewEntry()}
        onOpenSearch={() => setSearchModalOpen(true)}
        onOpenAboutCreator={() => setIsAboutModalOpen(true)}
        settings={settings}
        onToggleTheme={handleToggleTheme}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
      />

      {/* Main Layout: Sidebar + View Container */}
      <div className="flex-1 flex w-full">
        <Sidebar
          currentTab={currentTab}
          onSelectTab={(tab) => {
            if (tab === 'write' && !editingEntry) {
              handleNewEntry();
            } else {
              setCurrentTab(tab);
            }
          }}
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          entriesCount={entries.length}
          todayTasksCount={tasks.filter(t => t.date === new Date().toISOString().split('T')[0] && !t.isCompleted).length}
          userName={settings.userName}
          onOpenAboutCreator={() => setIsAboutModalOpen(true)}
        />

        {/* Content View Area */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 overflow-y-auto">
          {currentTab === 'dashboard' && (
            <DashboardView
              entries={entries}
              goals={goals}
              tasks={tasks}
              onSaveTask={handleSaveTask}
              userName={settings.userName}
              onNewEntry={handleNewEntry}
              onSelectEntry={handleSelectEntry}
              onToggleGoalToday={(gId) => handleToggleGoalDate(gId, new Date().toISOString().split('T')[0])}
              onNavigateTab={setCurrentTab}
              onSelectTag={() => setCurrentTab('history')}
              onSelectDate={() => setCurrentTab('calendar')}
              activeTimerTaskId={activeTimerTaskId}
              setActiveTimerTaskId={setActiveTimerTaskId}
              isTimerRunning={isTimerRunning}
              setIsTimerRunning={setIsTimerRunning}
              activeTimerSeconds={activeTimerSeconds}
            />
          )}

          {currentTab === 'tasks' && (
            <TasksTimerView
              tasks={tasks}
              onSaveTask={handleSaveTask}
              onDeleteTask={handleDeleteTask}
              entries={entries}
              onNavigateToWriteForDate={(dateStr) => handleNewEntry(undefined, dateStr)}
              activeTimerTaskId={activeTimerTaskId}
              setActiveTimerTaskId={setActiveTimerTaskId}
              isTimerRunning={isTimerRunning}
              setIsTimerRunning={setIsTimerRunning}
              activeTimerSeconds={activeTimerSeconds}
              setActiveTimerSeconds={setActiveTimerSeconds}
            />
          )}

          {currentTab === 'write' && editingEntry && (
            <JournalEditor
              entry={editingEntry}
              onSave={handleSaveEntry}
              onDelete={handleDeleteEntry}
              onDuplicate={handleDuplicateEntry}
              onBack={() => setCurrentTab('history')}
              onNavigatePrev={handleNavigatePrev}
              onNavigateNext={handleNavigateNext}
              hasPrev={hasPrev}
              hasNext={hasNext}
              editorFont={settings.editorFont}
              tasks={tasks}
              onSaveTask={handleSaveTask}
              activeTimerTaskId={activeTimerTaskId}
              setActiveTimerTaskId={setActiveTimerTaskId}
              isTimerRunning={isTimerRunning}
              setIsTimerRunning={setIsTimerRunning}
              activeTimerSeconds={activeTimerSeconds}
            />
          )}


          {currentTab === 'history' && (
            <HistoryView
              entries={entries}
              onSelectEntry={handleSelectEntry}
              onDeleteEntry={handleDeleteEntry}
              onToggleFavorite={handleToggleFavorite}
              onNewEntry={() => handleNewEntry()}
            />
          )}

          {currentTab === 'calendar' && (
            <CalendarView
              entries={entries}
              onSelectEntry={handleSelectEntry}
              onNewEntryForDate={(dateStr) => handleNewEntry(undefined, dateStr)}
            />
          )}

          {currentTab === 'mood' && (
            <MoodTrackerView
              entries={entries}
              onSelectEntry={handleSelectEntry}
              onNewEntry={() => handleNewEntry()}
            />
          )}

          {currentTab === 'insights' && (
            <StatsView
              entries={entries}
              onSelectEntry={handleSelectEntry}
            />
          )}

          {currentTab === 'goals' && (
            <GoalsView
              goals={goals}
              onSaveGoal={handleSaveGoal}
              onDeleteGoal={handleDeleteGoal}
              onToggleGoalDate={handleToggleGoalDate}
            />
          )}

          {currentTab === 'reviews' && (
            <ReviewsView
              entries={entries}
              reviews={reviews}
              onSaveReview={handleSaveReview}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
            />
          )}

          {currentTab === 'settings' && (
            <SettingsView
              settings={settings}
              entries={entries}
              onUpdateSettings={handleUpdateSettings}
              onRefreshData={refreshAllData}
              storageUsageStr={storageUsageStr}
            />
          )}
        </main>
      </div>

      {/* Global Quick Search Modal */}
      <SearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        entries={entries}
        onSelectEntry={handleSelectEntry}
      />

      {/* About the Creator Modal (Harshit Tripathi) */}
      <AboutCreatorModal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
      />
    </div>
  );
}
