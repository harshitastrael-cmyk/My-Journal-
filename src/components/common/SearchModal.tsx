import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Calendar, Tag, Heart } from 'lucide-react';
import { JournalEntry, MOOD_CONFIG } from '../../types/journal';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  entries: JournalEntry[];
  onSelectEntry: (entry: JournalEntry) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  entries,
  onSelectEntry,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  // Keyboard shortcut Esc
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const results = q
    ? entries.filter(e => {
        const titleMatch = e.title?.toLowerCase().includes(q);
        const contentMatch = e.content?.toLowerCase().includes(q);
        const tagMatch = e.tags?.some(t => t.toLowerCase().includes(q));
        const gratitudeMatch = e.gratitudeNotes?.some(g => g.toLowerCase().includes(q));
        return titleMatch || contentMatch || tagMatch || gratitudeMatch;
      }).slice(0, 8)
    : entries.slice(0, 5);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-2xl overflow-hidden flex flex-col text-stone-900 dark:text-stone-100">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-stone-100 dark:border-stone-800">
          <Search className="w-4 h-4 text-stone-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search all journal reflections, memories, gratitude..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full text-sm bg-transparent placeholder:text-stone-400 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800 p-2">
          {results.length === 0 ? (
            <div className="py-8 text-center text-xs text-stone-400">
              No matching entries found for "{query}".
            </div>
          ) : (
            results.map((entry) => {
              const moodMeta = entry.mood ? MOOD_CONFIG[entry.mood] : null;
              const snippet = entry.content.replace(/<[^>]+>/g, ' ').slice(0, 90);

              return (
                <button
                  key={entry.id}
                  onClick={() => {
                    onSelectEntry(entry);
                    onClose();
                  }}
                  className="w-full text-left p-3 rounded-xl hover:bg-stone-50 dark:hover:bg-stone-800/60 transition-colors flex items-start justify-between gap-3 group"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 text-[11px] text-stone-600 dark:text-stone-400">
                      <span>{entry.date}</span>
                      {moodMeta && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{moodMeta.emoji} {moodMeta.label}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{entry.category || 'Journal'}</span>
                    </div>

                    <h4 className="text-xs sm:text-sm font-semibold text-stone-900 dark:text-stone-100 group-hover:text-amber-700 dark:group-hover:text-amber-400 truncate">
                      {entry.title || 'Untitled reflection'}
                    </h4>

                    <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-1">
                      {snippet}
                    </p>
                  </div>

                  <span className="text-[10px] text-stone-600 dark:text-stone-400 font-mono shrink-0">
                    {entry.wordCount || 0}w
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-2 bg-stone-50 dark:bg-stone-950 border-t border-stone-100 dark:border-stone-800 text-[11px] text-stone-400 flex items-center justify-between">
          <span>Search in titles, bodies, gratitude notes, and tags</span>
          <kbd className="text-[10px] px-1.5 py-0.5 rounded border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900">ESC to close</kbd>
        </div>
      </div>
    </div>
  );
};
