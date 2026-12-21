import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Grid,
  List as ListIcon,
  Heart,
  Calendar,
  X,
  ArrowUpDown,
  BookOpen,
  Trash2,
  ExternalLink,
  ChevronDown,
  Download,
  BookMarked
} from 'lucide-react';
import { JournalEntry, MoodType, MOOD_CONFIG, DEFAULT_CATEGORIES } from '../../types/journal';
import { exportEntryToPDF } from '../../utils/pdfExport';

interface HistoryViewProps {
  entries: JournalEntry[];
  onSelectEntry: (entry: JournalEntry) => void;
  onDeleteEntry: (id: string) => Promise<void>;
  onToggleFavorite: (id: string) => Promise<void>;
  onNewEntry: () => void;
  onOpenDiaryBook?: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  entries,
  onSelectEntry,
  onDeleteEntry,
  onToggleFavorite,
  onNewEntry,
  onOpenDiaryBook,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'cards' | 'list'>('cards');
  const [selectedMood, setSelectedMood] = useState<MoodType | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'words'>('newest');
  const [dateFilter, setDateFilter] = useState<'all' | '7days' | '30days' | 'year'>('all');

  // Delete modal state
  const [entryToDelete, setEntryToDelete] = useState<string | null>(null);

  // Extract all unique tags
  const allTags = useMemo(() => {
    const set = new Set<string>();
    entries.forEach(e => e.tags?.forEach(t => set.add(t)));
    return Array.from(set).sort();
  }, [entries]);

  // Extract all unique categories
  const allCategories = useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    entries.forEach(e => {
      if (e.category) set.add(e.category);
    });
    return Array.from(set).sort();
  }, [entries]);

  // Filtered and sorted entries
  const filteredEntries = useMemo(() => {
    let result = [...entries];

    // Search query across title, content, tags, gratitude
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(e => {
        const titleMatch = e.title?.toLowerCase().includes(q);
        const contentMatch = e.content?.toLowerCase().includes(q);
        const tagMatch = e.tags?.some(t => t.toLowerCase().includes(q));
        const gratitudeMatch = e.gratitudeNotes?.some(g => g.toLowerCase().includes(q));
        const promptMatch = e.promptAnswer?.toLowerCase().includes(q);
        return titleMatch || contentMatch || tagMatch || gratitudeMatch || promptMatch;
      });
    }

    // Mood filter
    if (selectedMood !== 'all') {
      result = result.filter(e => e.mood === selectedMood);
    }

    // Category filter
    if (selectedCategory !== 'all') {
      result = result.filter(e => e.category === selectedCategory);
    }

    // Tag filter
    if (selectedTag !== 'all') {
      result = result.filter(e => e.tags?.includes(selectedTag));
    }

    // Favorites only
    if (favoritesOnly) {
      result = result.filter(e => e.isFavorite);
    }

    // Date range filter
    if (dateFilter !== 'all') {
      const now = new Date();
      result = result.filter(e => {
        const entryDate = new Date(e.date + 'T00:00:00');
        const diffMs = now.getTime() - entryDate.getTime();
        const diffDays = diffMs / (1000 * 3600 * 24);
        if (dateFilter === '7days') return diffDays <= 7;
        if (dateFilter === '30days') return diffDays <= 30;
        if (dateFilter === 'year') return entryDate.getFullYear() === now.getFullYear();
        return true;
      });
    }

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.date + 'T' + (b.time || '00:00')).getTime() - new Date(a.date + 'T' + (a.time || '00:00')).getTime();
      }
      if (sortBy === 'oldest') {
        return new Date(a.date + 'T' + (a.time || '00:00')).getTime() - new Date(b.date + 'T' + (b.time || '00:00')).getTime();
      }
      if (sortBy === 'words') {
        return (b.wordCount || 0) - (a.wordCount || 0);
      }
      return 0;
    });

    return result;
  }, [
    entries, searchQuery, selectedMood, selectedCategory,
    selectedTag, favoritesOnly, dateFilter, sortBy
  ]);

  const hasActiveFilters = searchQuery || selectedMood !== 'all' || selectedCategory !== 'all' || selectedTag !== 'all' || favoritesOnly || dateFilter !== 'all';

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedMood('all');
    setSelectedCategory('all');
    setSelectedTag('all');
    setFavoritesOnly(false);
    setDateFilter('all');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-stone-900 dark:text-stone-100">
            Journal History & Archive
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Explore and reflect on your memories, thoughts, and emotional journey
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {onOpenDiaryBook && (
            <button
              onClick={onOpenDiaryBook}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:text-white bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/40 rounded-lg shadow-2xs transition-colors"
              title="Convert all journal entries into a chronological Diary Book"
            >
              <BookMarked className="w-4 h-4 text-emerald-400" />
              <span>Convert to Diary Book (📖)</span>
            </button>
          )}

          <button
            onClick={onNewEntry}
            className="px-4 py-2 text-xs font-medium text-white bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-200 rounded-lg shadow-2xs"
          >
            + New Entry
          </button>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 space-y-3 shadow-2xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-stone-400" />
            <input
              type="text"
              placeholder="Search across titles, reflections, tags, gratitude..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-9 pr-8 py-2 rounded-xl bg-stone-50 dark:bg-stone-800/80 border border-stone-200/80 dark:border-stone-700/80 focus:outline-none focus:ring-1 focus:ring-stone-400 text-stone-900 dark:text-stone-100"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-stone-400 hover:text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* View mode toggle & sort */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="text-xs bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 rounded-lg px-2.5 py-2 border border-stone-200 dark:border-stone-700 focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="words">Most Words</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex items-center p-1 bg-stone-100 dark:bg-stone-800 rounded-lg">
              <button
                onClick={() => setViewMode('cards')}
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === 'cards'
                    ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs'
                    : 'text-stone-500 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
                title="Grid view"
              >
                <Grid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs'
                    : 'text-stone-500 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
                title="List view"
              >
                <ListIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Filters Row */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-stone-100 dark:border-stone-800 text-xs">
          {/* Date range filter */}
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as any)}
            className="text-xs bg-stone-50 dark:bg-stone-800/60 text-stone-700 dark:text-stone-300 rounded-lg px-2 py-1 border border-stone-200 dark:border-stone-700"
          >
            <option value="all">All Dates</option>
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="year">This Year</option>
          </select>

          {/* Mood Filter */}
          <select
            value={selectedMood}
            onChange={(e) => setSelectedMood(e.target.value as any)}
            className="text-xs bg-stone-50 dark:bg-stone-800/60 text-stone-700 dark:text-stone-300 rounded-lg px-2 py-1 border border-stone-200 dark:border-stone-700"
          >
            <option value="all">All Moods</option>
            {(Object.keys(MOOD_CONFIG) as MoodType[]).map((m) => (
              <option key={m} value={m}>
                {MOOD_CONFIG[m].emoji} {MOOD_CONFIG[m].label}
              </option>
            ))}
          </select>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs bg-stone-50 dark:bg-stone-800/60 text-stone-700 dark:text-stone-300 rounded-lg px-2 py-1 border border-stone-200 dark:border-stone-700"
          >
            <option value="all">All Categories</option>
            {allCategories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Tag Filter */}
          {allTags.length > 0 && (
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="text-xs bg-stone-50 dark:bg-stone-800/60 text-stone-700 dark:text-stone-300 rounded-lg px-2 py-1 border border-stone-200 dark:border-stone-700"
            >
              <option value="all">All Tags</option>
              {allTags.map((t) => (
                <option key={t} value={t}>#{t}</option>
              ))}
            </select>
          )}

          {/* Favorites Toggle button */}
          <button
            onClick={() => setFavoritesOnly(!favoritesOnly)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border transition-colors ${
              favoritesOnly
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-800'
                : 'bg-stone-50 dark:bg-stone-800/60 text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-700'
            }`}
          >
            <Heart className={`w-3 h-3 ${favoritesOnly ? 'fill-current' : ''}`} />
            <span>Favorites</span>
          </button>

          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="text-xs text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 underline ml-auto"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 px-1">
        <span>
          Showing {filteredEntries.length} {filteredEntries.length === 1 ? 'entry' : 'entries'}
        </span>
      </div>

      {/* Entries List or Cards */}
      {filteredEntries.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-dashed border-stone-300 dark:border-stone-800 bg-white/40 dark:bg-stone-900/40 space-y-3">
          <BookOpen className="w-8 h-8 text-stone-400 mx-auto" />
          <h3 className="text-sm font-semibold text-stone-800 dark:text-stone-200">
            No entries found
          </h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            {hasActiveFilters
              ? 'Try relaxing your search terms or clearing your filters.'
              : 'Write your thoughts today to start building your personal sanctuary.'}
          </p>
          {hasActiveFilters ? (
            <button
              onClick={clearAllFilters}
              className="px-4 py-2 text-xs font-medium bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200 rounded-lg hover:opacity-90"
            >
              Reset Filters
            </button>
          ) : (
            <button
              onClick={onNewEntry}
              className="px-4 py-2 text-xs font-medium bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 rounded-lg"
            >
              Write First Entry
            </button>
          )}
        </div>
      ) : viewMode === 'cards' ? (
        /* Card Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEntries.map((entry) => {
            const moodMeta = entry.mood ? MOOD_CONFIG[entry.mood] : null;
            const snippet = entry.content.replace(/<[^>]+>/g, ' ').slice(0, 150);

            return (
              <div
                key={entry.id}
                className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 hover:border-stone-300 dark:hover:border-stone-700 transition-all flex flex-col justify-between space-y-3 shadow-2xs group"
              >
                <div className="space-y-2">
                  {/* Metadata Row: Zero-Pill unboxed text */}
                  <div className="flex items-center justify-between text-xs text-stone-600 dark:text-stone-400">
                    <div className="flex items-center gap-1.5 truncate">
                      <span>{entry.date}</span>
                      {entry.time && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{entry.time}</span>
                        </>
                      )}
                      {moodMeta && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{moodMeta.emoji} {moodMeta.label}</span>
                        </>
                      )}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(entry.id);
                      }}
                      className="text-stone-400 hover:text-rose-500 shrink-0 ml-2"
                      title={entry.isFavorite ? 'Unfavorite' : 'Favorite'}
                    >
                      <Heart className={`w-3.5 h-3.5 ${entry.isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
                    </button>
                  </div>

                  <h3
                    onClick={() => onSelectEntry(entry)}
                    className="text-base font-semibold text-stone-900 dark:text-stone-100 hover:text-amber-700 dark:hover:text-amber-400 cursor-pointer line-clamp-1"
                  >
                    {entry.title || 'Untitled reflection'}
                  </h3>

                  <p
                    onClick={() => onSelectEntry(entry)}
                    className="text-xs text-stone-600 dark:text-stone-400 line-clamp-3 leading-relaxed cursor-pointer"
                  >
                    {snippet || 'No body text.'}
                  </p>
                </div>

                {/* Footer with Category, Word Count, and Actions */}
                <div className="pt-3 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between text-[11px] text-stone-600 dark:text-stone-400">
                  <div className="flex items-center gap-2 truncate">
                    <span className="truncate">{entry.category || 'Journal'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{entry.wordCount || 0} words</span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        exportEntryToPDF(entry);
                      }}
                      className="p-1 text-stone-400 hover:text-emerald-400 rounded"
                      title="Download as PDF"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setEntryToDelete(entry.id)}
                      className="p-1 text-stone-400 hover:text-rose-500 rounded"
                      title="Delete entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onSelectEntry(entry)}
                      className="p-1 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 rounded"
                      title="Open entry"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Compact List View */
        <div className="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 divide-y divide-stone-100 dark:divide-stone-800 overflow-hidden shadow-2xs">
          {filteredEntries.map((entry) => {
            const moodMeta = entry.mood ? MOOD_CONFIG[entry.mood] : null;
            return (
              <div
                key={entry.id}
                onClick={() => onSelectEntry(entry)}
                className="flex items-center justify-between p-4 hover:bg-stone-50 dark:hover:bg-stone-800/50 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-4 min-w-0 pr-4">
                  <div className="text-xs text-stone-600 dark:text-stone-400 font-mono shrink-0 w-24">
                    {entry.date}
                  </div>
                  {moodMeta && (
                    <span className="text-base shrink-0" title={moodMeta.label}>
                      {moodMeta.emoji}
                    </span>
                  )}
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-medium text-stone-900 dark:text-stone-100 truncate group-hover:text-amber-700 dark:group-hover:text-amber-400">
                      {entry.title || 'Untitled reflection'}
                    </h4>
                    <span className="text-[11px] text-stone-600 dark:text-stone-400 truncate hidden sm:inline">
                      {entry.category} · {entry.wordCount || 0} words
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      exportEntryToPDF(entry);
                    }}
                    className="p-1.5 text-stone-400 hover:text-emerald-400 rounded"
                    title="Export as PDF"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(entry.id);
                    }}
                    className="p-1.5 text-stone-400 hover:text-rose-500 rounded"
                  >
                    <Heart className={`w-3.5 h-3.5 ${entry.isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEntryToDelete(entry.id);
                    }}
                    className="p-1.5 text-stone-400 hover:text-rose-500 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {entryToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-6 shadow-xl space-y-4">
            <h3 className="text-base font-semibold text-stone-900 dark:text-stone-100">
              Delete this entry permanently?
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
              This entry will be wiped from your local device storage.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setEntryToDelete(null)}
                className="px-3 py-1.5 text-xs font-medium text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  const id = entryToDelete;
                  setEntryToDelete(null);
                  await onDeleteEntry(id);
                }}
                className="px-3.5 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
