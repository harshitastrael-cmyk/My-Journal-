import { JournalEntry, MoodType } from '../types/journal';

export function getWordCount(text: string): number {
  if (!text) return 0;
  const clean = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return 0;
  return clean.split(' ').filter(w => w.length > 0).length;
}

export function getCharacterCount(text: string): number {
  if (!text) return 0;
  return text.replace(/<[^>]+>/g, '').length;
}

export function calculateStreaks(entries: JournalEntry[]): {
  currentStreak: number;
  longestStreak: number;
  hasWrittenToday: boolean;
  totalDaysWithEntries: number;
} {
  if (entries.length === 0) {
    return { currentStreak: 0, longestStreak: 0, hasWrittenToday: false, totalDaysWithEntries: 0 };
  }

  // Collect unique valid dates (YYYY-MM-DD), only past or today
  const todayStr = new Date().toISOString().split('T')[0];
  const uniqueDates = Array.from(new Set(entries.map(e => e.date).filter(d => d <= todayStr))).sort().reverse();

  if (uniqueDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0, hasWrittenToday: false, totalDaysWithEntries: 0 };
  }

  const hasWrittenToday = uniqueDates.includes(todayStr);

  // Calculate current streak
  let currentStreak = 0;
  const today = new Date(todayStr + 'T00:00:00');
  const yesterday = new Date(today.getTime() - 86400000);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  const firstDate = uniqueDates[0];
  if (firstDate === todayStr || firstDate === yesterdayStr) {
    let checkDate = new Date(firstDate + 'T00:00:00');
    currentStreak = 1;

    for (let i = 1; i < uniqueDates.length; i++) {
      const prevExpected = new Date(checkDate.getTime() - 86400000).toISOString().split('T')[0];
      if (uniqueDates[i] === prevExpected) {
        currentStreak++;
        checkDate = new Date(uniqueDates[i] + 'T00:00:00');
      } else {
        break;
      }
    }
  }

  // Calculate longest streak across history
  let longestStreak = 0;
  let runningStreak = 0;
  // Sort ascending for chronological calculation
  const chronological = [...uniqueDates].sort();
  for (let i = 0; i < chronological.length; i++) {
    if (i === 0) {
      runningStreak = 1;
    } else {
      const prevDate = new Date(chronological[i - 1] + 'T00:00:00');
      const expected = new Date(prevDate.getTime() + 86400000).toISOString().split('T')[0];
      if (chronological[i] === expected) {
        runningStreak++;
      } else {
        runningStreak = 1;
      }
    }
    if (runningStreak > longestStreak) {
      longestStreak = runningStreak;
    }
  }

  return {
    currentStreak,
    longestStreak,
    hasWrittenToday,
    totalDaysWithEntries: uniqueDates.length,
  };
}

export function getEntriesThisWeek(entries: JournalEntry[]): number {
  const now = new Date();
  const dayOfWeek = now.getDay() === 0 ? 6 : now.getDay() - 1; // Monday=0
  const monday = new Date(now);
  monday.setDate(now.getDate() - dayOfWeek);
  monday.setHours(0, 0, 0, 0);

  return entries.filter(e => {
    const entryDate = new Date(e.date + 'T00:00:00');
    return entryDate >= monday && entryDate <= now;
  }).length;
}

export function getEntriesThisMonth(entries: JournalEntry[]): number {
  const now = new Date();
  const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  return entries.filter(e => e.date.startsWith(currentYearMonth)).length;
}

export function getWeekdayDistribution(entries: JournalEntry[]): { day: string; count: number }[] {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const counts = [0, 0, 0, 0, 0, 0, 0];

  entries.forEach(e => {
    try {
      const d = new Date(e.date + 'T00:00:00').getDay();
      counts[d]++;
    } catch {}
  });

  // Reorder Mon - Sun for natural rhythm
  const reordered = [
    { day: 'Mon', count: counts[1] },
    { day: 'Tue', count: counts[2] },
    { day: 'Wed', count: counts[3] },
    { day: 'Thu', count: counts[4] },
    { day: 'Fri', count: counts[5] },
    { day: 'Sat', count: counts[6] },
    { day: 'Sun', count: counts[0] },
  ];

  return reordered;
}

export function getMoodDistribution(entries: JournalEntry[]): {
  mood: MoodType;
  count: number;
  percentage: number;
}[] {
  const totalWithMood = entries.filter(e => e.mood).length;
  const moodCounts: Record<MoodType, number> = {
    'very-positive': 0,
    'positive': 0,
    'neutral': 0,
    'low': 0,
    'very-low': 0,
  };

  entries.forEach(e => {
    if (e.mood && moodCounts[e.mood] !== undefined) {
      moodCounts[e.mood]++;
    }
  });

  const moodsList: MoodType[] = ['very-positive', 'positive', 'neutral', 'low', 'very-low'];
  return moodsList.map(mood => ({
    mood,
    count: moodCounts[mood],
    percentage: totalWithMood > 0 ? Math.round((moodCounts[mood] / totalWithMood) * 100) : 0,
  }));
}

export function getTagFrequencies(entries: JournalEntry[], limit = 10): { tag: string; count: number }[] {
  const counts: Record<string, number> = {};
  entries.forEach(e => {
    e.tags?.forEach(t => {
      const clean = t.trim();
      if (clean) counts[clean] = (counts[clean] || 0) + 1;
    });
  });

  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([tag, count]) => ({ tag, count }));
}
