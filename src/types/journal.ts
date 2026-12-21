export type MoodType = 'very-positive' | 'positive' | 'neutral' | 'low' | 'very-low';

export interface MoodMeta {
  type: MoodType;
  label: string;
  emoji: string;
  color: string;
  bgLight: string;
}

export const MOOD_CONFIG: Record<MoodType, MoodMeta> = {
  'very-positive': {
    type: 'very-positive',
    label: 'Joyful & Thriving',
    emoji: '☀️',
    color: '#059669', // emerald-600
    bgLight: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  },
  'positive': {
    type: 'positive',
    label: 'Good & Content',
    emoji: '✨',
    color: '#0284c7', // sky-600
    bgLight: 'bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800',
  },
  'neutral': {
    type: 'neutral',
    label: 'Balanced & Steady',
    emoji: '🌱',
    color: '#64748b', // slate-500
    bgLight: 'bg-stone-100 dark:bg-stone-900 text-stone-800 dark:text-stone-300 border-stone-200 dark:border-stone-800',
  },
  'low': {
    type: 'low',
    label: 'Tired or Anxious',
    emoji: '🌧️',
    color: '#d97706', // amber-600
    bgLight: 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  },
  'very-low': {
    type: 'very-low',
    label: 'Overwhelmed or Down',
    emoji: '⚡',
    color: '#dc2626', // red-600
    bgLight: 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  },
};

export const COMMON_EMOTIONS = [
  'Calm', 'Grateful', 'Focused', 'Excited', 'Inspired',
  'Peaceful', 'Motivated', 'Hopeful', 'Reflective', 'Creative',
  'Tired', 'Stressed', 'Anxious', 'Restless', 'Overwhelmed', 'Disappointed'
];

export const DEFAULT_CATEGORIES = [
  'Daily Reflection',
  'Gratitude & Joy',
  'Personal Growth',
  'Work & Career',
  'Health & Mindfulness',
  'Relationships',
  'Travel & Memories',
  'Creative Ideas'
];

export interface AudioNote {
  id: string;
  dataUrl: string; // Base64 Audio
  duration: number; // in seconds
  name: string;
  createdAt: string;
}

export interface JournalAttachment {
  id: string;
  name: string;
  type: string;
  dataUrl: string; // Base64
  size: number;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string; // HTML / Rich Text
  date: string; // YYYY-MM-DD
  time?: string; // HH:MM
  createdAt: string; // ISO
  updatedAt: string; // ISO
  mood: MoodType | null;
  emotions: string[];
  tags: string[];
  category: string;
  gratitudeNotes: string[];
  lessonsLearned?: string;
  accomplishments?: string;
  promptQuestion?: string;
  promptAnswer?: string;
  audioNote?: AudioNote | null;
  attachments?: JournalAttachment[];
  isFavorite: boolean;
  isPinned?: boolean;
  wordCount: number;
  characterCount: number;
  weather?: 'Sunny' | 'Partly Cloudy' | 'Rainy' | 'Snowy' | 'Clear Night' | null;
  location?: string | null;
  tasks?: DayTask[];
  totalTimeSpentSeconds?: number;
}

export interface DayTask {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  category: string; // e.g., 'Work', 'Study', 'Coding', 'Fitness', 'Personal', 'Reading', 'Mindfulness'
  durationSeconds: number; // accumulated time spent in seconds
  isCompleted: boolean;
  notes?: string;
  createdAt: string; // ISO
  updatedAt?: string; // ISO
  completedAt?: string; // ISO
}


export interface Goal {
  id: string;
  title: string;
  description?: string;
  frequency: 'daily' | 'weekly';
  category: string;
  createdAt: string;
  completedDates: string[]; // array of YYYY-MM-DD
  isArchived: boolean;
}

export interface PeriodicReview {
  id: string;
  type: 'weekly' | 'monthly';
  periodTitle: string;
  periodStart: string; // YYYY-MM-DD
  periodEnd: string; // YYYY-MM-DD
  createdAt: string;
  highlights: string;
  challenges: string;
  lessons: string;
  nextIntentions: string;
  aiSummary?: string | null;
  entryIds: string[];
}

export interface UserSettings {
  userName: string;
  theme: 'light' | 'dark' | 'system';
  editorFont: 'serif' | 'sans';
  fontSize: 'normal' | 'large';
  hasPasscode: boolean;
  passcodeHash?: string | null;
  dailyReminderTime: string; // '20:30'
  dailyReminderEnabled: boolean;
  hasLocalDiskSyncDir?: boolean;
  aiReflectionConsent: boolean;
}

export interface ReflectionPrompt {
  id: string;
  category: 'gratitude' | 'learning' | 'growth' | 'daily' | 'mindfulness';
  question: string;
}
