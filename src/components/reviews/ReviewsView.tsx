import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Calendar,
  BookOpen,
  TrendingUp,
  Award,
  Heart,
  Save,
  Check,
  ChevronRight,
  Info,
  ShieldCheck
} from 'lucide-react';
import { JournalEntry, PeriodicReview, UserSettings } from '../../types/journal';
import { generateAlgorithmicSummary, generateGeminiReviewSummary, ReviewSynthesis } from '../../services/aiReview';

interface ReviewsViewProps {
  entries: JournalEntry[];
  reviews: PeriodicReview[];
  onSaveReview: (review: PeriodicReview) => Promise<void>;
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => Promise<void>;
}

export const ReviewsView: React.FC<ReviewsViewProps> = ({
  entries,
  reviews,
  onSaveReview,
  settings,
  onUpdateSettings,
}) => {
  const [periodType, setPeriodType] = useState<'weekly' | 'monthly'>('weekly');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeSynthesis, setActiveSynthesis] = useState<ReviewSynthesis | null>(null);
  const [highlightsInput, setHighlightsInput] = useState('');
  const [lessonsInput, setLessonsInput] = useState('');
  const [intentionsInput, setIntentionsInput] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Compute period dates
  const { periodStart, periodEnd, periodName, periodEntries } = useMemo(() => {
    const end = new Date();
    const start = new Date();
    if (periodType === 'weekly') {
      start.setDate(end.getDate() - 7);
    } else {
      start.setDate(end.getDate() - 30);
    }

    const startStr = start.toISOString().split('T')[0];
    const endStr = end.toISOString().split('T')[0];
    const pEntries = entries.filter(e => e.date >= startStr && e.date <= endStr);
    const pName = periodType === 'weekly' ? 'Past 7 Days' : 'Past 30 Days';

    return {
      periodStart: startStr,
      periodEnd: endStr,
      periodName: pName,
      periodEntries: pEntries,
    };
  }, [periodType, entries]);

  const totalWords = periodEntries.reduce((acc, e) => acc + (e.wordCount || 0), 0);

  // Generate Review (offline algorithmic by default, or AI if user consented)
  const handleGenerateReview = async (useAI: boolean) => {
    setIsGenerating(true);
    try {
      let result: ReviewSynthesis;
      if (useAI && settings.aiReflectionConsent) {
        result = await generateGeminiReviewSummary(periodEntries, periodName);
      } else {
        result = generateAlgorithmicSummary(periodEntries, periodName);
      }
      setActiveSynthesis(result);

      // Pre-fill fields
      const accomplishments = periodEntries
        .map(e => e.accomplishments)
        .filter(Boolean)
        .join('. ');
      const lessons = periodEntries
        .map(e => e.lessonsLearned)
        .filter(Boolean)
        .join('. ');

      setHighlightsInput(accomplishments || result.summary);
      setLessonsInput(lessons || (result.keyThemes.length > 0 ? `Themes: ${result.keyThemes.join(', ')}` : ''));
      setIntentionsInput(result.encouragement || '');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveCompletedReview = async () => {
    const newRev: PeriodicReview = {
      id: `rev-${Date.now()}`,
      type: periodType,
      periodTitle: `${periodName} Reflection (${periodStart} to ${periodEnd})`,
      periodStart,
      periodEnd,
      createdAt: new Date().toISOString(),
      highlights: highlightsInput,
      challenges: '',
      lessons: lessonsInput,
      nextIntentions: intentionsInput,
      aiSummary: activeSynthesis?.summary || null,
      entryIds: periodEntries.map(e => e.id),
    };

    await onSaveReview(newRev);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-serif font-bold tracking-tight text-stone-900 dark:text-stone-100">
          Weekly & Monthly Reviews
        </h1>
        <p className="text-xs text-stone-500 dark:text-stone-400">
          Pause and look back at your journey over the past week or month
        </p>
      </div>

      {/* Period Selection & Generation Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 shadow-2xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100 dark:border-stone-800">
          <div>
            <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
              Select Review Horizon
            </h2>
            <p className="text-xs text-stone-500">
              Reflect on {periodName} ({periodStart} — {periodEnd})
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-lg">
            <button
              onClick={() => { setPeriodType('weekly'); setActiveSynthesis(null); }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                periodType === 'weekly'
                  ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
              }`}
            >
              Past 7 Days
            </button>
            <button
              onClick={() => { setPeriodType('monthly'); setActiveSynthesis(null); }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                periodType === 'monthly'
                  ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
              }`}
            >
              Past 30 Days
            </button>
          </div>
        </div>

        {/* Period stats overview */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200/60 dark:border-stone-700/60 space-y-1">
            <span className="text-xs text-stone-500">Entries in Horizon</span>
            <div className="text-xl font-bold tracking-tight text-stone-900 dark:text-stone-100 tabular-nums">
              {periodEntries.length}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200/60 dark:border-stone-700/60 space-y-1">
            <span className="text-xs text-stone-500">Words Written</span>
            <div className="text-xl font-bold tracking-tight text-stone-900 dark:text-stone-100 tabular-nums">
              {totalWords.toLocaleString()}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200/60 dark:border-stone-700/60 space-y-1 col-span-2 sm:col-span-1">
            <span className="text-xs text-stone-500">Gratitude Captured</span>
            <div className="text-xl font-bold tracking-tight text-stone-900 dark:text-stone-100 tabular-nums">
              {periodEntries.flatMap(e => e.gratitudeNotes || []).filter(g => g.trim().length > 0).length}
            </div>
          </div>
        </div>

        {/* Generate Actions */}
        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => handleGenerateReview(false)}
              disabled={isGenerating}
              className="px-4 py-2 text-xs font-medium bg-stone-900 text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-200 rounded-lg shadow-2xs transition-colors disabled:opacity-50"
            >
              {isGenerating ? 'Synthesizing...' : 'Generate Offline Summary'}
            </button>

            {/* Optional AI reflection button */}
            <button
              onClick={() => {
                if (!settings.aiReflectionConsent) {
                  const agree = confirm('To use Gemini reflection assistance, brief excerpts (titles and topics) will be sent securely to Google AI. Do you consent?');
                  if (agree) {
                    onUpdateSettings({ ...settings, aiReflectionConsent: true });
                    handleGenerateReview(true);
                  }
                } else {
                  handleGenerateReview(true);
                }
              }}
              disabled={isGenerating}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/60 transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Generate AI Gentle Reflection (Optional)</span>
            </button>
          </div>

          <p className="text-[11px] text-stone-400">
            Offline Summary runs 100% locally with zero network calls. AI reflection is optional and requires your explicit approval.
          </p>
        </div>

        {/* Active Synthesis Display */}
        {activeSynthesis && (
          <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>{activeSynthesis.source === 'ai' ? 'Gemini Reflection' : 'Local Algorithmic Reflection'}</span>
              </span>
              <span className="text-[10px] text-stone-400 font-mono">
                {activeSynthesis.source === 'ai' ? 'AI Assisted' : 'Zero Network'}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-stone-800 dark:text-stone-200 leading-relaxed font-serif italic">
              "{activeSynthesis.summary}"
            </p>

            {activeSynthesis.gratitudeHighlights.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                  Notable Gratitude Highlights:
                </span>
                <ul className="list-disc list-inside text-xs text-stone-600 dark:text-stone-400 space-y-0.5">
                  {activeSynthesis.gratitudeHighlights.map((gh, idx) => (
                    <li key={idx}>{gh}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Editable Reflection Form to Save */}
            <div className="space-y-3 pt-3 border-t border-stone-200 dark:border-stone-700">
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                  Highlights & Accomplishments
                </label>
                <textarea
                  rows={2}
                  value={highlightsInput}
                  onChange={(e) => setHighlightsInput(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                  Lessons Learned
                </label>
                <textarea
                  rows={2}
                  value={lessonsInput}
                  onChange={(e) => setLessonsInput(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                  Mindset for the Next Period
                </label>
                <input
                  type="text"
                  value={intentionsInput}
                  onChange={(e) => setIntentionsInput(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-stone-500">
                  Save this reflection to your review archive
                </span>
                <button
                  onClick={handleSaveCompletedReview}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-200 rounded-lg shadow-2xs"
                >
                  {savedSuccess ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Saved to Archive</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Review</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Past Saved Reviews Archive */}
      <div className="space-y-4">
        <h2 className="text-lg font-serif font-bold tracking-tight text-stone-900 dark:text-stone-100">
          Saved Review History
        </h2>

        {reviews.length === 0 ? (
          <p className="text-xs text-stone-400 p-6 text-center border border-dashed border-stone-200 dark:border-stone-800 rounded-xl">
            No past periodic reviews saved yet. Generate one above to begin your review archive.
          </p>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 shadow-2xs space-y-2"
              >
                <div className="flex items-center justify-between text-xs text-stone-600 dark:text-stone-400">
                  <span className="font-semibold text-stone-900 dark:text-stone-100">
                    {rev.periodTitle}
                  </span>
                  <span>{new Date(rev.createdAt).toLocaleDateString()}</span>
                </div>

                {rev.aiSummary && (
                  <p className="text-xs italic text-stone-600 dark:text-stone-400 leading-relaxed">
                    "{rev.aiSummary}"
                  </p>
                )}

                {rev.highlights && (
                  <div className="text-xs text-stone-700 dark:text-stone-300">
                    <span className="font-medium text-stone-800 dark:text-stone-200">Highlights: </span>
                    {rev.highlights}
                  </div>
                )}

                {rev.lessons && (
                  <div className="text-xs text-stone-700 dark:text-stone-300">
                    <span className="font-medium text-stone-800 dark:text-stone-200">Lessons: </span>
                    {rev.lessons}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
