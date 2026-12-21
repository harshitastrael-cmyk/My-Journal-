import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  Square,
  RotateCcw,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Tag,
  PenLine,
  Volume2,
  VolumeX,
  Flame,
  Check,
  Edit2
} from 'lucide-react';
import { DayTask, JournalEntry } from '../../types/journal';
import {
  formatTimeDigital,
  formatDurationHuman,
  TASK_CATEGORIES,
  getCategoryMeta,
  playChime
} from '../../utils/timerUtils';

interface TasksTimerViewProps {
  tasks: DayTask[];
  onSaveTask: (task: DayTask) => Promise<void>;
  onDeleteTask: (id: string, date: string) => Promise<void>;
  entries: JournalEntry[];
  onNavigateToWriteForDate: (dateStr: string) => void;
  activeTimerTaskId: string | null;
  setActiveTimerTaskId: (id: string | null) => void;
  isTimerRunning: boolean;
  setIsTimerRunning: (running: boolean) => void;
  activeTimerSeconds: number;
  setActiveTimerSeconds: React.Dispatch<React.SetStateAction<number>>;
}

export const TasksTimerView: React.FC<TasksTimerViewProps> = ({
  tasks,
  onSaveTask,
  onDeleteTask,
  entries,
  onNavigateToWriteForDate,
  activeTimerTaskId,
  setActiveTimerTaskId,
  isTimerRunning,
  setIsTimerRunning,
  activeTimerSeconds,
  setActiveTimerSeconds,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  // New task form state
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState('Coding');
  const [newTaskInitialMinutes, setNewTaskInitialMinutes] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Quick edit note state
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  // Filter tasks for the selected date
  const dayTasks = tasks.filter(t => t.date === selectedDate);

  // Active task object
  const activeTask = tasks.find(t => t.id === activeTimerTaskId);

  // Total time spent on this day
  const totalDaySeconds = dayTasks.reduce((sum, t) => {
    let s = t.durationSeconds || 0;
    if (t.id === activeTimerTaskId) {
      s += activeTimerSeconds;
    }
    return sum + s;
  }, 0);

  const completedCount = dayTasks.filter(t => t.isCompleted).length;

  // Linked journal entry for this date if any
  const linkedEntry = entries.find(e => e.date === selectedDate);

  // Navigate dates
  const handlePrevDay = () => {
    const d = new Date(selectedDate + 'T12:00:00');
    d.setDate(d.getDate() - 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate + 'T12:00:00');
    d.setDate(d.getDate() + 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleJumpToday = () => {
    setSelectedDate(todayStr);
  };

  // Timer controls
  const handleStartTimer = (task: DayTask) => {
    // If switching tasks, save current timer progress first
    if (activeTimerTaskId && activeTimerTaskId !== task.id && activeTask) {
      handleSaveActiveTimer();
    }

    setActiveTimerTaskId(task.id);
    setIsTimerRunning(true);
    if (soundEnabled) playChime('start');
  };

  const handlePauseResume = () => {
    if (!activeTimerTaskId) {
      // Pick first task on this day if none selected
      if (dayTasks.length > 0) {
        handleStartTimer(dayTasks[0]);
        return;
      }
      return;
    }
    setIsTimerRunning(!isTimerRunning);
  };

  const handleSaveActiveTimer = async () => {
    if (!activeTask) return;
    const additional = activeTimerSeconds;
    const updated: DayTask = {
      ...activeTask,
      durationSeconds: (activeTask.durationSeconds || 0) + additional,
      updatedAt: new Date().toISOString(),
    };
    await onSaveTask(updated);
    setActiveTimerSeconds(0);
    setIsTimerRunning(false);
    if (soundEnabled) playChime('stop');
  };

  const handleResetTimer = () => {
    setActiveTimerSeconds(0);
    setIsTimerRunning(false);
  };

  const handleQuickAddActiveTime = (secondsToAdd: number) => {
    setActiveTimerSeconds(prev => prev + secondsToAdd);
  };

  // Add task for the selected day
  const handleAddTask = async (startTimerImmediately: boolean = false) => {
    if (!newTaskTitle.trim()) return;

    const newTask: DayTask = {
      id: 'task-' + Date.now(),
      date: selectedDate,
      title: newTaskTitle.trim(),
      category: newTaskCategory,
      durationSeconds: Math.max(0, newTaskInitialMinutes * 60),
      isCompleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await onSaveTask(newTask);
    setNewTaskTitle('');
    setNewTaskInitialMinutes(0);

    if (startTimerImmediately) {
      setActiveTimerTaskId(newTask.id);
      setIsTimerRunning(true);
      if (soundEnabled) playChime('start');
    }
  };

  // Toggle complete
  const handleToggleComplete = async (task: DayTask) => {
    const isNowCompleted = !task.isCompleted;
    const updated: DayTask = {
      ...task,
      isCompleted: isNowCompleted,
      completedAt: isNowCompleted ? new Date().toISOString() : undefined,
      updatedAt: new Date().toISOString(),
    };

    // If timer was running on this task and marked complete, also bank timer
    if (task.id === activeTimerTaskId) {
      updated.durationSeconds = (task.durationSeconds || 0) + activeTimerSeconds;
      setActiveTimerSeconds(0);
      setIsTimerRunning(false);
      if (soundEnabled) playChime('stop');
    }

    await onSaveTask(updated);
  };

  // Quick add manual time to a specific task
  const handleAddTimeToTask = async (task: DayTask, minutes: number) => {
    const updated: DayTask = {
      ...task,
      durationSeconds: (task.durationSeconds || 0) + minutes * 60,
      updatedAt: new Date().toISOString(),
    };
    await onSaveTask(updated);
  };

  // Start editing title
  const handleStartEdit = (task: DayTask) => {
    setEditingTaskId(task.id);
    setEditingTitle(task.title);
  };

  const handleSaveEdit = async (task: DayTask) => {
    if (!editingTitle.trim()) {
      setEditingTaskId(null);
      return;
    }
    const updated: DayTask = {
      ...task,
      title: editingTitle.trim(),
      updatedAt: new Date().toISOString(),
    };
    await onSaveTask(updated);
    setEditingTaskId(null);
  };

  // Category breakdown for this day
  const categorySeconds: Record<string, number> = {};
  dayTasks.forEach(t => {
    const cat = t.category || 'General';
    let s = t.durationSeconds || 0;
    if (t.id === activeTimerTaskId) s += activeTimerSeconds;
    categorySeconds[cat] = (categorySeconds[cat] || 0) + s;
  });

  const formattedDate = new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20 animate-fade-in text-stone-100">
      {/* 1. Header with Day Selector & Dictionary Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#142226] border border-[#1f343a] shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-emerald-400" />
              <span>Daily Tasks & Time Tracker</span>
            </h1>
            {selectedDate === todayStr && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-950/80 text-emerald-400 border border-emerald-500/40">
                Today
              </span>
            )}
          </div>
          <p className="text-xs text-stone-400 mt-1">
            Track tasks done today with a live stopwatch timer. Saved into that day's dictionary.
          </p>
        </div>

        {/* Date Selector Navigation Bar */}
        <div className="flex items-center gap-2 self-start sm:self-auto bg-[#0f1a1c] p-1.5 rounded-xl border border-[#1f343a]">
          <button
            onClick={handlePrevDay}
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-[#16262a] transition-colors"
            title="Previous Day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 px-2 text-xs font-medium text-stone-200">
            <Calendar className="w-3.5 h-3.5 text-emerald-400" />
            <span>{formattedDate}</span>
          </div>

          <button
            onClick={handleNextDay}
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-[#16262a] transition-colors"
            title="Next Day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {selectedDate !== todayStr && (
            <button
              onClick={handleJumpToday}
              className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-emerald-900/60 text-emerald-300 hover:bg-emerald-800/80 transition-colors border border-emerald-500/30"
            >
              Today
            </button>
          )}
        </div>
      </div>

      {/* 2. Main Grid: Big Active Timer (Left) & Day Summary (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Timer Card (Left 2 cols) */}
        <div className="lg:col-span-2 p-6 sm:p-8 rounded-2xl bg-gradient-to-b from-[#142226] to-[#0f1a1c] border border-[#1f343a] shadow-lg relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between pb-4 border-b border-[#1f343a]">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${isTimerRunning ? 'bg-emerald-400 animate-ping' : 'bg-stone-500'}`} />
              <span className="text-xs font-semibold tracking-wider uppercase text-stone-300">
                {isTimerRunning ? 'Active Stopwatch Running' : 'Stopwatch Ready'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-[#16262a] transition-colors"
                title={soundEnabled ? 'Chime sound enabled' : 'Chime sound muted'}
              >
                {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4" />}
              </button>
              {activeTask && (
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${getCategoryMeta(activeTask.category).badgeClass}`}>
                  {activeTask.category}
                </span>
              )}
            </div>
          </div>

          {/* Current Active Task Info & Big Timer Display */}
          <div className="my-6 text-center space-y-3">
            <p className="text-xs text-stone-400">
              {activeTask ? (
                <>Timing: <strong className="text-white">{activeTask.title}</strong></>
              ) : (
                'Select a task below or start the timer to log focus time'
              )}
            </p>

            {/* Big Digits Display */}
            <div className="text-5xl sm:text-6xl md:text-7xl font-mono font-bold tracking-tight text-white tabular-nums py-2 select-none">
              {formatTimeDigital((activeTask?.durationSeconds || 0) + activeTimerSeconds)}
            </div>

            {activeTask && (
              <p className="text-xs text-emerald-400 font-medium">
                +{formatDurationHuman(activeTimerSeconds)} this active session · Base: {formatDurationHuman(activeTask.durationSeconds || 0)}
              </p>
            )}
          </div>

          {/* Controls: Play/Pause, Stop & Save, Reset, Quick Add Time */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={handlePauseResume}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all shadow-md active:scale-95 ${
                  isTimerRunning
                    ? 'bg-amber-600 hover:bg-amber-500 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
              >
                {isTimerRunning ? (
                  <>
                    <Pause className="w-5 h-5 fill-current" />
                    <span>Pause Timer</span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 fill-current" />
                    <span>{activeTimerSeconds > 0 ? 'Resume Timer' : 'Start Timer'}</span>
                  </>
                )}
              </button>

              {activeTimerTaskId && (
                <button
                  onClick={handleSaveActiveTimer}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm bg-[#182a30] hover:bg-[#20363e] text-emerald-300 border border-emerald-500/40 transition-all active:scale-95"
                >
                  <Square className="w-4 h-4 fill-current" />
                  <span>Save to Task</span>
                </button>
              )}

              {activeTimerSeconds > 0 && (
                <button
                  onClick={handleResetTimer}
                  className="p-3 rounded-xl bg-[#142226] hover:bg-[#1a2d33] text-stone-400 hover:text-rose-400 border border-[#1f343a] transition-colors"
                  title="Reset active session timer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick Add Minutes Pill Buttons */}
            {activeTask && (
              <div className="flex items-center justify-center gap-2 pt-2 text-xs">
                <span className="text-[11px] text-stone-400 mr-1">Quick adjust:</span>
                <button
                  onClick={() => handleQuickAddActiveTime(300)}
                  className="px-2.5 py-1 rounded-lg bg-[#142226] hover:bg-[#1a2d33] text-stone-300 border border-[#1f343a] transition-colors text-[11px] font-mono"
                >
                  +5m
                </button>
                <button
                  onClick={() => handleQuickAddActiveTime(900)}
                  className="px-2.5 py-1 rounded-lg bg-[#142226] hover:bg-[#1a2d33] text-stone-300 border border-[#1f343a] transition-colors text-[11px] font-mono"
                >
                  +15m
                </button>
                <button
                  onClick={() => handleQuickAddActiveTime(1800)}
                  className="px-2.5 py-1 rounded-lg bg-[#142226] hover:bg-[#1a2d33] text-stone-300 border border-[#1f343a] transition-colors text-[11px] font-mono"
                >
                  +30m
                </button>
                <button
                  onClick={() => handleQuickAddActiveTime(3600)}
                  className="px-2.5 py-1 rounded-lg bg-[#142226] hover:bg-[#1a2d33] text-stone-300 border border-[#1f343a] transition-colors text-[11px] font-mono"
                >
                  +1h
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Day Summary & Category Breakdown (Right Col) */}
        <div className="p-6 rounded-2xl bg-[#142226] border border-[#1f343a] shadow-sm space-y-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center justify-between">
              <span>Day Overview</span>
              <span className="text-xs font-mono text-emerald-400">
                {completedCount}/{dayTasks.length} Done
              </span>
            </h3>

            {/* KPIs */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="p-3.5 rounded-xl bg-[#0f1a1c] border border-[#1f343a]">
                <span className="text-[10px] text-stone-400 block uppercase">Total Tracked</span>
                <span className="text-xl font-bold font-mono text-white tabular-nums">
                  {formatDurationHuman(totalDaySeconds)}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0f1a1c] border border-[#1f343a]">
                <span className="text-[10px] text-stone-400 block uppercase">Tasks Logged</span>
                <span className="text-xl font-bold font-mono text-white tabular-nums">
                  {dayTasks.length}
                </span>
              </div>
            </div>

            {/* Category Breakdown Progress */}
            <div className="space-y-2 mt-5">
              <span className="text-xs font-medium text-stone-300 block">Category Time Spent</span>
              {Object.keys(categorySeconds).length === 0 ? (
                <p className="text-xs text-stone-500 italic py-2">No category time logged on this day yet.</p>
              ) : (
                Object.entries(categorySeconds).map(([cat, secs]) => {
                  const meta = getCategoryMeta(cat);
                  const pct = totalDaySeconds > 0 ? Math.round((secs / totalDaySeconds) * 100) : 0;
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex items-center justify-between text-xs text-stone-300">
                        <span className="flex items-center gap-1.5 truncate">
                          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: meta.color }} />
                          <span className="truncate">{cat}</span>
                        </span>
                        <span className="font-mono text-[11px] text-stone-400 tabular-nums">
                          {formatDurationHuman(secs)} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#0f1a1c] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${pct}%`, backgroundColor: meta.color }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Linked Journal Entry Status */}
          <div className="p-3.5 rounded-xl bg-[#0f1a1c] border border-[#1f343a] text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-stone-300 font-medium flex items-center gap-1.5">
                <PenLine className="w-3.5 h-3.5 text-emerald-400" />
                <span>Journal for this day</span>
              </span>
              {linkedEntry ? (
                <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  <span>Written</span>
                </span>
              ) : (
                <span className="text-[10px] text-stone-500">Not written yet</span>
              )}
            </div>
            {linkedEntry ? (
              <p className="text-[11px] text-stone-400 line-clamp-1 italic">
                "{linkedEntry.title || 'Untitled reflection'}"
              </p>
            ) : null}
            <button
              onClick={() => onNavigateToWriteForDate(selectedDate)}
              className="w-full py-1.5 px-3 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 font-medium text-xs border border-emerald-500/30 transition-colors text-center block"
            >
              {linkedEntry ? 'Edit Day Journal & Tasks' : 'Write Journal for this Day'}
            </button>
          </div>
        </div>
      </div>

      {/* 3. Add New Task Input Card */}
      <div className="p-5 rounded-2xl bg-[#142226] border border-[#1f343a] shadow-sm space-y-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Plus className="w-4 h-4 text-emerald-400" />
          <span>Add Task Done on this Day ({selectedDate})</span>
        </h3>

        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Title input */}
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddTask(false);
            }}
            placeholder="What task did you work on? (e.g. Fixed bug, Read 20 pages, 30m workout)..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-[#0f1a1c] border border-[#1f343a] text-xs text-white placeholder-stone-500 focus:outline-hidden focus:border-emerald-500"
          />

          {/* Category Dropdown */}
          <select
            value={newTaskCategory}
            onChange={(e) => setNewTaskCategory(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-[#0f1a1c] border border-[#1f343a] text-xs text-stone-200 focus:outline-hidden focus:border-emerald-500"
          >
            {TASK_CATEGORIES.map(cat => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          {/* Initial logged minutes if already done */}
          <div className="flex items-center gap-1.5 bg-[#0f1a1c] px-3 py-1.5 rounded-xl border border-[#1f343a]">
            <Clock className="w-3.5 h-3.5 text-stone-400" />
            <input
              type="number"
              min="0"
              max="720"
              value={newTaskInitialMinutes || ''}
              onChange={(e) => setNewTaskInitialMinutes(parseInt(e.target.value) || 0)}
              placeholder="0"
              className="w-12 bg-transparent text-xs text-white text-right focus:outline-hidden font-mono"
            />
            <span className="text-[11px] text-stone-400">min</span>
          </div>

          {/* Add buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleAddTask(false)}
              disabled={!newTaskTitle.trim()}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:pointer-events-none text-white text-xs font-semibold transition-all shadow-xs"
            >
              Add Task
            </button>
            <button
              onClick={() => handleAddTask(true)}
              disabled={!newTaskTitle.trim()}
              className="px-3.5 py-2.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/40 disabled:opacity-40 disabled:pointer-events-none text-xs font-semibold transition-all flex items-center gap-1.5"
              title="Add task and start stopwatch immediately"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>& Time</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4. List of Tasks for this Day */}
      <div className="p-6 rounded-2xl bg-[#142226] border border-[#1f343a] shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <span>Tasks Logged for this Date</span>
            <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-[#0f1a1c] text-stone-400">
              {dayTasks.length}
            </span>
          </h3>
          <span className="text-xs text-stone-400 font-mono">
            Total: {formatDurationHuman(totalDaySeconds)}
          </span>
        </div>

        {dayTasks.length === 0 ? (
          <div className="py-12 text-center text-xs text-stone-400 space-y-2">
            <Clock className="w-8 h-8 text-stone-600 mx-auto" />
            <p>No tasks logged in this day's dictionary yet.</p>
            <p className="text-[11px] text-stone-500">
              Add your completed tasks or start a timer above to track your day.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {dayTasks.map(task => {
              const isThisTiming = task.id === activeTimerTaskId;
              const meta = getCategoryMeta(task.category);
              const isEditing = editingTaskId === task.id;
              const displaySeconds = (task.durationSeconds || 0) + (isThisTiming ? activeTimerSeconds : 0);

              return (
                <div
                  key={task.id}
                  className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isThisTiming
                      ? 'bg-[#182a30] border-emerald-500/60 shadow-md ring-1 ring-emerald-500/30'
                      : task.isCompleted
                      ? 'bg-[#0f1a1c]/60 border-[#1f343a]/60 opacity-80'
                      : 'bg-[#0f1a1c] border-[#1f343a] hover:border-[#2b4750]'
                  }`}
                >
                  {/* Left: Checkbox + Title + Category */}
                  <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0">
                    <button
                      onClick={() => handleToggleComplete(task)}
                      className="mt-0.5 sm:mt-0 text-stone-400 hover:text-emerald-400 transition-colors shrink-0"
                      title={task.isCompleted ? 'Mark incomplete' : 'Mark completed'}
                    >
                      {task.isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 fill-emerald-950" />
                      ) : (
                        <Circle className="w-5 h-5 text-stone-500 hover:text-emerald-400" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      {isEditing ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveEdit(task);
                              if (e.key === 'Escape') setEditingTaskId(null);
                            }}
                            className="px-2 py-1 bg-[#142226] border border-emerald-500 rounded text-xs text-white flex-1"
                            autoFocus
                          />
                          <button
                            onClick={() => handleSaveEdit(task)}
                            className="px-2 py-1 bg-emerald-600 text-white rounded text-[11px]"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-xs sm:text-sm font-medium ${
                              task.isCompleted ? 'line-through text-stone-500' : 'text-white'
                            }`}
                          >
                            {task.title}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-medium border ${meta.badgeClass}`}>
                            {task.category}
                          </span>
                          {isThisTiming && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500 text-black uppercase animate-pulse">
                              Timing Now
                            </span>
                          )}
                        </div>
                      )}

                      {task.notes && (
                        <p className="text-[11px] text-stone-400 mt-0.5 line-clamp-1 italic">
                          {task.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Duration Badge + Live Action Buttons */}
                  <div className="flex items-center gap-2.5 self-end sm:self-auto shrink-0">
                    {/* Time Logged Badge */}
                    <div className="px-2.5 py-1 rounded-lg bg-[#142226] border border-[#1f343a] text-xs font-mono font-medium text-emerald-300 flex items-center gap-1.5 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{formatDurationHuman(displaySeconds)}</span>
                    </div>

                    {/* Quick +15m button */}
                    <button
                      onClick={() => handleAddTimeToTask(task, 15)}
                      className="px-2 py-1 rounded-lg bg-[#142226] hover:bg-[#1f343a] text-stone-400 hover:text-white border border-[#1f343a] text-[10px] font-mono transition-colors"
                      title="Add 15 minutes manually"
                    >
                      +15m
                    </button>

                    {/* Start / Pause Timer Button */}
                    <button
                      onClick={() => {
                        if (isThisTiming && isTimerRunning) {
                          handlePauseResume();
                        } else {
                          handleStartTimer(task);
                        }
                      }}
                      className={`p-2 rounded-xl transition-all shadow-xs ${
                        isThisTiming && isTimerRunning
                          ? 'bg-amber-600 hover:bg-amber-500 text-white'
                          : 'bg-emerald-700/80 hover:bg-emerald-600 text-white'
                      }`}
                      title={isThisTiming && isTimerRunning ? 'Pause timer' : 'Start timing this task'}
                    >
                      {isThisTiming && isTimerRunning ? (
                        <Pause className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current" />
                      )}
                    </button>

                    {/* Edit button */}
                    <button
                      onClick={() => handleStartEdit(task)}
                      className="p-1.5 rounded-lg text-stone-500 hover:text-white hover:bg-[#16262a] transition-colors"
                      title="Edit task name"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    {/* Delete button */}
                    <button
                      onClick={() => onDeleteTask(task.id, task.date)}
                      className="p-1.5 rounded-lg text-stone-500 hover:text-rose-400 hover:bg-[#16262a] transition-colors"
                      title="Delete task from day dictionary"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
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
