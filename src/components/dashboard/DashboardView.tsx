import React, { useState } from 'react';
import {
  PenLine,
  Flame,
  BookOpen,
  FileText,
  Smile,
  MoreHorizontal,
  Calendar as CalendarIcon,
  ChevronRight,
  TrendingUp,
  Sparkles,
  ArrowRight,
  Feather
} from 'lucide-react';
import { JournalEntry, Goal, MOOD_CONFIG, ReflectionPrompt, DayTask } from '../../types/journal';
import { PROMPTS_BANK, getRandomPrompt } from '../../data/prompts';
import { calculateStreaks, getEntriesThisWeek, getEntriesThisMonth, getTagFrequencies } from '../../utils/journalStats';
import { MoodCharts } from './MoodCharts';
import { RightPanel } from './RightPanel';
import { TodayTasksWidget } from './TodayTasksWidget';
import { MyJournalLogo } from '../common/MyJournalLogo';

interface DashboardViewProps {
  entries: JournalEntry[];
  goals: Goal[];
  tasks: DayTask[];
  onSaveTask: (task: DayTask) => Promise<void>;
  userName: string;
  onNewEntry: (prompt?: ReflectionPrompt) => void;
  onSelectEntry: (entry: JournalEntry) => void;
  onToggleGoalToday: (goalId: string) => void;
  onNavigateTab: (tab: any) => void;
  onSelectTag: (tag: string) => void;
  onSelectDate: (dateStr: string) => void;
  activeTimerTaskId: string | null;
  setActiveTimerTaskId: (id: string | null) => void;
  isTimerRunning: boolean;
  setIsTimerRunning: (running: boolean) => void;
  activeTimerSeconds: number;
}

// Fallback nature thumbnails for visual richness matching the user's UI
const DEFAULT_THUMBS = [
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=300&q=80',
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  entries,
  goals,
  tasks,
  onSaveTask,
  userName,
  onNewEntry,
  onSelectEntry,
  onToggleGoalToday,
  onNavigateTab,
  onSelectTag,
  onSelectDate,
  activeTimerTaskId,
  setActiveTimerTaskId,
  isTimerRunning,
  setIsTimerRunning,
  activeTimerSeconds,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  const streaks = calculateStreaks(entries);
  const thisWeekCount = getEntriesThisWeek(entries);
  const totalWords = entries.reduce((acc, e) => acc + (e.wordCount || 0), 0);

  // Today's entry if written
  const todaysEntries = entries.filter(e => e.date === todayStr);
  const hasWrittenToday = todaysEntries.length > 0;
  const todaysMood = todaysEntries[0]?.mood ? MOOD_CONFIG[todaysEntries[0].mood] : null;

  // Active prompt
  const [currentPrompt, setCurrentPrompt] = useState<ReflectionPrompt>(() => getRandomPrompt());

  // Greeting
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const formattedToday = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  // Recent entries (first 3)
  const recentEntries = entries.slice(0, 3);
  const topTags = getTagFrequencies(entries, 5);

  return (
    <div className="flex flex-col lg:flex-row gap-6 max-w-7xl mx-auto pb-16 animate-fade-in">
      {/* Main Content Area (Left 2 Columns) */}
      <div className="flex-1 min-w-0 space-y-6">
        {/* 1. Header Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            {/* MyJournal Emblem */}
            <div className="mt-0.5 shrink-0">
              <MyJournalLogo size={42} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-white">
                {greeting}, {userName && userName !== 'Journaler' ? userName : 'Harshit'}
              </h1>
              <p className="text-xs text-stone-400 mt-0.5">
                Take a moment to reflect. You're doing great.
              </p>
              <div className="inline-flex items-center gap-1.5 text-[11px] text-stone-400 mt-2 bg-[#142226] px-2.5 py-1 rounded-md border border-[#1f343a]">
                <CalendarIcon className="w-3 h-3 text-stone-400" />
                <span>{formattedToday}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <button
              onClick={() => onNewEntry()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-700/80 hover:bg-emerald-600 rounded-xl transition-all shadow-sm active:scale-95 border border-emerald-500/30"
            >
              <PenLine className="w-4 h-4" />
              <span>Write Today's Entry</span>
            </button>
            <button
              onClick={() => onNavigateTab('history')}
              className="p-2 text-stone-400 hover:text-white rounded-xl bg-[#142226] border border-[#1f343a] hover:bg-[#1a2d33] transition-colors"
              title="More options"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2. Four KPI Cards Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Entries */}
          <div className="p-4 rounded-2xl bg-[#142226] border border-[#1f343a] space-y-2 text-stone-200">
            <div className="w-8 h-8 rounded-lg bg-[#0f1a1c] border border-[#1f343a] flex items-center justify-center text-stone-400">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs text-stone-400">Total Entries</span>
              <div className="text-2xl font-bold text-white tabular-nums tracking-tight">
                {entries.length}
              </div>
              <p className="text-[11px] text-emerald-400 font-medium flex items-center gap-1 mt-0.5">
                <span>↑</span>
                <span>{thisWeekCount} this week</span>
              </p>
            </div>
          </div>

          {/* Current Streak */}
          <div className="p-4 rounded-2xl bg-[#142226] border border-[#1f343a] space-y-2 text-stone-200">
            <div className="w-8 h-8 rounded-lg bg-[#0f1a1c] border border-[#1f343a] flex items-center justify-center text-amber-500">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs text-stone-400">Current Streak</span>
              <div className="text-2xl font-bold text-white tabular-nums tracking-tight">
                {streaks.currentStreak} <span className="text-xs font-normal text-stone-400">days</span>
              </div>
              <p className="text-[11px] text-stone-400 mt-0.5">
                Best: {streaks.longestStreak} days
              </p>
            </div>
          </div>

          {/* This Week */}
          <div className="p-4 rounded-2xl bg-[#142226] border border-[#1f343a] space-y-2 text-stone-200">
            <div className="w-8 h-8 rounded-lg bg-[#0f1a1c] border border-[#1f343a] flex items-center justify-center text-stone-400">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs text-stone-400">This Week</span>
              <div className="text-2xl font-bold text-white tabular-nums tracking-tight">
                {thisWeekCount} <span className="text-xs font-normal text-stone-400">entries</span>
              </div>
              <p className="text-[11px] text-emerald-400 font-medium flex items-center gap-1 mt-0.5">
                <span>↑ 67%</span>
                <span className="text-stone-400">from last week</span>
              </p>
            </div>
          </div>

          {/* Today's Mood */}
          <div
            onClick={() => onNavigateTab('mood')}
            className="p-4 rounded-2xl bg-[#142226] border border-[#1f343a] space-y-2 text-stone-200 cursor-pointer hover:border-emerald-500/40 transition-colors group"
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-lg bg-[#0f1a1c] border border-[#1f343a] flex items-center justify-center text-emerald-400">
                <Smile className="w-4 h-4" />
              </div>
              <ChevronRight className="w-4 h-4 text-stone-500 group-hover:text-emerald-400 transition-colors" />
            </div>
            <div>
              <span className="text-xs text-stone-400">Today's Mood</span>
              <div className="text-xl font-bold text-white tracking-tight flex items-center gap-1.5 truncate">
                {todaysMood ? (
                  <>
                    <span>{todaysMood.emoji}</span>
                    <span className="truncate">{todaysMood.label.split(' ')[0]}</span>
                  </>
                ) : (
                  <span>Good</span>
                )}
              </div>
              <p className="text-[11px] text-emerald-400 font-medium mt-0.5">
                {todaysMood ? 'Recorded today' : 'Feeling positive'}
              </p>
            </div>
          </div>
        </div>

        {/* 3. Today's Tasks & Timer Tracker Card */}
        <TodayTasksWidget
          todayTasks={tasks.filter(t => t.date === todayStr)}
          onSaveTask={onSaveTask}
          onNavigateToTasksTab={() => onNavigateTab('tasks')}
          activeTimerTaskId={activeTimerTaskId}
          setActiveTimerTaskId={setActiveTimerTaskId}
          isTimerRunning={isTimerRunning}
          setIsTimerRunning={setIsTimerRunning}
          activeTimerSeconds={activeTimerSeconds}
        />

        {/* 4. Split Grid: Recent Entries (Left) & Mood Overview/Distribution Charts (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

          {/* Recent Entries */}
          <div className="p-6 rounded-2xl bg-[#142226] border border-[#1f343a] space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Recent Entries</h2>
              <button
                onClick={() => onNavigateTab('history')}
                className="text-xs text-stone-400 hover:text-emerald-400 transition-colors"
              >
                View all →
              </button>
            </div>

            {recentEntries.length === 0 ? (
              <div className="py-12 text-center text-xs text-stone-400 space-y-2">
                <p>No journal entries logged yet.</p>
                <button
                  onClick={() => onNewEntry()}
                  className="px-3 py-1.5 text-xs bg-emerald-600 text-white rounded-lg"
                >
                  Write First Entry
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {recentEntries.map((entry, index) => {
                  const moodMeta = entry.mood ? MOOD_CONFIG[entry.mood] : MOOD_CONFIG['positive'];
                  const snippet = entry.content.replace(/<[^>]+>/g, ' ').slice(0, 110);
                  const thumb = entry.attachments?.[0]?.dataUrl || DEFAULT_THUMBS[index % DEFAULT_THUMBS.length];

                  return (
                    <div
                      key={entry.id}
                      onClick={() => onSelectEntry(entry)}
                      className="p-3.5 rounded-xl bg-[#0f1a1c]/80 hover:bg-[#16262a] border border-[#1f343a] transition-all cursor-pointer flex items-center gap-3.5 group"
                    >
                      {/* Mood Indicator Badge */}
                      <span className="text-xl shrink-0" title={moodMeta.label}>
                        {moodMeta.emoji}
                      </span>

                      {/* Nature Image Thumbnail */}
                      <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-[#1f343a]">
                        <img
                          src={thumb}
                          alt={entry.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>

                      {/* Content Info */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs sm:text-sm font-semibold text-white group-hover:text-emerald-400 transition-colors truncate">
                            {entry.title || 'Untitled reflection'}
                          </h4>
                          <ChevronRight className="w-4 h-4 text-stone-500 group-hover:text-emerald-400 shrink-0 ml-1" />
                        </div>

                        <div className="flex items-center gap-2 text-[10px] text-stone-400">
                          <span>{entry.date}</span>
                          <span>•</span>
                          <span>{entry.time || '8:00 PM'}</span>
                          {/* Tags Pills */}
                          <div className="hidden sm:flex items-center gap-1 ml-auto">
                            <span className="px-1.5 py-0.5 rounded bg-[#16262a] text-stone-300 border border-[#1f343a]">
                              {entry.category || 'Personal'}
                            </span>
                          </div>
                        </div>

                        <p className="text-[11px] text-stone-400 line-clamp-1">
                          {snippet || 'No body content'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Mood Charts Component (Line Chart + Donut Distribution + Top Tags) */}
          <MoodCharts
            entries={entries}
            topTags={topTags}
            onSelectTag={onSelectTag}
            onViewAllTags={() => onNavigateTab('insights')}
          />
        </div>

        {/* 4. Bottom Banner: Small Steps, Big Changes Strip */}
        <div className="p-6 rounded-2xl bg-[#142226] border border-[#1f343a] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-950/60 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2C6.5 2 2 6.5 2 12c0 4.5 3 8 7 9 0-3 1-6 3-8 2-2 5-3 8-3 0-5.5-4.5-10-10-10z" />
                <path d="M12 12c2 2 4 4 7 4" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Small Steps, Big Changes</h3>
              <p className="text-xs text-stone-400">
                Consistency turns your thoughts into progress.
              </p>
            </div>
          </div>

          {/* 4 Quick Action Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 flex-1 max-w-2xl">
            <button
              onClick={() => onNewEntry()}
              className="p-3 rounded-xl bg-[#0f1a1c] hover:bg-[#16262a] border border-[#1f343a] text-left transition-colors group"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white group-hover:text-emerald-400">
                <PenLine className="w-3.5 h-3.5 text-emerald-400" />
                <span>Write More</span>
              </div>
              <p className="text-[10px] text-stone-400 mt-1 truncate">Keep your mind clear.</p>
            </button>

            <button
              onClick={() => onNavigateTab('mood')}
              className="p-3 rounded-xl bg-[#0f1a1c] hover:bg-[#16262a] border border-[#1f343a] text-left transition-colors group"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white group-hover:text-emerald-400">
                <Smile className="w-3.5 h-3.5 text-emerald-400" />
                <span>Track Mood</span>
              </div>
              <p className="text-[10px] text-stone-400 mt-1 truncate">Understand patterns.</p>
            </button>

            <button
              onClick={() => onNavigateTab('goals')}
              className="p-3 rounded-xl bg-[#0f1a1c] hover:bg-[#16262a] border border-[#1f343a] text-left transition-colors group"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white group-hover:text-emerald-400">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>Set Goals</span>
              </div>
              <p className="text-[10px] text-stone-400 mt-1 truncate">Build the life you want.</p>
            </button>

            <button
              onClick={() => onNavigateTab('reviews')}
              className="p-3 rounded-xl bg-[#0f1a1c] hover:bg-[#16262a] border border-[#1f343a] text-left transition-colors group"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white group-hover:text-emerald-400">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                <span>Review & Grow</span>
              </div>
              <p className="text-[10px] text-stone-400 mt-1 truncate">See your progress.</p>
            </button>
          </div>
        </div>
      </div>

      {/* Right Side Column (Prompt + Goals + Mini Calendar) */}
      <RightPanel
        currentPrompt={currentPrompt}
        onAnswerPrompt={(p) => onNewEntry(p)}
        goals={goals}
        onToggleGoalToday={onToggleGoalToday}
        onNavigateTab={onNavigateTab}
        entries={entries}
        onSelectDate={onSelectDate}
      />
    </div>
  );
};
