import React, { useState } from 'react';
import {
  Clock,
  Play,
  Pause,
  CheckCircle2,
  Circle,
  Plus,
  ArrowRight,
  Sparkles,
  Flame
} from 'lucide-react';
import { DayTask } from '../../types/journal';
import {
  formatTimeDigital,
  formatDurationHuman,
  getCategoryMeta,
  playChime
} from '../../utils/timerUtils';

interface TodayTasksWidgetProps {
  todayTasks: DayTask[];
  onSaveTask: (task: DayTask) => Promise<void>;
  onNavigateToTasksTab: () => void;
  activeTimerTaskId: string | null;
  setActiveTimerTaskId: (id: string | null) => void;
  isTimerRunning: boolean;
  setIsTimerRunning: (running: boolean) => void;
  activeTimerSeconds: number;
}

export const TodayTasksWidget: React.FC<TodayTasksWidgetProps> = ({
  todayTasks,
  onSaveTask,
  onNavigateToTasksTab,
  activeTimerTaskId,
  setActiveTimerTaskId,
  isTimerRunning,
  setIsTimerRunning,
  activeTimerSeconds,
}) => {
  const [quickTitle, setQuickTitle] = useState('');
  const todayStr = new Date().toISOString().split('T')[0];

  const activeTask = todayTasks.find(t => t.id === activeTimerTaskId);

  // Total seconds today
  const totalTodaySeconds = todayTasks.reduce((sum, t) => {
    let s = t.durationSeconds || 0;
    if (t.id === activeTimerTaskId) s += activeTimerSeconds;
    return sum + s;
  }, 0);

  const completedCount = todayTasks.filter(t => t.isCompleted).length;

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    const newTask: DayTask = {
      id: 'task-' + Date.now(),
      date: todayStr,
      title: quickTitle.trim(),
      category: 'Work',
      durationSeconds: 0,
      isCompleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await onSaveTask(newTask);
    setQuickTitle('');
  };

  const handleToggleDone = async (task: DayTask) => {
    const isNowDone = !task.isCompleted;
    const updated: DayTask = {
      ...task,
      isCompleted: isNowDone,
      completedAt: isNowDone ? new Date().toISOString() : undefined,
      updatedAt: new Date().toISOString(),
    };
    if (task.id === activeTimerTaskId) {
      updated.durationSeconds = (task.durationSeconds || 0) + activeTimerSeconds;
      setIsTimerRunning(false);
    }
    await onSaveTask(updated);
  };

  const handleToggleTimer = (task: DayTask) => {
    if (task.id === activeTimerTaskId) {
      setIsTimerRunning(!isTimerRunning);
    } else {
      setActiveTimerTaskId(task.id);
      setIsTimerRunning(true);
      playChime('start');
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-[#142226] border border-[#1f343a] space-y-4 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-950/80 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">
              Today's Tasks & Timer
            </h3>
            <p className="text-[11px] text-stone-400">
              {formatDurationHuman(totalTodaySeconds)} focused · {completedCount}/{todayTasks.length} done
            </p>
          </div>
        </div>

        <button
          onClick={onNavigateToTasksTab}
          className="text-xs text-stone-400 hover:text-emerald-400 transition-colors flex items-center gap-1"
        >
          <span>Open Timer</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Mini Active Timer Player if a task is active or running */}
      {activeTask && (
        <div className="p-3 rounded-xl bg-gradient-to-r from-[#182a30] to-[#0f1a1c] border border-emerald-500/40 flex items-center justify-between gap-3 shadow-inner">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setIsTimerRunning(!isTimerRunning)}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                isTimerRunning
                  ? 'bg-amber-600 hover:bg-amber-500 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
            >
              {isTimerRunning ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            </button>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                {activeTask.title}
              </p>
              <p className="text-[10px] text-emerald-400 font-mono">
                {isTimerRunning ? 'Timing now...' : 'Paused'}
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-lg font-mono font-bold text-white tabular-nums">
              {formatTimeDigital((activeTask.durationSeconds || 0) + activeTimerSeconds)}
            </span>
          </div>
        </div>
      )}

      {/* Quick Add Task Input */}
      <form onSubmit={handleQuickAdd} className="flex items-center gap-2">
        <input
          type="text"
          value={quickTitle}
          onChange={(e) => setQuickTitle(e.target.value)}
          placeholder="Add task done today (e.g. Deep work, Read, Workout)..."
          className="flex-1 px-3 py-2 rounded-xl bg-[#0f1a1c] border border-[#1f343a] text-xs text-white placeholder-stone-500 focus:outline-hidden focus:border-emerald-500"
        />
        <button
          type="submit"
          disabled={!quickTitle.trim()}
          className="px-3 py-2 rounded-xl bg-emerald-700/80 hover:bg-emerald-600 disabled:opacity-40 disabled:pointer-events-none text-white text-xs font-semibold transition-all shrink-0 flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add</span>
        </button>
      </form>

      {/* Tasks List */}
      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
        {todayTasks.length === 0 ? (
          <p className="text-xs text-stone-500 text-center py-4 italic">
            No tasks logged for today yet. Add one above!
          </p>
        ) : (
          todayTasks.slice(0, 4).map(task => {
            const isThisTiming = task.id === activeTimerTaskId;
            const displaySecs = (task.durationSeconds || 0) + (isThisTiming ? activeTimerSeconds : 0);
            const meta = getCategoryMeta(task.category);

            return (
              <div
                key={task.id}
                className={`p-2.5 rounded-xl border flex items-center justify-between gap-2.5 transition-all ${
                  isThisTiming
                    ? 'bg-[#182a30] border-emerald-500/50'
                    : 'bg-[#0f1a1c] border-[#1f343a] hover:border-[#2b4750]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    onClick={() => handleToggleDone(task)}
                    className="text-stone-400 hover:text-emerald-400 shrink-0"
                  >
                    {task.isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 fill-emerald-950" />
                    ) : (
                      <Circle className="w-4 h-4 text-stone-500 hover:text-emerald-400" />
                    )}
                  </button>
                  <span
                    className={`text-xs font-medium truncate ${
                      task.isCompleted ? 'line-through text-stone-500' : 'text-stone-200'
                    }`}
                  >
                    {task.title}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-[11px] text-stone-400 tabular-nums">
                    {formatDurationHuman(displaySecs)}
                  </span>
                  <button
                    onClick={() => handleToggleTimer(task)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      isThisTiming && isTimerRunning
                        ? 'bg-amber-600 text-white'
                        : 'bg-[#16262a] text-stone-300 hover:text-white hover:bg-emerald-700/80'
                    }`}
                    title={isThisTiming && isTimerRunning ? 'Pause timer' : 'Start stopwatch'}
                  >
                    {isThisTiming && isTimerRunning ? (
                      <Pause className="w-3 h-3 fill-current" />
                    ) : (
                      <Play className="w-3 h-3 fill-current" />
                    )}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
