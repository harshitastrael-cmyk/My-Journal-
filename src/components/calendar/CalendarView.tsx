import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  BookOpen,
  Calendar as CalendarIcon,
  Heart
} from 'lucide-react';
import { JournalEntry, MOOD_CONFIG } from '../../types/journal';

interface CalendarViewProps {
  entries: JournalEntry[];
  onSelectEntry: (entry: JournalEntry) => void;
  onNewEntryForDate: (dateStr: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  entries,
  onSelectEntry,
  onNewEntryForDate,
}) => {
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => new Date().toISOString().split('T')[0]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed

  // First day of month & total days in month
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 is Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Navigation
  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDateStr(today.toISOString().split('T')[0]);
  };

  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const todayStr = new Date().toISOString().split('T')[0];

  // Map entries by date YYYY-MM-DD
  const entriesByDate: Record<string, JournalEntry[]> = {};
  entries.forEach((e) => {
    if (!entriesByDate[e.date]) {
      entriesByDate[e.date] = [];
    }
    entriesByDate[e.date].push(e);
  });

  // Selected date entries
  const selectedEntries = entriesByDate[selectedDateStr] || [];

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20 animate-fade-in">
      {/* Calendar Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-stone-900 dark:text-stone-100">
            Calendar Journal
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Browse through time and see the emotional rhythm of your days
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={goToToday}
            className="px-3 py-1.5 text-xs font-medium bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 rounded-lg transition-colors"
          >
            Today
          </button>
          <div className="flex items-center gap-1 border border-stone-200 dark:border-stone-800 rounded-lg p-0.5">
            <button
              onClick={prevMonth}
              className="p-1.5 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 rounded-md hover:bg-stone-100 dark:hover:bg-stone-800"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-medium px-2 min-w-32 text-center text-stone-800 dark:text-stone-200">
              {monthName}
            </span>
            <button
              onClick={nextMonth}
              className="p-1.5 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 rounded-md hover:bg-stone-100 dark:hover:bg-stone-800"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 shadow-2xs space-y-4">
        {/* Days of week header */}
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-stone-400 pb-2 border-b border-stone-100 dark:border-stone-800">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {/* Empty cells before first day */}
          {Array.from({ length: firstDayOfWeek }).map((_, i) => (
            <div key={`empty-${i}`} className="h-16 sm:h-20 rounded-xl bg-transparent" />
          ))}

          {/* Month Days */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const dayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const dayEntries = entriesByDate[dayStr] || [];
            const isToday = dayStr === todayStr;
            const isSelected = dayStr === selectedDateStr;
            const hasEntries = dayEntries.length > 0;

            // Mood of first entry on this date
            const primaryMood = dayEntries[0]?.mood ? MOOD_CONFIG[dayEntries[0].mood] : null;

            return (
              <button
                key={dayStr}
                onClick={() => setSelectedDateStr(dayStr)}
                className={`h-16 sm:h-20 p-1.5 sm:p-2 rounded-xl text-left flex flex-col justify-between transition-all border ${
                  isSelected
                    ? 'ring-2 ring-stone-900 dark:ring-stone-100 border-stone-900 dark:border-stone-100 bg-stone-50 dark:bg-stone-800/60'
                    : hasEntries
                    ? 'border-stone-200/90 dark:border-stone-800 bg-white dark:bg-stone-900/70 hover:border-stone-400'
                    : 'border-transparent hover:bg-stone-50 dark:hover:bg-stone-800/40 text-stone-500'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`text-xs font-mono font-medium rounded-full w-5 h-5 flex items-center justify-center ${
                      isToday
                        ? 'bg-amber-600 text-white font-bold'
                        : isSelected
                        ? 'text-stone-900 dark:text-stone-100'
                        : 'text-stone-700 dark:text-stone-300'
                    }`}
                  >
                    {dayNum}
                  </span>

                  {dayEntries.length > 1 && (
                    <span className="text-[10px] font-mono font-semibold px-1 py-0.2 rounded bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
                      {dayEntries.length}
                    </span>
                  )}
                </div>

                {/* Mood dots / Indicators */}
                <div className="flex items-center gap-1 overflow-hidden">
                  {dayEntries.map((e, idx) => {
                    const m = e.mood ? MOOD_CONFIG[e.mood] : null;
                    return (
                      <span
                        key={idx}
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: m ? m.color : '#a8a29e' }}
                        title={e.title || 'Journal entry'}
                      />
                    );
                  })}
                  {primaryMood && dayEntries.length === 1 && (
                    <span className="text-xs hidden sm:inline ml-0.5">{primaryMood.emoji}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Date Entries Detail Drawer */}
      <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100 dark:border-stone-800">
          <div>
            <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-stone-400" />
              <span>Entries for {selectedDateStr}</span>
            </h3>
            <p className="text-xs text-stone-500">
              {selectedEntries.length} {selectedEntries.length === 1 ? 'reflection' : 'reflections'} recorded
            </p>
          </div>

          <button
            onClick={() => onNewEntryForDate(selectedDateStr)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-900 dark:text-stone-100 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 rounded-lg transition-colors self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Write Entry for this Date</span>
          </button>
        </div>

        {selectedEntries.length === 0 ? (
          <div className="py-8 text-center text-xs text-stone-400 space-y-2">
            <p>No entry recorded for this date yet.</p>
            <button
              onClick={() => onNewEntryForDate(selectedDateStr)}
              className="text-stone-900 dark:text-stone-100 font-medium underline"
            >
              Write an entry now
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {selectedEntries.map((entry) => {
              const moodMeta = entry.mood ? MOOD_CONFIG[entry.mood] : null;
              const snippet = entry.content.replace(/<[^>]+>/g, ' ').slice(0, 140);

              return (
                <div
                  key={entry.id}
                  onClick={() => onSelectEntry(entry)}
                  className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs text-stone-600 dark:text-stone-400">
                      {entry.time && <span>{entry.time}</span>}
                      {moodMeta && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{moodMeta.emoji} {moodMeta.label}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{entry.category || 'Journal'}</span>
                    </div>

                    <h4 className="text-sm font-semibold text-stone-900 dark:text-stone-100 group-hover:text-amber-700 dark:group-hover:text-amber-400">
                      {entry.title || 'Untitled reflection'}
                    </h4>

                    <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-1">
                      {snippet}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-stone-600 dark:text-stone-400 font-mono shrink-0">
                    {entry.isFavorite && <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />}
                    <span>{entry.wordCount || 0} words</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
