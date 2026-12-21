import React from 'react';
import {
  Flame,
  BookOpen,
  TrendingUp,
  Award,
  Calendar,
  Heart,
  Tag,
  BarChart3,
  Smile
} from 'lucide-react';
import { JournalEntry, MOOD_CONFIG } from '../../types/journal';
import {
  calculateStreaks,
  getWeekdayDistribution,
  getTagFrequencies,
  getMoodDistribution
} from '../../utils/journalStats';

interface StatsViewProps {
  entries: JournalEntry[];
  onSelectEntry: (entry: JournalEntry) => void;
}

export const StatsView: React.FC<StatsViewProps> = ({ entries, onSelectEntry }) => {
  const streaks = calculateStreaks(entries);
  const totalWords = entries.reduce((acc, e) => acc + (e.wordCount || 0), 0);
  const avgWords = entries.length > 0 ? Math.round(totalWords / entries.length) : 0;
  const weekdayData = getWeekdayDistribution(entries);
  const topTags = getTagFrequencies(entries, 8);
  const moodDist = getMoodDistribution(entries);
  const favoritedEntries = entries.filter(e => e.isFavorite);

  const maxWeekdayCount = Math.max(...weekdayData.map(d => d.count), 1);

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-serif font-bold tracking-tight text-stone-900 dark:text-stone-100">
          Insights & Statistics
        </h1>
        <p className="text-xs text-stone-500 dark:text-stone-400">
          Grounded metrics calculated directly from your local journal history
        </p>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Current Streak */}
        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 space-y-1 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Current Streak</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100 tabular-nums">
            {streaks.currentStreak} <span className="text-xs font-normal text-stone-500">days</span>
          </div>
          <p className="text-[11px] text-stone-400">
            {streaks.hasWrittenToday ? 'Maintained today' : 'Write today to continue'}
          </p>
        </div>

        {/* Longest Streak */}
        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 space-y-1 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Longest Streak</span>
            <Award className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100 tabular-nums">
            {streaks.longestStreak} <span className="text-xs font-normal text-stone-500">days</span>
          </div>
          <p className="text-[11px] text-stone-400">
            All-time consistency record
          </p>
        </div>

        {/* Total Words */}
        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 space-y-1 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Total Words</span>
            <TrendingUp className="w-4 h-4 text-stone-400" />
          </div>
          <div className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100 tabular-nums">
            {totalWords.toLocaleString()}
          </div>
          <p className="text-[11px] text-stone-400">
            Average {avgWords} words/entry
          </p>
        </div>

        {/* Total Memories */}
        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 space-y-1 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Entries Count</span>
            <BookOpen className="w-4 h-4 text-stone-400" />
          </div>
          <div className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100 tabular-nums">
            {entries.length}
          </div>
          <p className="text-[11px] text-stone-400">
            {streaks.totalDaysWithEntries} unique active days
          </p>
        </div>
      </div>

      {/* 2-Column Split: Activity by Day of the Week & Mood Recap */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Activity by Day of Week */}
        <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 space-y-4 shadow-2xs">
          <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-stone-400" />
            <span>Journaling Activity by Day of the Week</span>
          </h2>
          <p className="text-xs text-stone-500">
            Which days you write most frequently.
          </p>

          <div className="flex items-end justify-between gap-2 h-44 pt-6 px-2">
            {weekdayData.map((d) => {
              const heightPct = Math.round((d.count / maxWeekdayCount) * 100);
              return (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] font-mono text-stone-500 tabular-nums">
                    {d.count}
                  </span>
                  <div className="w-full max-w-[28px] bg-stone-100 dark:bg-stone-800 rounded-t-md h-full flex items-end overflow-hidden">
                    <div
                      className="w-full bg-stone-900 dark:bg-stone-100 rounded-t-md transition-all duration-500"
                      style={{ height: `${Math.max(6, heightPct)}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-stone-600 dark:text-stone-400">
                    {d.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Frequent Tags Cloud */}
        <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 space-y-4 shadow-2xs">
          <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <Tag className="w-4 h-4 text-stone-400" />
            <span>Recurring Topics & Tags</span>
          </h2>
          <p className="text-xs text-stone-500">
            The themes you return to most often.
          </p>

          {topTags.length === 0 ? (
            <p className="text-xs text-stone-400 py-10 text-center">
              No tags created yet. Add #tags to your entries to see your personal index grow.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2 pt-2">
              {topTags.map(({ tag, count }) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 border border-stone-200 dark:border-stone-700"
                >
                  <span className="font-medium">#{tag}</span>
                  <span className="text-[10px] text-stone-400 font-mono">({count})</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Favorited Entries Archive Highlights */}
      <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 space-y-4 shadow-2xs">
        <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-2">
          <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
          <span>Favorited Reflections ({favoritedEntries.length})</span>
        </h2>

        {favoritedEntries.length === 0 ? (
          <p className="text-xs text-stone-400 py-4 text-center">
            Tap the heart icon on any reflection to save it into your favorites collection.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {favoritedEntries.map((e) => {
              const meta = e.mood ? MOOD_CONFIG[e.mood] : null;
              return (
                <div
                  key={e.id}
                  onClick={() => onSelectEntry(e)}
                  className="p-3.5 rounded-xl border border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 cursor-pointer transition-colors flex items-center justify-between group"
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-1.5 text-[11px] text-stone-600 dark:text-stone-400">
                      <span>{e.date}</span>
                      {meta && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{meta.emoji}</span>
                        </>
                      )}
                    </div>
                    <h4 className="text-xs font-semibold text-stone-900 dark:text-stone-100 truncate group-hover:text-amber-700 dark:group-hover:text-amber-400 mt-0.5">
                      {e.title || 'Untitled reflection'}
                    </h4>
                  </div>
                  <span className="text-[11px] text-stone-600 dark:text-stone-400 font-mono shrink-0">
                    {e.wordCount || 0} words
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
