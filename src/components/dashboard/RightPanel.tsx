import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle2, Circle, ArrowRight } from 'lucide-react';
import { Goal, JournalEntry, ReflectionPrompt, MOOD_CONFIG } from '../../types/journal';

interface RightPanelProps {
  currentPrompt: ReflectionPrompt;
  onAnswerPrompt: (prompt: ReflectionPrompt) => void;
  goals: Goal[];
  onToggleGoalToday: (goalId: string) => void;
  onNavigateTab: (tab: any) => void;
  entries: JournalEntry[];
  onSelectDate: (dateStr: string) => void;
}

export const RightPanel: React.FC<RightPanelProps> = ({
  currentPrompt,
  onAnswerPrompt,
  goals,
  onToggleGoalToday,
  onNavigateTab,
  entries,
  onSelectDate,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const [calendarDate, setCalendarDate] = useState(() => new Date());

  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const monthName = calendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // First day of month (Monday = 0)
  const firstDay = new Date(year, month, 1).getDay();
  const firstDayMonday = (firstDay + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Active daily goals
  const activeGoals = goals.filter(g => !g.isArchived && g.frequency === 'daily').slice(0, 4);
  const completedGoalsCount = activeGoals.filter(g => g.completedDates.includes(todayStr)).length;

  // Entries map by date for dots
  const entryMoodByDate: Record<string, string> = {};
  entries.forEach(e => {
    if (e.date && e.mood) {
      entryMoodByDate[e.date] = e.mood;
    }
  });

  return (
    <aside className="space-y-6 w-full lg:w-80 shrink-0">
      {/* 1. Today's Reflection Prompt Card */}
      <div className="p-6 rounded-2xl bg-[#142226] border border-[#1f343a] text-stone-200 shadow-sm space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-950/80 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-serif font-bold text-sm">
            “
          </div>
          <span className="text-xs font-semibold text-stone-300">
            Today's Reflection Prompt
          </span>
        </div>

        <p className="text-sm font-medium text-white leading-relaxed pt-1">
          {currentPrompt.question}
        </p>

        <button
          onClick={() => onAnswerPrompt(currentPrompt)}
          className="inline-flex items-center gap-2 pt-2 text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors group"
        >
          <span>Write about it</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* 2. Today's Goals Card */}
      <div className="p-6 rounded-2xl bg-[#142226] border border-[#1f343a] text-stone-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Today's Goals</h3>
          <span className="text-xs font-mono text-stone-400 tabular-nums">
            {completedGoalsCount}/{activeGoals.length} completed
          </span>
        </div>

        <div className="space-y-2.5">
          {activeGoals.map((goal) => {
            const isDone = goal.completedDates.includes(todayStr);
            return (
              <button
                key={goal.id}
                onClick={() => onToggleGoalToday(goal.id)}
                className="w-full flex items-center gap-3 text-left py-1 text-xs group"
              >
                {isDone ? (
                  <div className="w-4 h-4 rounded bg-emerald-500 text-[#0c1417] flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold">✓</span>
                  </div>
                ) : (
                  <div className="w-4 h-4 rounded border border-stone-500 group-hover:border-emerald-400 shrink-0" />
                )}
                <span className={`truncate ${isDone ? 'line-through text-stone-500' : 'text-stone-300 group-hover:text-white'}`}>
                  {goal.title}
                </span>
              </button>
            );
          })}
        </div>

        <div className="pt-2 border-t border-[#1f343a] flex justify-end">
          <button
            onClick={() => onNavigateTab('goals')}
            className="text-xs text-stone-400 hover:text-emerald-400 transition-colors"
          >
            View all →
          </button>
        </div>
      </div>

      {/* 3. Mini Interactive Calendar Card */}
      <div className="p-6 rounded-2xl bg-[#142226] border border-[#1f343a] text-stone-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">{monthName}</h3>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCalendarDate(new Date(year, month - 1, 1))}
              className="p-1 text-stone-400 hover:text-white rounded"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCalendarDate(new Date(year, month + 1, 1))}
              className="p-1 text-stone-400 hover:text-white rounded"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days of week header */}
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium text-stone-500 pb-1">
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
          <span>Sun</span>
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-1 text-center text-xs">
          {Array.from({ length: firstDayMonday }).map((_, i) => (
            <div key={`empty-${i}`} className="h-8" />
          ))}

          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const dayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const isToday = dayStr === todayStr;
            const mood = entryMoodByDate[dayStr];

            // Mood dot color
            const dotColor = mood === 'very-positive' ? '#10b981' :
              mood === 'positive' ? '#34d399' :
              mood === 'neutral' ? '#f59e0b' :
              mood === 'low' ? '#f97316' : '#ef4444';

            return (
              <button
                key={dayStr}
                onClick={() => {
                  onSelectDate(dayStr);
                  onNavigateTab('calendar');
                }}
                className={`h-8 rounded-lg flex flex-col items-center justify-center transition-colors relative ${
                  isToday
                    ? 'bg-emerald-500 text-stone-950 font-bold'
                    : 'text-stone-300 hover:bg-[#1a2d33]'
                }`}
              >
                <span>{dayNum}</span>
                {mood && !isToday && (
                  <span
                    className="w-1.5 h-1.5 rounded-full absolute bottom-1"
                    style={{ backgroundColor: dotColor }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="pt-3 border-t border-[#1f343a] flex items-center justify-between text-[10px] text-stone-400">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Happy</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-300" /> Good</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> Neutral</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500" /> Low</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> Very low</span>
        </div>
      </div>
    </aside>
  );
};
