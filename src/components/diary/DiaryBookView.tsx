import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Bookmark,
  Calendar,
  Clock,
  Sparkles,
  List,
  Sliders,
  Check,
  CheckCircle2,
  FastForward,
  Heart,
  Palette,
  Share2,
  FileText,
  Printer
} from 'lucide-react';
import { JournalEntry, DiaryBookSettings, MOOD_CONFIG, DayTask } from '../../types/journal';
import { exportDiaryBookToPDF } from '../../utils/pdfExport';

interface DiaryBookViewProps {
  entries: JournalEntry[];
  diarySettings: DiaryBookSettings;
  onUpdateDiarySettings: (settings: DiaryBookSettings) => Promise<void>;
  onSelectEntryForEdit: (entry: JournalEntry) => void;
  onNavigateTab: (tab: any) => void;
}

export const DiaryBookView: React.FC<DiaryBookViewProps> = ({
  entries,
  diarySettings,
  onUpdateDiarySettings,
  onSelectEntryForEdit,
  onNavigateTab,
}) => {
  // Sort strictly in CHRONOLOGICAL ORDER so that the FIRST journal is on PAGE 1
  const chronologicalEntries = useMemo(() => {
    return [...entries].sort((a, b) => {
      return (
        new Date(a.date + 'T' + (a.time || '00:00')).getTime() -
        new Date(b.date + 'T' + (b.time || '00:00')).getTime()
      );
    });
  }, [entries]);

  // Page index: 0 = Cover, 1 = Table of Contents, 2 = First Journal (Entry #1 / Day 1), 3 = Entry #2, etc.
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState<boolean>(false);
  const [showTocDrawer, setShowTocDrawer] = useState<boolean>(false);

  // Local draft settings for customizing diary name, subtitle, author
  const [draftTitle, setDraftTitle] = useState(diarySettings.title || 'Meri Diary & Life Journey');
  const [draftSubtitle, setDraftSubtitle] = useState(
    diarySettings.subtitle || 'Personal Reflections, Tasks & Milestones'
  );
  const [draftAuthor, setDraftAuthor] = useState(diarySettings.authorName || 'Harshit');
  const [draftTheme, setDraftTheme] = useState<DiaryBookSettings['coverStyle']>(
    diarySettings.coverStyle || 'emerald'
  );
  const [isSavedNotice, setIsSavedNotice] = useState(false);

  const totalDiaryPages = chronologicalEntries.length + 2; // Cover (0) + TOC (1) + N entries (2 to N+1)

  const handleSaveDiarySettings = async () => {
    const updated: DiaryBookSettings = {
      ...diarySettings,
      title: draftTitle.trim() || 'Meri Diary',
      subtitle: draftSubtitle.trim(),
      authorName: draftAuthor.trim() || 'Harshit',
      coverStyle: draftTheme,
    };
    await onUpdateDiarySettings(updated);
    setIsSavedNotice(true);
    setTimeout(() => {
      setIsSavedNotice(false);
      setShowSettingsDrawer(false);
    }, 800);
  };

  const handleDownloadPDF = () => {
    exportDiaryBookToPDF(chronologicalEntries, {
      title: draftTitle,
      subtitle: draftSubtitle,
      authorName: draftAuthor,
      coverStyle: draftTheme,
    });
  };

  const handleExportHTMLArchive = () => {
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${draftTitle} — Complete Offline Diary</title>
  <style>
    body { font-family: Georgia, serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.6; color: #222; background: #faf9f6; }
    h1 { color: #065f46; font-size: 2.2rem; margin-bottom: 4px; }
    .subtitle { color: #555; font-style: italic; margin-bottom: 24px; }
    .entry-card { background: #fff; padding: 28px; margin-bottom: 30px; border-radius: 12px; border: 1px solid #e5e0d8; box-shadow: 0 2px 8px rgba(0,0,0,0.04); page-break-after: always; }
    .entry-header { border-bottom: 1px solid #eee; padding-bottom: 12px; margin-bottom: 16px; }
    .entry-date { font-weight: bold; color: #047857; }
    .entry-title { font-size: 1.4rem; font-weight: bold; margin: 6px 0; color: #111; }
    .entry-meta { font-size: 0.85rem; color: #777; }
    .tasks-box { background: #f0fdf4; border: 1px solid #bbf7d0; padding: 12px; border-radius: 8px; margin: 16px 0; font-size: 0.9rem; }
    .gratitude-box { background: #fefce8; border: 1px solid #fef08a; padding: 12px; border-radius: 8px; margin: 16px 0; font-size: 0.9rem; }
  </style>
</head>
<body>
  <div style="text-align: center; margin-bottom: 50px;">
    <h1>${draftTitle}</h1>
    <div class="subtitle">${draftSubtitle}</div>
    <p>Written by <strong>${draftAuthor}</strong> • ${chronologicalEntries.length} Total Daily Chronicles</p>
    <p style="font-size: 0.85rem; color: #888;">Exported from MyJournal Offline Diary System</p>
  </div>
  ${chronologicalEntries
    .map(
      (e, idx) => `
    <div class="entry-card">
      <div class="entry-header">
        <div class="entry-date">Day ${idx + 1} — ${e.date}${e.time ? ` (${e.time})` : ''}</div>
        <div class="entry-title">${e.title || 'Untitled Reflection'}</div>
        <div class="entry-meta">Mood: ${e.mood || 'Reflective'} | Category: ${e.category || 'Personal'} | ${e.wordCount || 0} words</div>
      </div>
      <div class="entry-content">${e.content || ''}</div>
      ${
        e.tasks && e.tasks.length > 0
          ? `<div class="tasks-box"><strong>Daily Tasks & Time Tracked:</strong><ul>${e.tasks
              .map(
                (t) =>
                  `<li>[${t.isCompleted || t.status === 'completed' ? 'Done' : 'Pending'}] ${t.title} (${Math.round(
                    (t.durationSeconds || 0) / 60
                  )} mins)</li>`
              )
              .join('')}</ul></div>`
          : ''
      }
      ${
        e.gratitudeNotes && e.gratitudeNotes.length > 0
          ? `<div class="gratitude-box"><strong>Gratitude & Blessings:</strong><ul>${e.gratitudeNotes
              .map((g) => `<li>${g}</li>`)
              .join('')}</ul></div>`
          : ''
      }
      <div style="text-align: right; font-size: 0.8rem; color: #aaa; margin-top: 15px;">Page ${idx + 1} of ${
        chronologicalEntries.length
      }</div>
    </div>`
    )
    .join('')}
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
    const filename = `${draftTitle.replace(/[^a-z0-9]/gi, '_')}-Offline-Diary.html`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrevPage = () => {
    setCurrentPage((p) => Math.max(0, p - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((p) => Math.min(totalDiaryPages - 1, p + 1));
  };

  // Keyboard navigation
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handlePrevPage();
      if (e.key === 'ArrowRight') handleNextPage();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [totalDiaryPages]);

  const currentEntry: JournalEntry | null =
    currentPage >= 2 ? chronologicalEntries[currentPage - 2] : null;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20 animate-fade-in text-stone-200">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#142226] border border-[#1f343a]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-serif font-bold tracking-tight text-white flex items-center gap-2">
              <span>{draftTitle}</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-sans font-medium">
                {chronologicalEntries.length} Days Chronicle
              </span>
            </h1>
            <p className="text-xs text-stone-400">
              All daily journals compiled into an authentic Diary Book (Page 1 = First journal written)
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Name & Customise Diary Button */}
          <button
            onClick={() => setShowSettingsDrawer((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-stone-300 hover:text-white bg-[#0e181b] hover:bg-[#18282c] border border-[#233a41] rounded-xl transition-colors"
            title="Name your diary and pick cover style"
          >
            <Palette className="w-4 h-4 text-emerald-400" />
            <span>Name & Customize Diary</span>
          </button>

          {/* Table of Contents Button */}
          <button
            onClick={() => setShowTocDrawer((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-stone-300 hover:text-white bg-[#0e181b] hover:bg-[#18282c] border border-[#233a41] rounded-xl transition-colors"
            title="Table of Contents index"
          >
            <List className="w-4 h-4 text-emerald-400" />
            <span>Contents ({chronologicalEntries.length})</span>
          </button>

          {/* Download Complete PDF Book Button */}
          <button
            onClick={handleDownloadPDF}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-all shadow-sm active:scale-95"
            title="Download multi-page Diary PDF with cover and table of contents"
          >
            <Download className="w-4 h-4" />
            <span>Download Diary PDF</span>
          </button>

          {/* HTML Book archive */}
          <button
            onClick={handleExportHTMLArchive}
            className="p-2 text-stone-400 hover:text-white bg-[#0e181b] hover:bg-[#18282c] border border-[#233a41] rounded-xl transition-colors"
            title="Export Standalone Offline HTML Diary"
          >
            <FileText className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Customize Diary Drawer (Modal / Accordion) */}
      {showSettingsDrawer && (
        <div className="p-5 rounded-2xl bg-[#0f191c] border border-[#233a41] space-y-4 animate-fade-in shadow-lg">
          <div className="flex items-center justify-between pb-2 border-b border-[#1f343a]">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Palette className="w-4 h-4 text-emerald-400" />
              <span>Customize Diary Name & Cover Styling</span>
            </h2>
            <button
              onClick={() => setShowSettingsDrawer(false)}
              className="text-xs text-stone-400 hover:text-white"
            >
              ✕ Close
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Diary Title */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-300">Diary Name / Title:</label>
              <input
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder="e.g. Meri Diary 2026 / My Life Chronicles"
                className="w-full px-3 py-2 rounded-xl bg-[#142226] border border-[#233a41] text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Subtitle */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-300">Subtitle / Tagline:</label>
              <input
                type="text"
                value={draftSubtitle}
                onChange={(e) => setDraftSubtitle(e.target.value)}
                placeholder="e.g. Better Thoughts. Brighter Days."
                className="w-full px-3 py-2 rounded-xl bg-[#142226] border border-[#233a41] text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Author */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-300">Author Name:</label>
              <input
                type="text"
                value={draftAuthor}
                onChange={(e) => setDraftAuthor(e.target.value)}
                placeholder="e.g. Harshit"
                className="w-full px-3 py-2 rounded-xl bg-[#142226] border border-[#233a41] text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Cover Style Picker */}
          <div className="space-y-2 pt-1">
            <label className="text-xs font-semibold text-stone-300">Cover Style Theme:</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: 'emerald', label: '🌿 Emerald Green (Default)', bg: 'bg-[#0f2428] border-emerald-500' },
                { id: 'leather', label: '🪵 Vintage Leather', bg: 'bg-[#2b1810] border-amber-600' },
                { id: 'midnight', label: '🌌 Midnight Black', bg: 'bg-[#111827] border-indigo-500' },
                { id: 'minimal', label: '📜 Royal Burgundy', bg: 'bg-[#2b1019] border-rose-600' },
              ].map((style) => (
                <button
                  key={style.id}
                  onClick={() => setDraftTheme(style.id as any)}
                  className={`p-3 rounded-xl border text-left transition-all ${style.bg} ${
                    draftTheme === style.id ? 'ring-2 ring-emerald-400' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <p className="text-xs font-semibold text-white">{style.label}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            {isSavedNotice ? (
              <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
                <Check className="w-4 h-4" /> Diary Name & Settings Saved!
              </span>
            ) : (
              <span className="text-[11px] text-stone-400">
                Changes will persist offline on this device.
              </span>
            )}
            <button
              onClick={handleSaveDiarySettings}
              className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-sm"
            >
              Save Diary Name
            </button>
          </div>
        </div>
      )}

      {/* 3. Table of Contents Drawer */}
      {showTocDrawer && (
        <div className="p-5 rounded-2xl bg-[#0f191c] border border-[#233a41] space-y-3 animate-fade-in shadow-xl max-h-80 overflow-y-auto">
          <div className="flex items-center justify-between pb-2 border-b border-[#1f343a]">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <List className="w-4 h-4 text-emerald-400" />
              <span>Diary Table of Contents (Oldest to Newest)</span>
            </h2>
            <button
              onClick={() => setShowTocDrawer(false)}
              className="text-xs text-stone-400 hover:text-white"
            >
              ✕ Close
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              onClick={() => {
                setCurrentPage(0);
                setShowTocDrawer(false);
              }}
              className="p-2.5 rounded-lg bg-[#142226] hover:bg-[#1b2d33] border border-[#1f343a] text-left flex items-center justify-between"
            >
              <span className="text-xs font-semibold text-emerald-400">📖 Deluxe Book Cover</span>
              <span className="text-[10px] text-stone-400">Cover</span>
            </button>

            {chronologicalEntries.map((e, idx) => {
              const pageNum = idx + 1; // Page 1 is entry 0
              return (
                <button
                  key={e.id}
                  onClick={() => {
                    setCurrentPage(idx + 2);
                    setShowTocDrawer(false);
                  }}
                  className={`p-2.5 rounded-lg border text-left flex items-center justify-between transition-colors ${
                    currentPage === idx + 2
                      ? 'bg-emerald-950/70 border-emerald-500 text-white'
                      : 'bg-[#142226] hover:bg-[#1b2d33] border-[#1f343a] text-stone-300'
                  }`}
                >
                  <div className="truncate pr-2">
                    <span className="text-[11px] font-bold text-emerald-400 mr-2">
                      Page {pageNum}:
                    </span>
                    <span className="text-xs font-medium text-white">
                      {e.title || 'Untitled'}
                    </span>
                    <span className="text-[10px] text-stone-400 ml-2">({e.date})</span>
                  </div>
                  <span className="text-[10px] text-stone-400 shrink-0">Day {pageNum}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Realistic Diary Reader Book Stage */}
      <div className="relative min-h-[580px] rounded-3xl bg-[#091114] p-3 sm:p-8 border border-[#1f343a] shadow-2xl flex flex-col items-center justify-between overflow-hidden">
        {/* Subtle book gutter shadow in center */}
        <div className="absolute inset-y-0 left-1/2 w-8 -translate-x-1/2 pointer-events-none bg-gradient-to-r from-black/20 via-black/40 to-black/20 hidden sm:block" />

        {/* --- PAGE 0: DELUXE BOOK COVER --- */}
        {currentPage === 0 && (
          <div className="w-full max-w-xl mx-auto my-auto p-8 sm:p-12 rounded-2xl bg-gradient-to-br from-[#12282d] via-[#0d1e22] to-[#071113] border-4 border-[#163840] shadow-2xl text-center space-y-6 relative overflow-hidden">
            {/* Gold/Emerald Border Trim */}
            <div className="absolute inset-3 border border-emerald-500/30 rounded-xl pointer-events-none" />

            <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-inner">
              <Bookmark className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <span className="text-[11px] uppercase tracking-widest text-emerald-400 font-bold">
                Private & Personal Edition
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight drop-shadow-md">
                {draftTitle}
              </h2>
              <p className="text-sm font-serif italic text-emerald-200/80 max-w-md mx-auto">
                {draftSubtitle}
              </p>
            </div>

            <div className="w-24 h-0.5 bg-gradient-to-r from-transparent via-emerald-500/60 to-transparent mx-auto my-4" />

            <div className="space-y-1 text-xs text-stone-300">
              <p className="font-semibold text-stone-200">Written by {draftAuthor}</p>
              {chronologicalEntries.length > 0 && (
                <p className="text-stone-400 text-[11px]">
                  Chronicles from {chronologicalEntries[0].date} to{' '}
                  {chronologicalEntries[chronologicalEntries.length - 1].date}
                </p>
              )}
              <p className="text-emerald-400/90 font-medium text-[11px] pt-1">
                {chronologicalEntries.length} Total Daily Entries • Saved 100% Offline
              </p>
            </div>

            <div className="pt-4">
              <button
                onClick={() => setCurrentPage(2)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg hover:shadow-emerald-900/40 transition-all active:scale-95"
              >
                <span>Open First Journal (Page 1)</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* --- PAGE 1: TABLE OF CONTENTS --- */}
        {currentPage === 1 && (
          <div className="w-full max-w-2xl mx-auto my-auto p-6 sm:p-10 rounded-2xl bg-[#122024] border border-[#233a41] space-y-6">
            <div className="text-center pb-4 border-b border-[#1f343a]">
              <h2 className="text-2xl font-serif font-bold text-white">Table of Contents</h2>
              <p className="text-xs text-stone-400 mt-1">
                {draftTitle} — Chronological Index of all {chronologicalEntries.length} Daily Reflections
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
              {chronologicalEntries.map((e, idx) => {
                const pageNum = idx + 1;
                return (
                  <button
                    key={e.id}
                    onClick={() => setCurrentPage(idx + 2)}
                    className="p-2.5 rounded-xl bg-[#0b1315] hover:bg-[#16272c] border border-[#1f343a] text-left flex items-center justify-between group transition-colors"
                  >
                    <div className="truncate pr-2">
                      <span className="text-xs font-bold text-emerald-400 mr-2">Page {pageNum}:</span>
                      <span className="text-xs font-medium text-stone-200 group-hover:text-white">
                        {e.title || 'Untitled'}
                      </span>
                    </div>
                    <span className="text-[10px] text-stone-400 shrink-0">{e.date}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-[#1f343a] text-xs text-stone-400">
              <button onClick={() => setCurrentPage(0)} className="hover:text-emerald-400">
                ← Book Cover
              </button>
              <span>Click any date to jump directly to that page</span>
              <button onClick={() => setCurrentPage(2)} className="hover:text-emerald-400">
                Page 1 →
              </button>
            </div>
          </div>
        )}

        {/* --- PAGES 2+: INDIVIDUAL DIARY PAGES (Page 1 to N) --- */}
        {currentPage >= 2 && currentEntry && (
          <div className="w-full max-w-3xl mx-auto my-auto p-6 sm:p-10 rounded-2xl bg-[#122024] border border-[#233a41] space-y-6 shadow-xl relative animate-fade-in">
            {/* Header ribbon */}
            <div className="flex items-center justify-between pb-3 border-b border-[#1f343a]">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-bold text-xs">
                  Page {currentPage - 1} of {chronologicalEntries.length}
                </span>
                <span className="text-xs text-stone-400 hidden sm:inline">• {draftTitle}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onSelectEntryForEdit(currentEntry)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:text-white bg-[#0e181b] hover:bg-[#18282c] border border-[#233a41] rounded-lg transition-colors"
                  title="Open this entry in the Journal Editor"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Entry</span>
                </button>
              </div>
            </div>

            {/* Date, Day, Time & Mood Pill */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>
                    {new Date(currentEntry.date + 'T12:00:00').toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                  {currentEntry.time && (
                    <span className="text-stone-400 font-normal">at {currentEntry.time}</span>
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {currentEntry.mood && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[11px] text-emerald-300 font-medium">
                    {MOOD_CONFIG[currentEntry.mood]?.label || currentEntry.mood}
                  </span>
                )}
                {currentEntry.category && (
                  <span className="px-2 py-0.5 rounded-full bg-stone-800 border border-stone-700 text-[11px] text-stone-300">
                    {currentEntry.category}
                  </span>
                )}
                {currentEntry.weather && (
                  <span className="px-2 py-0.5 rounded-full bg-stone-800 border border-stone-700 text-[11px] text-stone-300">
                    {currentEntry.weather}
                  </span>
                )}
              </div>
            </div>

            {/* Entry Title */}
            <div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
                {currentEntry.title || `Day ${currentPage - 1} Reflection`}
              </h2>
            </div>

            {/* Reflection Content */}
            <div className="prose prose-invert max-w-none text-stone-200 font-serif leading-relaxed text-sm sm:text-base border-t border-b border-[#1f343a]/60 py-4">
              <div
                dangerouslySetInnerHTML={{
                  __html: currentEntry.content || '<p class="italic text-stone-400">(No written reflection)</p>',
                }}
              />
            </div>

            {/* Daily Tasks & Time logged section */}
            {currentEntry.tasks && currentEntry.tasks.length > 0 && (
              <div className="p-4 rounded-xl bg-[#0b1315] border border-[#1f343a] space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Daily Tasks & Time Tracked for this Day</span>
                  </div>
                  <span className="text-[10px] text-stone-400">
                    Total:{' '}
                    {Math.round(
                      currentEntry.tasks.reduce((sum, t) => sum + (t.durationSeconds || 0), 0) / 60
                    )}{' '}
                    mins
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {currentEntry.tasks.map((task) => {
                    const isDone = task.isCompleted || task.status === 'completed';
                    const isPostponed = task.status === 'postponed';
                    const mins = Math.round((task.durationSeconds || 0) / 60);

                    return (
                      <div
                        key={task.id}
                        className={`p-2.5 rounded-lg border text-xs flex items-center justify-between ${
                          isDone
                            ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
                            : isPostponed
                            ? 'bg-amber-950/20 border-amber-500/30 text-amber-200'
                            : 'bg-[#121f23] border-[#223940] text-stone-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          {isDone ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : isPostponed ? (
                            <FastForward className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          ) : (
                            <div className="w-3 h-3 rounded-full border border-stone-500 shrink-0" />
                          )}
                          <span className={`truncate ${isDone ? 'line-through text-stone-400' : ''}`}>
                            {task.title}
                          </span>
                        </div>
                        <span className="text-[10px] opacity-75 shrink-0 ml-2 font-mono">
                          {mins}m
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Gratitude Notes & Lessons if any */}
            {currentEntry.gratitudeNotes && currentEntry.gratitudeNotes.length > 0 && (
              <div className="p-3.5 rounded-xl bg-[#0b1315] border border-[#1f343a] space-y-1.5">
                <p className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-400" />
                  <span>Gratitude & Daily Wins:</span>
                </p>
                <ul className="list-disc list-inside text-xs text-stone-300 space-y-1">
                  {currentEntry.gratitudeNotes.map((g, i) => (
                    <li key={i}>{g}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Footer Page Number */}
            <div className="text-center pt-2 text-[11px] text-stone-500 border-t border-[#1f343a]">
              <span>
                {draftTitle} • Page {currentPage - 1} of {chronologicalEntries.length}
              </span>
            </div>
          </div>
        )}

        {/* 5. Book Navigation Controls Bar */}
        <div className="w-full max-w-xl mx-auto mt-6 flex items-center justify-between p-3 rounded-2xl bg-[#142226] border border-[#1f343a] shadow-lg">
          <button
            onClick={handlePrevPage}
            disabled={currentPage === 0}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium transition-all ${
              currentPage === 0
                ? 'opacity-40 text-stone-500 cursor-not-allowed'
                : 'bg-[#0b1315] hover:bg-[#1a2d33] text-stone-200'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          {/* Page Slider / Selector */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-stone-400 text-[11px]">
              {currentPage === 0
                ? 'Cover'
                : currentPage === 1
                ? 'Contents'
                : `Page ${currentPage - 1} of ${chronologicalEntries.length}`}
            </span>
            <input
              type="range"
              min={0}
              max={totalDiaryPages - 1}
              value={currentPage}
              onChange={(e) => setCurrentPage(parseInt(e.target.value, 10))}
              className="w-24 sm:w-36 accent-emerald-500 cursor-pointer"
            />
          </div>

          <button
            onClick={handleNextPage}
            disabled={currentPage === totalDiaryPages - 1}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium transition-all ${
              currentPage === totalDiaryPages - 1
                ? 'opacity-40 text-stone-500 cursor-not-allowed'
                : 'bg-emerald-700/80 hover:bg-emerald-600 text-white shadow-sm'
            }`}
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
