/**
 * Timer & Duration Utilities for MyJournal
 */

export function formatTimeDigital(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;

  const pad = (n: number) => n.toString().padStart(2, '0');

  if (hrs > 0) {
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

export function formatDurationHuman(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  if (s === 0) return '0m';

  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;

  const parts: string[] = [];
  if (hrs > 0) parts.push(`${hrs}h`);
  if (mins > 0) parts.push(`${mins}m`);
  if (parts.length === 0 && secs > 0) parts.push(`${secs}s`);

  return parts.join(' ');
}

export interface TaskCategoryMeta {
  id: string;
  name: string;
  color: string;
  badgeClass: string;
}

export const TASK_CATEGORIES: TaskCategoryMeta[] = [
  {
    id: 'Coding',
    name: 'Coding & Dev',
    color: '#10b981', // emerald
    badgeClass: 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40',
  },
  {
    id: 'Work',
    name: 'Deep Work',
    color: '#0284c7', // sky
    badgeClass: 'bg-sky-950/60 text-sky-300 border-sky-500/40',
  },
  {
    id: 'Study',
    name: 'Study & Learning',
    color: '#8b5cf6', // purple
    badgeClass: 'bg-purple-950/60 text-purple-300 border-purple-500/40',
  },
  {
    id: 'Reading',
    name: 'Reading & Books',
    color: '#f59e0b', // amber
    badgeClass: 'bg-amber-950/60 text-amber-300 border-amber-500/40',
  },
  {
    id: 'Mindfulness',
    name: 'Mindfulness & Journal',
    color: '#14b8a6', // teal
    badgeClass: 'bg-teal-950/60 text-teal-300 border-teal-500/40',
  },
  {
    id: 'Fitness',
    name: 'Fitness & Health',
    color: '#ec4899', // pink
    badgeClass: 'bg-pink-950/60 text-pink-300 border-pink-500/40',
  },
  {
    id: 'Creative',
    name: 'Creative & Art',
    color: '#f97316', // orange
    badgeClass: 'bg-orange-950/60 text-orange-300 border-orange-500/40',
  },
  {
    id: 'Personal',
    name: 'Personal Life',
    color: '#94a3b8', // slate
    badgeClass: 'bg-stone-800 text-stone-300 border-stone-700',
  },
];

export function getCategoryMeta(catName: string): TaskCategoryMeta {
  const match = TASK_CATEGORIES.find(c => c.id.toLowerCase() === (catName || '').toLowerCase() || c.name.toLowerCase() === (catName || '').toLowerCase());
  return match || {
    id: catName || 'General',
    name: catName || 'General',
    color: '#10b981',
    badgeClass: 'bg-[#16262a] text-emerald-300 border-emerald-500/30',
  };
}

/**
 * Play a gentle, soothing chime using Web Audio API (no external asset needed)
 */
export function playChime(type: 'start' | 'stop' | 'milestone' = 'stop'): void {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    if (type === 'start') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.15); // E5
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } else if (type === 'stop') {
      const notes = [659.25, 783.99, 1046.50]; // E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.1);
        gain.gain.setValueAtTime(0.06, ctx.currentTime + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.1 + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.1);
        osc.stop(ctx.currentTime + idx * 0.1 + 0.4);
      });
    }
  } catch {
    // Ignore audio permission/context errors
  }
}
