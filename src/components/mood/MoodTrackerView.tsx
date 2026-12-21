import React from 'react';
import {
  Smile,
  BarChart2,
  Calendar,
  Sparkles,
  Info,
  Clock,
  Heart
} from 'lucide-react';
import { JournalEntry, MoodType, MOOD_CONFIG, COMMON_EMOTIONS } from '../../types/journal';
import { getMoodDistribution } from '../../utils/journalStats';

interface MoodTrackerViewProps {
  entries: JournalEntry[];
  onSelectEntry: (entry: JournalEntry) => void;
  onNewEntry: () => void;
}

export const MoodTrackerView: React.FC<MoodTrackerViewProps> = ({
  entries,
  onSelectEntry,
  onNewEntry,
}) => {
  const distribution = getMoodDistribution(entries);
  const totalWithMood = entries.filter(e => e.mood).length;

  // Aggregate emotion tags
  const emotionCounts: Record<string, number> = {};
  entries.forEach(e => {
    e.emotions?.forEach(em => {
      emotionCounts[em] = (emotionCounts[em] || 0) + 1;
    });
  });

  const sortedEmotions = Object.entries(emotionCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  // Entries with mood sorted descending
  const moodHistory = entries.filter(e => e.mood).slice(0, 15);

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-stone-900 dark:text-stone-100">
            Mood & Emotion Tracking
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Observe patterns in your emotional landscape with gentleness and non-judgment
          </p>
        </div>

        <button
          onClick={onNewEntry}
          className="self-start sm:self-auto px-4 py-2 text-xs font-medium text-white bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-200 rounded-lg shadow-2xs"
        >
          + Log Entry with Mood
        </button>
      </div>

      {/* Mood Distribution Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Distribution Bar Card */}
        <div className="md:col-span-2 p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 shadow-2xs space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-stone-400" />
              <span>Overall Mood Distribution</span>
            </h2>
            <span className="text-xs text-stone-400">
              {totalWithMood} {totalWithMood === 1 ? 'logged check-in' : 'logged check-ins'}
            </span>
          </div>

          {totalWithMood === 0 ? (
            <div className="py-12 text-center text-xs text-stone-400">
              No mood check-ins recorded yet. Select your mood when writing an entry.
            </div>
          ) : (
            <div className="space-y-3.5">
              {distribution.map(({ mood, count, percentage }) => {
                const meta = MOOD_CONFIG[mood];
                return (
                  <div key={mood} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-medium text-stone-800 dark:text-stone-200">
                        <span>{meta.emoji}</span>
                        <span>{meta.label}</span>
                      </span>
                      <span className="text-stone-500 dark:text-stone-400 font-mono">
                        {count} ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-stone-100 dark:bg-stone-800 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: meta.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Emotion Tags Breakdown */}
        <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 shadow-2xs space-y-4">
          <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-stone-400" />
            <span>Frequent Emotion Nuances</span>
          </h2>
          <p className="text-xs text-stone-500 leading-relaxed">
            Specific feelings you noted alongside your daily writing.
          </p>

          {sortedEmotions.length === 0 ? (
            <p className="text-xs text-stone-400 py-6 text-center">
              No emotion tags recorded yet. Select tags like Calm, Grateful, or Tired in the editor.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2 pt-2">
              {sortedEmotions.map(([em, count]) => (
                <span
                  key={em}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 border border-stone-200/60 dark:border-stone-700/60"
                >
                  <span>{em}</span>
                  <span className="text-[10px] font-mono text-stone-400">×{count}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mood History Timeline */}
      <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 shadow-2xs space-y-4">
        <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-2">
          <Clock className="w-4 h-4 text-stone-400" />
          <span>Recent Mood Check-ins</span>
        </h2>

        {moodHistory.length === 0 ? (
          <div className="text-center py-6 text-xs text-stone-400">
            No entries with mood tracking yet.
          </div>
        ) : (
          <div className="divide-y divide-stone-100 dark:divide-stone-800">
            {moodHistory.map((entry) => {
              const meta = entry.mood ? MOOD_CONFIG[entry.mood] : null;
              if (!meta) return null;

              return (
                <div
                  key={entry.id}
                  onClick={() => onSelectEntry(entry)}
                  className="py-3 flex items-center justify-between hover:bg-stone-50 dark:hover:bg-stone-800/40 px-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl" title={meta.label}>{meta.emoji}</span>
                    <div>
                      <h4 className="text-xs sm:text-sm font-medium text-stone-900 dark:text-stone-100">
                        {entry.title || 'Untitled reflection'}
                      </h4>
                      <div className="flex items-center gap-2 text-[11px] text-stone-600 dark:text-stone-400">
                        <span>{entry.date}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-stone-700 dark:text-stone-300">{meta.label}</span>
                        {entry.emotions && entry.emotions.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{entry.emotions.slice(0, 3).join(', ')}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <span className="text-xs text-stone-600 dark:text-stone-400 underline font-medium">
                    View
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Gentle Mindfulness Note */}
      <div className="p-4 rounded-xl bg-stone-100/70 dark:bg-stone-900/60 border border-stone-200/60 dark:border-stone-800/60 flex items-start gap-3">
        <Info className="w-4 h-4 text-stone-400 mt-0.5 shrink-0" />
        <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
          <strong>Mindful awareness:</strong> Low and challenging days are a natural, sacred part of human experience. They do not represent regression. Observing them without harsh judgment fosters resilience and self-kindness.
        </p>
      </div>
    </div>
  );
};
