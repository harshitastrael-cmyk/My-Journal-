import React, { useState } from 'react';
import {
  Target,
  Plus,
  CheckCircle2,
  Circle,
  Calendar,
  Trash2,
  X,
  Sparkles
} from 'lucide-react';
import { Goal } from '../../types/journal';

interface GoalsViewProps {
  goals: Goal[];
  onSaveGoal: (goal: Goal) => Promise<void>;
  onDeleteGoal: (id: string) => Promise<void>;
  onToggleGoalDate: (goalId: string, dateStr: string) => Promise<void>;
}

export const GoalsView: React.FC<GoalsViewProps> = ({
  goals,
  onSaveGoal,
  onDeleteGoal,
  onToggleGoalDate,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Mindfulness');
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>('daily');

  const todayStr = new Date().toISOString().split('T')[0];

  // Generate last 14 days dates for visual tracking
  const past14Days = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    return d.toISOString().split('T')[0];
  });

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newGoal: Goal = {
      id: 'goal-' + Date.now(),
      title: title.trim(),
      description: description.trim(),
      category,
      frequency,
      createdAt: new Date().toISOString(),
      completedDates: [],
      isArchived: false,
    };

    await onSaveGoal(newGoal);
    setTitle('');
    setDescription('');
    setShowCreateModal(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-stone-900 dark:text-stone-100">
            Goals & Daily Intentions
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Gentle, non-punitive habits to support your presence, health, and peace of mind
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-200 rounded-lg shadow-2xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Intention</span>
        </button>
      </div>

      {/* Goals List */}
      <div className="space-y-4">
        {goals.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border border-dashed border-stone-300 dark:border-stone-800 bg-white/40 dark:bg-stone-900/40 space-y-3">
            <Target className="w-8 h-8 text-stone-400 mx-auto" />
            <h3 className="text-sm font-semibold text-stone-800 dark:text-stone-200">
              No active intentions yet
            </h3>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              Add small daily rituals like "Read 20 minutes", "Evening walk", or "Gratitude pause".
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 text-xs font-medium bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 rounded-lg"
            >
              Create First Intention
            </button>
          </div>
        ) : (
          goals.map((goal) => {
            const isCompletedToday = goal.completedDates.includes(todayStr);

            return (
              <div
                key={goal.id}
                className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 shadow-2xs space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => onToggleGoalDate(goal.id, todayStr)}
                      className="mt-0.5 text-stone-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                      title={isCompletedToday ? 'Mark incomplete for today' : 'Mark completed for today'}
                    >
                      {isCompletedToday ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 fill-emerald-100 dark:fill-emerald-950" />
                      ) : (
                        <Circle className="w-5 h-5 text-stone-300 dark:text-stone-700 hover:text-stone-500" />
                      )}
                    </button>

                    <div>
                      <h3 className={`text-sm font-semibold ${
                        isCompletedToday ? 'line-through text-stone-400 dark:text-stone-500' : 'text-stone-900 dark:text-stone-100'
                      }`}>
                        {goal.title}
                      </h3>
                      {goal.description && (
                        <p className="text-xs text-stone-500 mt-0.5">
                          {goal.description}
                        </p>
                      )}
                      <div className="flex items-center gap-2 text-[11px] text-stone-600 dark:text-stone-400 mt-1.5">
                        <span>{goal.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{goal.frequency}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{goal.completedDates.length} days completed</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onDeleteGoal(goal.id)}
                    className="p-1.5 text-stone-400 hover:text-rose-500 rounded-lg transition-colors"
                    title="Delete intention"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* 14-day history trail */}
                <div className="pt-3 border-t border-stone-100 dark:border-stone-800">
                  <div className="flex items-center justify-between text-[11px] text-stone-400 mb-1.5">
                    <span>14-day habit rhythm</span>
                    <span>Today</span>
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    {past14Days.map((day) => {
                      const done = goal.completedDates.includes(day);
                      const isToday = day === todayStr;
                      return (
                        <button
                          key={day}
                          onClick={() => onToggleGoalDate(goal.id, day)}
                          className={`flex-1 h-5 rounded-md flex items-center justify-center transition-all ${
                            done
                              ? 'bg-emerald-600 text-white'
                              : 'bg-stone-100 dark:bg-stone-800/80 hover:bg-stone-200'
                          } ${isToday ? 'ring-1 ring-stone-900 dark:ring-stone-100' : ''}`}
                          title={`${day}: ${done ? 'Completed' : 'Not completed'}`}
                        >
                          {done && <span className="text-[9px]">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Goal Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-stone-100 dark:border-stone-800">
              <h3 className="text-base font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>Create New Intention</span>
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-stone-400 hover:text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateGoal} className="space-y-4 text-xs">
              <div>
                <label className="block text-stone-700 dark:text-stone-300 font-medium mb-1">
                  Intention Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Read for 20 minutes, Evening walk"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-stone-700 dark:text-stone-300 font-medium mb-1">
                  Gentle Description (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. A quiet break before sleep without phone"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-700 dark:text-stone-300 font-medium mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 focus:outline-none"
                  >
                    <option value="Mindfulness">Mindfulness</option>
                    <option value="Health">Health</option>
                    <option value="Reading & Learning">Reading & Learning</option>
                    <option value="Gratitude">Gratitude</option>
                    <option value="Creativity">Creativity</option>
                  </select>
                </div>

                <div>
                  <label className="block text-stone-700 dark:text-stone-300 font-medium mb-1">
                    Frequency
                  </label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as any)}
                    className="w-full p-2.5 rounded-lg bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 focus:outline-none"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3 py-2 text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-white bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-200 rounded-lg font-medium"
                >
                  Save Intention
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
