import { JournalEntry, Goal, PeriodicReview, UserSettings, DayTask, VisionGoalPhoto, DiaryBookSettings } from '../types/journal';

const DB_NAME = 'solace_journal_local_db';
const DB_VERSION = 2;

const STORES = {
  ENTRIES: 'entries',
  GOALS: 'goals',
  REVIEWS: 'reviews',
  SETTINGS: 'settings',
  TASKS: 'tasks',
} as const;

export const DEFAULT_VISION_PHOTOS: VisionGoalPhoto[] = [
  {
    id: 'vision-1',
    title: '🏃 Daily Fitness & Peak Energy',
    imageUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80',
    category: 'Health & Fitness',
    targetNote: 'Consistent daily workout & healthy habits',
  },
  {
    id: 'vision-2',
    title: '💻 Software Engineer & Creative Success',
    imageUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80',
    category: 'Career & Tech',
    targetNote: 'Build impactful apps & master coding',
  },
  {
    id: 'vision-3',
    title: '🏔️ Peaceful Mind, Freedom & Travel',
    imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80',
    category: 'Freedom & Peace',
    targetNote: 'Stay calm, explore beautiful places & live with purpose',
  },
];

export const DEFAULT_DIARY_SETTINGS: DiaryBookSettings = {
  title: 'Meri Diary & Life Journey',
  subtitle: 'Chronicles of Reflections, Tasks & Milestones',
  authorName: 'Harshit',
  coverStyle: 'emerald',
  showPageNumbers: true,
};

export const DEFAULT_SETTINGS: UserSettings = {
  userName: 'Harshit',
  theme: 'dark',
  editorFont: 'serif',
  fontSize: 'normal',
  hasPasscode: false,
  passcodeHash: null,
  dailyReminderTime: '21:00',
  dailyReminderEnabled: false,
  hasLocalDiskSyncDir: false,
  aiReflectionConsent: false,
  visionPhotos: DEFAULT_VISION_PHOTOS,
  diaryBookSettings: DEFAULT_DIARY_SETTINGS,
};

const SEED_ENTRIES: JournalEntry[] = [
  {
    id: 'starter-gratitude-progress',
    title: 'Gratitude and Progress',
    content: `<p>Today I'm grateful for the small wins. Finished my project setup and learned something new about the system. Feeling more confident about what lies ahead.</p>
<p>The quiet moments in the morning with coffee gave me the clarity I needed to tackle complex problems without feeling overwhelmed.</p>`,
    date: new Date().toISOString().split('T')[0],
    time: '8:42 PM',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    mood: 'very-positive',
    emotions: ['Calm', 'Grateful', 'Inspired', 'Peaceful'],
    tags: ['gratitude', 'personal', 'growth'],
    category: 'Personal',
    gratitudeNotes: [
      'Finished project setup with quality',
      'The morning sun and peaceful coffee',
      'A private space to think freely'
    ],
    lessonsLearned: 'Slow down. Not every moment needs to be filled with noise.',
    accomplishments: 'Closed out major deliverables with quality.',
    promptQuestion: 'What is one thing you are grateful for today?',
    promptAnswer: 'Staying grounded in the present moment rather than rushing into tomorrow.',
    isFavorite: true,
    isPinned: true,
    wordCount: 52,
    characterCount: 320,
    weather: 'Sunny',
    location: 'Home Study'
  },
  {
    id: 'starter-challenging-morning',
    title: 'A Challenging Morning',
    content: `<p>It was a bit stressful this morning, but I managed to stay calm and handle the important tasks. Need to plan better for tomorrow.</p>
<p>Recognized where the friction came from and took a short walk to reset before the team sync.</p>`,
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    time: '9:12 AM',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    mood: 'low',
    emotions: ['Tired', 'Stressed', 'Reflective'],
    tags: ['work', 'stress', 'learning'],
    category: 'Work',
    gratitudeNotes: [
      'Colleague who helped unblock the issue',
      'Taking a breather before reacting'
    ],
    lessonsLearned: 'Urgency is often an illusion created by distraction.',
    accomplishments: 'Handled stressful issues with composure.',
    isFavorite: false,
    wordCount: 48,
    characterCount: 295,
    weather: 'Rainy'
  },
  {
    id: 'starter-weekend-reflections',
    title: 'Weekend Reflections',
    content: `<p>Spent time with family, read a good book and felt at peace. This weekend reminded me how important it is to slow down and listen.</p>`,
    date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
    time: '6:45 PM',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    mood: 'positive',
    emotions: ['Peaceful', 'Content', 'Grateful'],
    tags: ['peaceful', 'personal', 'family'],
    category: 'Personal',
    gratitudeNotes: [
      'Unrushed family time',
      'Good book and peaceful afternoon'
    ],
    lessonsLearned: 'True wealth is having time to be present.',
    accomplishments: 'Recharged mental energy completely.',
    isFavorite: true,
    wordCount: 32,
    characterCount: 198,
    weather: 'Clear Night'
  }
];

const SEED_GOALS: Goal[] = [
  {
    id: 'goal-daily-write',
    title: 'Write in daily journal',
    description: 'Spend 5 to 10 quiet minutes reflecting on the day',
    frequency: 'daily',
    category: 'Mindfulness',
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    completedDates: [
      new Date().toISOString().split('T')[0],
      new Date(Date.now() - 86400000).toISOString().split('T')[0],
      new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
    ],
    isArchived: false,
  },
  {
    id: 'goal-daily-gratitude',
    title: 'List 3 things I am grateful for',
    description: 'Acknowledge everyday grace and small miracles',
    frequency: 'daily',
    category: 'Gratitude',
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    completedDates: [
      new Date().toISOString().split('T')[0],
      new Date(Date.now() - 86400000).toISOString().split('T')[0],
    ],
    isArchived: false,
  },
  {
    id: 'goal-mindful-walk',
    title: '20-minute evening walk or stretch',
    description: 'Disconnect from screens and move gently',
    frequency: 'daily',
    category: 'Health',
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    completedDates: [
      new Date(Date.now() - 86400000).toISOString().split('T')[0],
    ],
    isArchived: false,
  }
];

const todayStr = new Date().toISOString().split('T')[0];
const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];

const SEED_TASKS: DayTask[] = [
  {
    id: 'task-today-1',
    date: todayStr,
    title: 'Work on MyJournal app & local disk storage',
    category: 'Coding',
    durationSeconds: 2700, // 45 min
    isCompleted: true,
    notes: 'Configured local offline storage, live timer, and PDF export',
    createdAt: new Date(Date.now() - 1000 * 3600 * 3).toISOString(),
    completedAt: new Date(Date.now() - 1000 * 3600 * 2).toISOString(),
  },
  {
    id: 'task-today-2',
    date: todayStr,
    title: 'Read chapter on mindfulness & habit building',
    category: 'Reading',
    durationSeconds: 1500, // 25 min
    isCompleted: true,
    notes: 'Small consistent steps build lasting clarity and calm focus',
    createdAt: new Date(Date.now() - 1000 * 3600 * 2).toISOString(),
    completedAt: new Date(Date.now() - 1000 * 3600 * 1).toISOString(),
  },
  {
    id: 'task-today-3',
    date: todayStr,
    title: 'Daily journal reflection & gratitude notes',
    category: 'Mindfulness',
    durationSeconds: 900, // 15 min
    isCompleted: false,
    notes: 'Reflecting on today’s learnings and tomorrow’s intentions',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'task-yesterday-1',
    date: yesterdayStr,
    title: 'System architecture design & UI layout',
    category: 'Work',
    durationSeconds: 3600, // 1 hour
    isCompleted: true,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    completedAt: new Date(Date.now() - 86400000 + 3600000).toISOString(),
  },
  {
    id: 'task-yesterday-2',
    date: yesterdayStr,
    title: 'Evening walk & mental reset',
    category: 'Fitness',
    durationSeconds: 1800, // 30 min
    isCompleted: true,
    createdAt: new Date(Date.now() - 86400000 + 7200000).toISOString(),
    completedAt: new Date(Date.now() - 86400000 + 9000000).toISOString(),
  }
];

class LocalJournalDB {
  private dbPromise: Promise<IDBDatabase> | null = null;
  private isFallback = false;

  constructor() {
    this.init();
  }

  private init(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    if (typeof window === 'undefined' || !window.indexedDB) {
      this.isFallback = true;
      return Promise.reject(new Error('IndexedDB not supported'));
    }

    this.dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORES.ENTRIES)) {
          const entryStore = db.createObjectStore(STORES.ENTRIES, { keyPath: 'id' });
          entryStore.createIndex('date', 'date', { unique: false });
          entryStore.createIndex('createdAt', 'createdAt', { unique: false });
          entryStore.createIndex('mood', 'mood', { unique: false });
          entryStore.createIndex('isFavorite', 'isFavorite', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORES.GOALS)) {
          db.createObjectStore(STORES.GOALS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORES.REVIEWS)) {
          db.createObjectStore(STORES.REVIEWS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
          db.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains(STORES.TASKS)) {
          const taskStore = db.createObjectStore(STORES.TASKS, { keyPath: 'id' });
          taskStore.createIndex('date', 'date', { unique: false });
        }
      };

      request.onsuccess = async (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        // Check if we need to seed initial entries
        const count = await this.countEntriesInternal(db);
        if (count === 0) {
          await this.seedInitialData(db);
        } else {
          // If tasks store was just added in v2, check if tasks need initial seed
          try {
            if (db.objectStoreNames.contains(STORES.TASKS)) {
              const tx = db.transaction(STORES.TASKS, 'readonly');
              const store = tx.objectStore(STORES.TASKS);
              const countReq = store.count();
              countReq.onsuccess = () => {
                if (countReq.result === 0) {
                  const seedTx = db.transaction(STORES.TASKS, 'readwrite');
                  const seedStore = seedTx.objectStore(STORES.TASKS);
                  for (const task of SEED_TASKS) {
                    seedStore.put(task);
                  }
                }
              };
            }
          } catch {
            // ignore
          }
        }
        resolve(db);
      };

      request.onerror = (event) => {
        console.warn('IndexedDB failed to open, switching to localStorage fallback', event);
        this.isFallback = true;
        reject((event.target as IDBOpenDBRequest).error);
      };
    });

    return this.dbPromise;
  }

  private async countEntriesInternal(db: IDBDatabase): Promise<number> {
    return new Promise((resolve) => {
      const tx = db.transaction(STORES.ENTRIES, 'readonly');
      const store = tx.objectStore(STORES.ENTRIES);
      const req = store.count();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(0);
    });
  }

  private async seedInitialData(db: IDBDatabase): Promise<void> {
    const storesToOpen: string[] = [STORES.ENTRIES, STORES.GOALS, STORES.SETTINGS];
    if (db.objectStoreNames.contains(STORES.TASKS)) {
      storesToOpen.push(STORES.TASKS);
    }

    const tx = db.transaction(storesToOpen, 'readwrite');
    const entryStore = tx.objectStore(STORES.ENTRIES);
    const goalStore = tx.objectStore(STORES.GOALS);
    const settingsStore = tx.objectStore(STORES.SETTINGS);

    for (const entry of SEED_ENTRIES) {
      entryStore.put(entry);
    }
    for (const goal of SEED_GOALS) {
      goalStore.put(goal);
    }
    settingsStore.put({ key: 'user_settings', value: DEFAULT_SETTINGS });

    if (db.objectStoreNames.contains(STORES.TASKS)) {
      const taskStore = tx.objectStore(STORES.TASKS);
      for (const task of SEED_TASKS) {
        taskStore.put(task);
      }
    }

    return new Promise((resolve) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  // --- ENTRIES CRUD ---
  async getEntries(): Promise<JournalEntry[]> {
    try {
      const db = await this.init();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORES.ENTRIES, 'readonly');
        const store = tx.objectStore(STORES.ENTRIES);
        const req = store.getAll();
        req.onsuccess = () => {
          const list = (req.result as JournalEntry[]) || [];
          // Sort newest first
          list.sort((a, b) => new Date(b.date + 'T' + (b.time || '00:00')).getTime() - new Date(a.date + 'T' + (a.time || '00:00')).getTime());
          resolve(list);
        };
        req.onerror = () => reject(req.error);
      });
    } catch {
      // LocalStorage Fallback
      const raw = localStorage.getItem('solace_entries');
      if (raw) {
        try {
          return JSON.parse(raw);
        } catch {
          return SEED_ENTRIES;
        }
      }
      localStorage.setItem('solace_entries', JSON.stringify(SEED_ENTRIES));
      return SEED_ENTRIES;
    }
  }

  async getEntry(id: string): Promise<JournalEntry | null> {
    try {
      const db = await this.init();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORES.ENTRIES, 'readonly');
        const store = tx.objectStore(STORES.ENTRIES);
        const req = store.get(id);
        req.onsuccess = () => resolve((req.result as JournalEntry) || null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      const entries = await this.getEntries();
      return entries.find(e => e.id === id) || null;
    }
  }

  async saveEntry(entry: JournalEntry): Promise<JournalEntry> {
    try {
      const db = await this.init();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORES.ENTRIES, 'readwrite');
        const store = tx.objectStore(STORES.ENTRIES);
        const req = store.put(entry);
        req.onsuccess = () => resolve(entry);
        req.onerror = () => reject(req.error);
      });
    } catch {
      const entries = await this.getEntries();
      const idx = entries.findIndex(e => e.id === entry.id);
      if (idx >= 0) {
        entries[idx] = entry;
      } else {
        entries.unshift(entry);
      }
      localStorage.setItem('solace_entries', JSON.stringify(entries));
      return entry;
    }
  }

  async deleteEntry(id: string): Promise<void> {
    try {
      const db = await this.init();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORES.ENTRIES, 'readwrite');
        const store = tx.objectStore(STORES.ENTRIES);
        const req = store.delete(id);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      const entries = await this.getEntries();
      const filtered = entries.filter(e => e.id !== id);
      localStorage.setItem('solace_entries', JSON.stringify(filtered));
    }
  }

  // --- GOALS CRUD ---
  async getGoals(): Promise<Goal[]> {
    try {
      const db = await this.init();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORES.GOALS, 'readonly');
        const store = tx.objectStore(STORES.GOALS);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    } catch {
      const raw = localStorage.getItem('solace_goals');
      return raw ? JSON.parse(raw) : SEED_GOALS;
    }
  }

  async saveGoal(goal: Goal): Promise<Goal> {
    try {
      const db = await this.init();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORES.GOALS, 'readwrite');
        const store = tx.objectStore(STORES.GOALS);
        const req = store.put(goal);
        req.onsuccess = () => resolve(goal);
        req.onerror = () => reject(req.error);
      });
    } catch {
      const goals = await this.getGoals();
      const idx = goals.findIndex(g => g.id === goal.id);
      if (idx >= 0) goals[idx] = goal;
      else goals.push(goal);
      localStorage.setItem('solace_goals', JSON.stringify(goals));
      return goal;
    }
  }

  async deleteGoal(id: string): Promise<void> {
    try {
      const db = await this.init();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORES.GOALS, 'readwrite');
        const store = tx.objectStore(STORES.GOALS);
        const req = store.delete(id);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      const goals = await this.getGoals();
      localStorage.setItem('solace_goals', JSON.stringify(goals.filter(g => g.id !== id)));
    }
  }

  // --- REVIEWS CRUD ---
  async getReviews(): Promise<PeriodicReview[]> {
    try {
      const db = await this.init();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORES.REVIEWS, 'readonly');
        const store = tx.objectStore(STORES.REVIEWS);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    } catch {
      const raw = localStorage.getItem('solace_reviews');
      return raw ? JSON.parse(raw) : [];
    }
  }

  async saveReview(review: PeriodicReview): Promise<PeriodicReview> {
    try {
      const db = await this.init();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORES.REVIEWS, 'readwrite');
        const store = tx.objectStore(STORES.REVIEWS);
        const req = store.put(review);
        req.onsuccess = () => resolve(review);
        req.onerror = () => reject(req.error);
      });
    } catch {
      const reviews = await this.getReviews();
      const idx = reviews.findIndex(r => r.id === review.id);
      if (idx >= 0) reviews[idx] = review;
      else reviews.push(review);
      localStorage.setItem('solace_reviews', JSON.stringify(reviews));
      return review;
    }
  }

  // --- SETTINGS ---
  async getSettings(): Promise<UserSettings> {
    const ensureDefaults = (s: Partial<UserSettings>): UserSettings => ({
      ...DEFAULT_SETTINGS,
      ...s,
      visionPhotos: (s.visionPhotos && s.visionPhotos.length > 0) ? s.visionPhotos : DEFAULT_VISION_PHOTOS,
      diaryBookSettings: s.diaryBookSettings ? { ...DEFAULT_DIARY_SETTINGS, ...s.diaryBookSettings } : DEFAULT_DIARY_SETTINGS,
    });

    try {
      const db = await this.init();
      return new Promise((resolve) => {
        const tx = db.transaction(STORES.SETTINGS, 'readonly');
        const store = tx.objectStore(STORES.SETTINGS);
        const req = store.get('user_settings');
        req.onsuccess = () => {
          if (req.result && req.result.value) {
            resolve(ensureDefaults(req.result.value));
          } else {
            resolve(DEFAULT_SETTINGS);
          }
        };
        req.onerror = () => resolve(DEFAULT_SETTINGS);
      });
    } catch {
      const raw = localStorage.getItem('solace_settings');
      return raw ? ensureDefaults(JSON.parse(raw)) : DEFAULT_SETTINGS;
    }
  }

  async saveSettings(settings: UserSettings): Promise<UserSettings> {
    try {
      const db = await this.init();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORES.SETTINGS, 'readwrite');
        const store = tx.objectStore(STORES.SETTINGS);
        const req = store.put({ key: 'user_settings', value: settings });
        req.onsuccess = () => resolve(settings);
        req.onerror = () => reject(req.error);
      });
    } catch {
      localStorage.setItem('solace_settings', JSON.stringify(settings));
      return settings;
    }
  }


  // --- DAILY TASKS & TIMER DICTIONARY CRUD ---
  async getTasks(): Promise<DayTask[]> {
    try {
      const db = await this.init();
      return new Promise((resolve, reject) => {
        if (!db.objectStoreNames.contains(STORES.TASKS)) {
          resolve(SEED_TASKS);
          return;
        }
        const tx = db.transaction(STORES.TASKS, 'readonly');
        const store = tx.objectStore(STORES.TASKS);
        const req = store.getAll();
        req.onsuccess = () => {
          const list = (req.result as DayTask[]) || [];
          if (list.length === 0) {
            resolve(SEED_TASKS);
            return;
          }
          list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          resolve(list);
        };
        req.onerror = () => reject(req.error);
      });
    } catch {
      const raw = localStorage.getItem('solace_tasks');
      if (raw) {
        try {
          return JSON.parse(raw);
        } catch {
          return SEED_TASKS;
        }
      }
      localStorage.setItem('solace_tasks', JSON.stringify(SEED_TASKS));
      return SEED_TASKS;
    }
  }

  async getTasksForDate(dateStr: string): Promise<DayTask[]> {
    const all = await this.getTasks();
    return all.filter(t => t.date === dateStr);
  }

  async saveTask(task: DayTask): Promise<DayTask> {
    try {
      const db = await this.init();
      if (db.objectStoreNames.contains(STORES.TASKS)) {
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(STORES.TASKS, 'readwrite');
          const store = tx.objectStore(STORES.TASKS);
          const req = store.put(task);
          req.onsuccess = () => resolve();
          req.onerror = () => reject(req.error);
        });
      }
    } catch {
      const tasks = await this.getTasks();
      const idx = tasks.findIndex(t => t.id === task.id);
      if (idx >= 0) tasks[idx] = task;
      else tasks.unshift(task);
      localStorage.setItem('solace_tasks', JSON.stringify(tasks));
    }

    // Automatically sync with the JournalEntry for this date if present
    try {
      const dateTasks = await this.getTasksForDate(task.date);
      const totalTime = dateTasks.reduce((sum, t) => sum + (t.durationSeconds || 0), 0);
      const entries = await this.getEntries();
      const entry = entries.find(e => e.date === task.date);
      if (entry) {
        entry.tasks = dateTasks;
        entry.totalTimeSpentSeconds = totalTime;
        await this.saveEntry(entry);
      }
    } catch (err) {
      console.warn('Sync tasks to entry warning:', err);
    }

    return task;
  }

  async saveTasksForDate(dateStr: string, tasksToSave: DayTask[]): Promise<void> {
    for (const t of tasksToSave) {
      await this.saveTask(t);
    }
  }

  async deleteTask(id: string, dateStr?: string): Promise<void> {
    try {
      const db = await this.init();
      if (db.objectStoreNames.contains(STORES.TASKS)) {
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(STORES.TASKS, 'readwrite');
          const store = tx.objectStore(STORES.TASKS);
          const req = store.delete(id);
          req.onsuccess = () => resolve();
          req.onerror = () => reject(req.error);
        });
      }
    } catch {
      const tasks = await this.getTasks();
      const next = tasks.filter(t => t.id !== id);
      localStorage.setItem('solace_tasks', JSON.stringify(next));
    }

    if (dateStr) {
      try {
        const dateTasks = await this.getTasksForDate(dateStr);
        const totalTime = dateTasks.reduce((sum, t) => sum + (t.durationSeconds || 0), 0);
        const entries = await this.getEntries();
        const entry = entries.find(e => e.date === dateStr);
        if (entry) {
          entry.tasks = dateTasks;
          entry.totalTimeSpentSeconds = totalTime;
          await this.saveEntry(entry);
        }
      } catch (err) {
        console.warn('Sync delete task to entry warning:', err);
      }
    }
  }

  // --- STORAGE STATS & QUOTA ---

  async getStorageStats(): Promise<{
    entriesCount: number;
    goalsCount: number;
    reviewsCount: number;
    estimatedBytes: number;
    quotaBytes?: number;
    isPersisted?: boolean;
  }> {
    const entries = await this.getEntries();
    const goals = await this.getGoals();
    const reviews = await this.getReviews();

    let estimatedBytes = 0;
    try {
      const serialized = JSON.stringify({ entries, goals, reviews });
      estimatedBytes = new Blob([serialized]).size;
    } catch {
      estimatedBytes = 1024 * 50;
    }

    let quotaBytes: number | undefined;
    let isPersisted: boolean | undefined;

    if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.estimate) {
      try {
        const estimate = await navigator.storage.estimate();
        if (estimate.usage) estimatedBytes = Math.max(estimatedBytes, estimate.usage);
        if (estimate.quota) quotaBytes = estimate.quota;
        if (navigator.storage.persisted) {
          isPersisted = await navigator.storage.persisted();
        }
      } catch (err) {
        console.warn('Storage estimate error:', err);
      }
    }

    return {
      entriesCount: entries.length,
      goalsCount: goals.length,
      reviewsCount: reviews.length,
      estimatedBytes,
      quotaBytes,
      isPersisted
    };
  }

  // Request persistent storage so browser won't purge IndexedDB on low disk
  async requestPersistentStorage(): Promise<boolean> {
    if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.persist) {
      return await navigator.storage.persist();
    }
    return false;
  }

  // --- EXPORT & BACKUP TO LOCAL DISK / PHONE ---
  async exportJSONBackup(): Promise<string> {
    const entries = await this.getEntries();
    const goals = await this.getGoals();
    const reviews = await this.getReviews();
    const settings = await this.getSettings();
    const tasks = await this.getTasks();

    const backup = {
      app: 'MyJournal',
      version: '2.0.0',
      exportedAt: new Date().toISOString(),
      metadata: {
        totalEntries: entries.length,
        totalGoals: goals.length,
        totalReviews: reviews.length,
        totalTasks: tasks.length,
      },
      data: {
        entries,
        goals,
        reviews,
        tasks,
        settings: {
          ...settings,
          passcodeHash: null // Security: don't export passcode hash
        }
      }
    };

    return JSON.stringify(backup, null, 2);
  }

  async importJSONBackup(
    jsonString: string,
    mode: 'merge' | 'replace'
  ): Promise<{ importedEntries: number; importedGoals: number; message: string }> {
    let parsed: any;
    try {
      parsed = JSON.parse(jsonString);
    } catch {
      throw new Error('Invalid JSON format. Please select a valid MyJournal backup file.');
    }

    if (!parsed || !parsed.data || !Array.isArray(parsed.data.entries)) {
      throw new Error('Unrecognized backup format. Missing valid entries list.');
    }

    const incomingEntries: JournalEntry[] = parsed.data.entries;
    const incomingGoals: Goal[] = Array.isArray(parsed.data.goals) ? parsed.data.goals : [];
    const incomingReviews: PeriodicReview[] = Array.isArray(parsed.data.reviews) ? parsed.data.reviews : [];
    const incomingTasks: DayTask[] = Array.isArray(parsed.data.tasks) ? parsed.data.tasks : [];

    if (mode === 'replace') {
      await this.clearAllData();
      for (const entry of incomingEntries) {
        await this.saveEntry(entry);
      }
      for (const goal of incomingGoals) {
        await this.saveGoal(goal);
      }
      for (const review of incomingReviews) {
        await this.saveReview(review);
      }
      for (const task of incomingTasks) {
        await this.saveTask(task);
      }
    } else {
      // Merge mode
      const existingEntries = await this.getEntries();
      const existingIds = new Set(existingEntries.map(e => e.id));

      for (const entry of incomingEntries) {
        if (!existingIds.has(entry.id)) {
          await this.saveEntry(entry);
        } else {
          // Keep the newer one
          const current = existingEntries.find(e => e.id === entry.id)!;
          if (new Date(entry.updatedAt).getTime() > new Date(current.updatedAt).getTime()) {
            await this.saveEntry(entry);
          }
        }
      }

      for (const goal of incomingGoals) {
        await this.saveGoal(goal);
      }
      for (const review of incomingReviews) {
        await this.saveReview(review);
      }
      for (const task of incomingTasks) {
        await this.saveTask(task);
      }
    }


    return {
      importedEntries: incomingEntries.length,
      importedGoals: incomingGoals.length,
      message: `Successfully imported ${incomingEntries.length} entries and ${incomingGoals.length} intentions.`
    };
  }

  // Markdown Export generator
  generateMarkdownArchive(entries: JournalEntry[]): string {
    return entries.map(entry => {
      const dateStr = entry.date;
      const timeStr = entry.time ? ` at ${entry.time}` : '';
      const moodStr = entry.mood ? `\n**Mood:** ${entry.mood}` : '';
      const emotionStr = entry.emotions && entry.emotions.length > 0 ? `\n**Emotions:** ${entry.emotions.join(', ')}` : '';
      const tagsStr = entry.tags && entry.tags.length > 0 ? `\n**Tags:** ${entry.tags.map(t => `#${t}`).join(' ')}` : '';
      const categoryStr = entry.category ? `\n**Category:** ${entry.category}` : '';

      let gratitude = '';
      if (entry.gratitudeNotes && entry.gratitudeNotes.length > 0) {
        gratitude = `\n\n### Gratitude\n` + entry.gratitudeNotes.map(g => `- ${g}`).join('\n');
      }

      let lessons = '';
      if (entry.lessonsLearned) {
        lessons = `\n\n### Lessons Learned\n${entry.lessonsLearned}`;
      }

      let accomplishments = '';
      if (entry.accomplishments) {
        accomplishments = `\n\n### Accomplishments\n${entry.accomplishments}`;
      }

      let promptSection = '';
      if (entry.promptQuestion && entry.promptAnswer) {
        promptSection = `\n\n### Daily Prompt: ${entry.promptQuestion}\n${entry.promptAnswer}`;
      }

      // Convert HTML tags to plain markdown paragraphs for readability
      const cleanContent = entry.content
        .replace(/<h1[^>]*>(.*?)<\/h1>/gi, '\n# $1\n')
        .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '\n## $1\n')
        .replace(/<h3[^>]*>(.*?)<\/h3>/gi, '\n### $1\n')
        .replace(/<blockquote[^>]*>(.*?)<\/blockquote>/gi, '\n> $1\n')
        .replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n')
        .replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n')
        .replace(/<strong>(.*?)<\/strong>/gi, '**$1**')
        .replace(/<em>(.*?)<\/em>/gi, '*$1*')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .trim();

      return `---
title: "${entry.title}"
date: "${dateStr}${timeStr}"${moodStr}${emotionStr}${tagsStr}${categoryStr}
---

# ${entry.title}
*Written on ${dateStr}${timeStr}*

${cleanContent}${gratitude}${lessons}${accomplishments}${promptSection}

`;
    }).join('\n\n========================================\n\n');
  }

  // Clear all data
  async clearAllData(): Promise<void> {
    try {
      const db = await this.init();
      const storesToClear: string[] = [STORES.ENTRIES, STORES.GOALS, STORES.REVIEWS];
      if (db.objectStoreNames.contains(STORES.TASKS)) {
        storesToClear.push(STORES.TASKS);
      }

      const tx = db.transaction(storesToClear, 'readwrite');
      tx.objectStore(STORES.ENTRIES).clear();
      tx.objectStore(STORES.GOALS).clear();
      tx.objectStore(STORES.REVIEWS).clear();
      if (db.objectStoreNames.contains(STORES.TASKS)) {
        tx.objectStore(STORES.TASKS).clear();
      }
      await new Promise(r => { tx.oncomplete = r; });
    } catch {
      localStorage.removeItem('solace_entries');
      localStorage.removeItem('solace_goals');
      localStorage.removeItem('solace_reviews');
      localStorage.removeItem('solace_tasks');
    }
  }
}


export const storage = new LocalJournalDB();
