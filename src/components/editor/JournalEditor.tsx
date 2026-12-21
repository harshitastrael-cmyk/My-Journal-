import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Save,
  Check,
  AlertCircle,
  Clock,
  Heart,
  Trash2,
  Copy,
  Download,
  Printer,
  ChevronLeft,
  ChevronRight,
  Bold,
  Italic,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Quote,
  Minus,
  Sparkles,
  Tag,
  Mic,
  Square,
  Volume2,
  Image as ImageIcon,
  X,
  Plus,
  HelpCircle,
  Calendar,
  Layers,
  Play
} from 'lucide-react';

import {
  JournalEntry,
  MoodType,
  MOOD_CONFIG,
  COMMON_EMOTIONS,
  DEFAULT_CATEGORIES,
  ReflectionPrompt,
  DayTask
} from '../../types/journal';
import { getWordCount, getCharacterCount } from '../../utils/journalStats';
import { VoiceRecorder } from '../../utils/audioRecorder';
import { exportEntryToPDF } from '../../utils/pdfExport';
import {
  formatDurationHuman,
  formatTimeDigital,
  getCategoryMeta,
  playChime
} from '../../utils/timerUtils';

interface JournalEditorProps {
  entry: JournalEntry;
  onSave: (entry: JournalEntry) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onDuplicate: (entry: JournalEntry) => void;
  onBack: () => void;
  onNavigatePrev?: () => void;
  onNavigateNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
  editorFont: 'serif' | 'sans';
  tasks?: DayTask[];
  onSaveTask?: (task: DayTask) => Promise<void>;
  activeTimerTaskId?: string | null;
  setActiveTimerTaskId?: (id: string | null) => void;
  isTimerRunning?: boolean;
  setIsTimerRunning?: (running: boolean) => void;
  activeTimerSeconds?: number;
}

export const JournalEditor: React.FC<JournalEditorProps> = ({
  entry,
  onSave,
  onDelete,
  onDuplicate,
  onBack,
  onNavigatePrev,
  onNavigateNext,
  hasPrev,
  hasNext,
  editorFont,
  tasks = [],
  onSaveTask,
  activeTimerTaskId = null,
  setActiveTimerTaskId,
  isTimerRunning = false,
  setIsTimerRunning,
  activeTimerSeconds = 0,
}) => {
  // Form state
  const [title, setTitle] = useState(entry.title);
  const [content, setContent] = useState(entry.content);
  const [date, setDate] = useState(entry.date);
  const [time, setTime] = useState(entry.time || new Date().toTimeString().slice(0, 5));

  const [mood, setMood] = useState<MoodType | null>(entry.mood);
  const [emotions, setEmotions] = useState<string[]>(entry.emotions || []);
  const [tags, setTags] = useState<string[]>(entry.tags || []);
  const [category, setCategory] = useState(entry.category || 'Daily Reflection');
  const [gratitudeNotes, setGratitudeNotes] = useState<string[]>(
    entry.gratitudeNotes && entry.gratitudeNotes.length > 0 ? entry.gratitudeNotes : ['', '', '']
  );
  const [lessonsLearned, setLessonsLearned] = useState(entry.lessonsLearned || '');
  const [accomplishments, setAccomplishments] = useState(entry.accomplishments || '');
  const [promptQuestion, setPromptQuestion] = useState(entry.promptQuestion || '');
  const [promptAnswer, setPromptAnswer] = useState(entry.promptAnswer || '');
  const [isFavorite, setIsFavorite] = useState(entry.isFavorite || false);
  const [audioNote, setAudioNote] = useState(entry.audioNote || null);
  const [attachments, setAttachments] = useState(entry.attachments || []);
  const [weather, setWeather] = useState(entry.weather || null);

  // Autosave status: 'idle' | 'saving' | 'saved' | 'unsaved' | 'error'
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved' | 'error'>('saved');
  const [lastSavedTime, setLastSavedTime] = useState<string>(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

  // Tags input
  const [tagInput, setTagInput] = useState('');
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [showNewCategory, setShowNewCategory] = useState(false);

  // Audio recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const recorderRef = useRef<VoiceRecorder | null>(null);
  const timerRef = useRef<any>(null);

  // Word count & Char count
  const wordCount = getWordCount(content);
  const charCount = getCharacterCount(content);
  const readingTime = Math.ceil(wordCount / 200) || 1;

  // Editor contentEditable ref
  const editorRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  // Confirm delete modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [copiedNotification, setCopiedNotification] = useState(false);
  const [printToast, setPrintToast] = useState<string | null>(null);

  // Quick task input inside editor
  const [newTaskInput, setNewTaskInput] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState('Work');

  // Filter tasks for the entry's date
  const dayTasks = tasks.filter(t => t.date === date);
  const totalDaySeconds = dayTasks.reduce((sum, t) => {
    let s = t.durationSeconds || 0;
    if (t.id === activeTimerTaskId) s += activeTimerSeconds;
    return sum + s;
  }, 0);

  // Initialize content on first load or entry change
  useEffect(() => {
    setTitle(entry.title);
    setContent(entry.content);
    setDate(entry.date);
    setTime(entry.time || new Date().toTimeString().slice(0, 5));
    setMood(entry.mood);
    setEmotions(entry.emotions || []);
    setTags(entry.tags || []);
    setCategory(entry.category || 'Daily Reflection');
    setGratitudeNotes(entry.gratitudeNotes && entry.gratitudeNotes.length > 0 ? entry.gratitudeNotes : ['', '', '']);
    setLessonsLearned(entry.lessonsLearned || '');
    setAccomplishments(entry.accomplishments || '');
    setPromptQuestion(entry.promptQuestion || '');
    setPromptAnswer(entry.promptAnswer || '');
    setIsFavorite(entry.isFavorite || false);
    setAudioNote(entry.audioNote || null);
    setAttachments(entry.attachments || []);
    setWeather(entry.weather || null);

    if (editorRef.current && editorRef.current.innerHTML !== entry.content) {
      editorRef.current.innerHTML = entry.content;
    }

    setSaveStatus('saved');
  }, [entry.id]);

  // Construct current entry object
  const getCurrentEntry = useCallback((): JournalEntry => {
    return {
      ...entry,
      title: title || 'Untitled Reflection',
      content,
      date,
      time,
      mood,
      emotions,
      tags,
      category,
      gratitudeNotes: gratitudeNotes.filter(g => g.trim().length > 0),
      lessonsLearned,
      accomplishments,
      promptQuestion,
      promptAnswer,
      isFavorite,
      audioNote,
      attachments,
      weather,
      wordCount,
      characterCount: charCount,
      tasks: dayTasks,
      totalTimeSpentSeconds: totalDaySeconds,
      updatedAt: new Date().toISOString(),
    };
  }, [
    entry, title, content, date, time, mood, emotions, tags, category,
    gratitudeNotes, lessonsLearned, accomplishments, promptQuestion, promptAnswer,
    isFavorite, audioNote, attachments, weather, wordCount, charCount, dayTasks, totalDaySeconds
  ]);


  // Manual save handler
  const handleSaveExplicit = async () => {
    try {
      setSaveStatus('saving');
      const updated = getCurrentEntry();
      await onSave(updated);
      setSaveStatus('saved');
      setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch (err) {
      console.error('Save error:', err);
      setSaveStatus('error');
    }
  };

  // Genuine debounced autosave effect
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    setSaveStatus('unsaved');
    const timer = setTimeout(async () => {
      try {
        setSaveStatus('saving');
        const updated = getCurrentEntry();
        await onSave(updated);
        setSaveStatus('saved');
        setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      } catch (err) {
        console.error('Autosave error:', err);
        setSaveStatus('error');
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [
    title, content, date, time, mood, emotions, tags, category,
    gratitudeNotes, lessonsLearned, accomplishments, promptQuestion, promptAnswer,
    isFavorite, audioNote, attachments, weather
  ]);

  // Keyboard shortcut Ctrl+S / Cmd+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSaveExplicit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [getCurrentEntry]);

  // Editor content change listener
  const handleEditorInput = () => {
    if (editorRef.current) {
      setContent(editorRef.current.innerHTML);
    }
  };

  // Rich text formatting execCommand helper
  const execFormat = (command: string, value: string | undefined = undefined) => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      editorRef.current.focus();
      setContent(editorRef.current.innerHTML);
    }
  };

  // Tag management
  const handleAddTag = () => {
    const clean = tagInput.trim().replace(/^#/, '');
    if (clean && !tags.includes(clean)) {
      setTags([...tags, clean]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  // Emotion toggle
  const toggleEmotion = (emotion: string) => {
    if (emotions.includes(emotion)) {
      setEmotions(emotions.filter(e => e !== emotion));
    } else {
      setEmotions([...emotions, emotion]);
    }
  };

  // Gratitude updates
  const updateGratitude = (index: number, val: string) => {
    const next = [...gratitudeNotes];
    next[index] = val;
    setGratitudeNotes(next);
  };

  // Audio Voice Recording
  const startRecording = async () => {
    try {
      const rec = new VoiceRecorder();
      recorderRef.current = rec;
      await rec.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordingSeconds(s => s + 1);
      }, 1000);
    } catch (err) {
      alert('Microphone access is required to record voice reflections.');
    }
  };

  const stopRecording = async () => {
    if (!recorderRef.current) return;
    clearInterval(timerRef.current);
    try {
      const result = await recorderRef.current.stop();
      setIsRecording(false);
      setAudioNote({
        id: 'voice-' + Date.now(),
        dataUrl: result.dataUrl,
        duration: result.duration,
        name: `Voice Reflection (${result.duration}s)`,
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Audio stop error:', err);
      setIsRecording(false);
    }
  };

  // Image attachment upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('Please select an image smaller than 5MB to optimize local disk usage.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const newAtt = {
        id: 'img-' + Date.now(),
        name: file.name,
        type: file.type,
        dataUrl: reader.result as string,
        size: file.size,
      };
      setAttachments(prev => [...(prev || []), newAtt]);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Copy entry text
  const handleCopyContent = () => {
    const cleanText = `${title}\n\n${content.replace(/<[^>]+>/g, '\n').replace(/\n\s*\n/g, '\n\n')}`;
    navigator.clipboard.writeText(cleanText);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2000);
  };

  // Export single entry as Markdown
  const handleExportMarkdown = () => {
    const text = `# ${title}\n*Date: ${date} ${time || ''}*\n\n${content.replace(/<[^>]+>/g, '')}`;
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${date}-${title.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'entry'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto pb-24 animate-fade-in">
      {/* Top action bar: back, prev/next, autosave status, favorite, export, delete */}
      <div className="sticky top-14 z-20 flex flex-wrap items-center justify-between gap-3 py-3 px-4 mb-6 bg-stone-50/95 dark:bg-stone-950/95 backdrop-blur-md border-b border-stone-200/80 dark:border-stone-800/80 no-print">
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="flex items-center gap-1 text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 px-2.5 py-1.5 rounded-lg hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>All Entries</span>
          </button>

          {/* Prev / Next Entry navigation */}
          <div className="hidden sm:flex items-center border-l border-stone-200 dark:border-stone-800 pl-2 gap-1">
            <button
              onClick={onNavigatePrev}
              disabled={!hasPrev}
              title="Previous Entry"
              className="p-1.5 rounded-md text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 disabled:opacity-30 disabled:pointer-events-none hover:bg-stone-200/60 dark:hover:bg-stone-800"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={onNavigateNext}
              disabled={!hasNext}
              title="Next Entry"
              className="p-1.5 rounded-md text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 disabled:opacity-30 disabled:pointer-events-none hover:bg-stone-200/60 dark:hover:bg-stone-800"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Autosave Indicator */}
        <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
          {saveStatus === 'saving' && (
            <span className="flex items-center gap-1.5 text-stone-500 animate-pulse">
              <Clock className="w-3.5 h-3.5 animate-spin" />
              <span>Saving locally...</span>
            </span>
          )}
          {saveStatus === 'saved' && (
            <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
              <Check className="w-3.5 h-3.5" />
              <span>Saved locally ({lastSavedTime})</span>
            </span>
          )}
          {saveStatus === 'unsaved' && (
            <span className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Unsaved changes</span>
            </span>
          )}
          {saveStatus === 'error' && (
            <span className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Save failed</span>
            </span>
          )}
        </div>

        {/* Utility buttons */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => setIsFavorite(!isFavorite)}
            className={`p-1.5 rounded-lg transition-colors ${
              isFavorite
                ? 'text-rose-500 bg-rose-50 dark:bg-rose-950/40'
                : 'text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800'
            }`}
            title={isFavorite ? 'Remove from favorites' : 'Mark as favorite'}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>

          <button
            onClick={handleCopyContent}
            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors"
            title="Copy plain text"
          >
            <Copy className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              try {
                exportEntryToPDF(getCurrentEntry());
                setPrintToast('PDF document downloaded successfully!');
              } catch (e) {
                console.error(e);
                setPrintToast('Error generating PDF');
              }
              setTimeout(() => setPrintToast(null), 3000);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 hover:bg-emerald-900/80 transition-colors shadow-xs"
            title="Export this entry as a PDF file"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </button>

          <button
            onClick={handleExportMarkdown}
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-[#16262a] transition-colors"
            title="Export as Markdown (.md)"
          >
            <Download className="w-4 h-4 text-stone-400" />
          </button>

          <button
            onClick={() => {
              setPrintToast('Opening print view & saving PDF...');
              try {
                exportEntryToPDF(getCurrentEntry());
                window.print();
              } catch {
                exportEntryToPDF(getCurrentEntry());
              }
              setTimeout(() => setPrintToast(null), 3500);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-stone-300 hover:text-white bg-[#16262a] border border-[#1f343a] hover:bg-[#1f343a] transition-colors"
            title="Print or Save as PDF"
          >
            <Printer className="w-3.5 h-3.5 text-stone-400" />
            <span>Print</span>
          </button>

          <button
            onClick={() => setShowDeleteModal(true)}
            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-950/40 transition-colors"
            title="Delete entry"
          >
            <Trash2 className="w-4 h-4" />
          </button>


          <button
            onClick={handleSaveExplicit}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors ml-1 shadow-xs"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>
        </div>
      </div>

      {copiedNotification && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2 rounded-lg bg-stone-900 text-white text-xs shadow-lg animate-fade-in">
          Content copied to clipboard
        </div>
      )}

      {/* Main Journal Canvas Card */}
      <div className="p-6 sm:p-10 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 shadow-xs space-y-6">
        {/* Date, Time, and Category Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stone-100 dark:border-stone-800">
          <div className="flex flex-wrap items-center gap-3 text-xs text-stone-600 dark:text-stone-400">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-stone-400" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-transparent border-0 font-medium text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-1 focus:ring-stone-400 rounded px-1"
              />
            </div>
            <span aria-hidden="true">·</span>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-stone-400" />
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="bg-transparent border-0 text-stone-700 dark:text-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-400 rounded px-1"
              />
            </div>
          </div>

          {/* Category Dropdown */}
          <div className="flex items-center gap-2">
            <Layers className="w-3.5 h-3.5 text-stone-400" />
            <select
              value={category}
              onChange={(e) => {
                if (e.target.value === '__add_new__') {
                  setShowNewCategory(true);
                } else {
                  setCategory(e.target.value);
                }
              }}
              className="text-xs bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 rounded-lg px-2.5 py-1 border border-stone-200/80 dark:border-stone-700 focus:outline-none"
            >
              {DEFAULT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
              <option value="__add_new__">+ New category...</option>
            </select>
          </div>
        </div>

        {/* Inline new category prompt */}
        {showNewCategory && (
          <div className="flex items-center gap-2 p-3 bg-stone-50 dark:bg-stone-800/60 rounded-xl border border-stone-200 dark:border-stone-700">
            <input
              type="text"
              placeholder="Category name..."
              value={newCategoryInput}
              onChange={(e) => setNewCategoryInput(e.target.value)}
              className="text-xs bg-white dark:bg-stone-900 px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 flex-1"
            />
            <button
              onClick={() => {
                if (newCategoryInput.trim()) {
                  setCategory(newCategoryInput.trim());
                  setShowNewCategory(false);
                  setNewCategoryInput('');
                }
              }}
              className="px-3 py-1.5 text-xs font-medium bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 rounded-lg"
            >
              Add
            </button>
            <button
              onClick={() => setShowNewCategory(false)}
              className="text-xs text-stone-400 hover:text-stone-600 px-2"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Mood Selector Row */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-stone-500 dark:text-stone-400">
            How was your state of mind today?
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {(Object.keys(MOOD_CONFIG) as MoodType[]).map((mKey) => {
              const mMeta = MOOD_CONFIG[mKey];
              const isSelected = mood === mKey;
              return (
                <button
                  key={mKey}
                  type="button"
                  onClick={() => setMood(isSelected ? null : mKey)}
                  className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-all ${
                    isSelected
                      ? `${mMeta.bgLight} ring-2 ring-stone-900/10 dark:ring-stone-100/10 scale-102 font-semibold`
                      : 'border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-800/50'
                  }`}
                >
                  <span className="text-base">{mMeta.emoji}</span>
                  <span className="truncate">{mMeta.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Title Input */}
        <div>
          <input
            type="text"
            placeholder="Title of this reflection..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`w-full text-2xl sm:text-3xl font-bold tracking-tight bg-transparent text-stone-900 dark:text-stone-100 placeholder:text-stone-300 dark:placeholder:text-stone-700 border-0 focus:outline-none focus:ring-0 ${
              editorFont === 'serif' ? 'font-serif' : 'font-sans'
            }`}
          />
        </div>

        {/* Rich Text Editor Toolbar */}
        <div className="flex flex-wrap items-center gap-1 py-1.5 px-2 bg-stone-100/80 dark:bg-stone-800/80 rounded-xl border border-stone-200/60 dark:border-stone-700/60 text-stone-600 dark:text-stone-300 no-print">
          <button
            type="button"
            onClick={() => execFormat('bold')}
            className="p-1.5 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-md transition-colors"
            title="Bold (Ctrl+B)"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => execFormat('italic')}
            className="p-1.5 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-md transition-colors"
            title="Italic (Ctrl+I)"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          <span className="h-4 w-px bg-stone-300 dark:bg-stone-700 mx-1" />
          <button
            type="button"
            onClick={() => execFormat('formatBlock', '<h1>')}
            className="p-1.5 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-md transition-colors"
            title="Heading 1"
          >
            <Heading1 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => execFormat('formatBlock', '<h2>')}
            className="p-1.5 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-md transition-colors"
            title="Heading 2"
          >
            <Heading2 className="w-3.5 h-3.5" />
          </button>
          <span className="h-4 w-px bg-stone-300 dark:bg-stone-700 mx-1" />
          <button
            type="button"
            onClick={() => execFormat('insertUnorderedList')}
            className="p-1.5 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-md transition-colors"
            title="Bullet List"
          >
            <List className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => execFormat('insertOrderedList')}
            className="p-1.5 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-md transition-colors"
            title="Numbered List"
          >
            <ListOrdered className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => execFormat('formatBlock', '<blockquote>')}
            className="p-1.5 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-md transition-colors"
            title="Quote"
          >
            <Quote className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => execFormat('insertHorizontalRule')}
            className="p-1.5 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-md transition-colors"
            title="Divider Line"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          {/* Voice recorder trigger */}
          <span className="h-4 w-px bg-stone-300 dark:bg-stone-700 mx-1" />
          {isRecording ? (
            <button
              type="button"
              onClick={stopRecording}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-rose-500 text-white animate-pulse"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>Stop ({recordingSeconds}s)</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={startRecording}
              className="flex items-center gap-1 p-1.5 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-md text-xs transition-colors"
              title="Record Voice Reflection"
            >
              <Mic className="w-3.5 h-3.5" />
              <span className="text-[11px] hidden sm:inline">Voice Note</span>
            </button>
          )}

          {/* Photo attachment trigger */}
          <label className="flex items-center gap-1 p-1.5 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-md text-xs cursor-pointer transition-colors">
            <ImageIcon className="w-3.5 h-3.5" />
            <span className="text-[11px] hidden sm:inline">Attach Photo</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
          </label>
        </div>

        {/* Audio Note player if recorded */}
        {audioNote && (
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60 text-amber-900 dark:text-amber-200">
            <div className="flex items-center gap-3">
              <Volume2 className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <p className="text-xs font-semibold">{audioNote.name}</p>
                <audio controls src={audioNote.dataUrl} className="h-8 mt-1.5 w-60 sm:w-80" />
              </div>
            </div>
            <button
              onClick={() => setAudioNote(null)}
              className="text-stone-400 hover:text-rose-500 p-1"
              title="Remove voice note"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Image Attachments Grid */}
        {attachments && attachments.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {attachments.map((att) => (
              <div key={att.id} className="relative group rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800">
                <img
                  src={att.dataUrl}
                  alt={att.name}
                  className="w-full h-36 object-cover"
                />
                <button
                  onClick={() => setAttachments(attachments.filter(a => a.id !== att.id))}
                  className="absolute top-2 right-2 p-1 bg-black/60 hover:bg-black/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Remove image"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Distraction-Free Writing Body */}
        <div
          ref={editorRef}
          contentEditable
          onInput={handleEditorInput}
          data-placeholder="Write your honest thoughts, memories, reflections, or moments from today..."
          className={`min-h-[280px] sm:min-h-[380px] p-2 leading-relaxed text-stone-800 dark:text-stone-200 focus:outline-none text-base sm:text-lg prose dark:prose-invert max-w-none empty:before:content-[attr(data-placeholder)] empty:before:text-stone-300 dark:empty:before:text-stone-600 ${
            editorFont === 'serif' ? 'font-serif-editor' : 'font-sans-editor'
          }`}
        />

        {/* Word Count & Read Time Footer */}
        <div className="flex items-center justify-between text-xs text-stone-600 dark:text-stone-400 pt-3 border-t border-stone-100 dark:border-stone-800 font-mono">
          <div className="flex items-center gap-3">
            <span>{wordCount} words</span>
            <span aria-hidden="true">·</span>
            <span>{charCount} characters</span>
            <span aria-hidden="true">·</span>
            <span>~{readingTime} min read</span>
          </div>
          <span className="hidden sm:inline text-stone-600 dark:text-stone-400">Ctrl+S to save</span>
        </div>
      </div>

      {/* Daily Tasks & Timer Section for this Day ("Us Din Kee Dictionary") */}
      <div className="mt-8 p-5 rounded-2xl bg-[#142226] border border-[#1f343a] space-y-4 text-stone-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#1f343a]">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">
              Tasks Done on {date}
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-500/40">
              {formatDurationHuman(totalDaySeconds)} total
            </span>
          </div>
          <span className="text-[11px] text-stone-400">
            Automatically saved into this day's journal & dictionary
          </span>
        </div>

        {/* Quick Add Task Input inside Editor */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            type="text"
            value={newTaskInput}
            onChange={(e) => setNewTaskInput(e.target.value)}
            onKeyDown={async (e) => {
              if (e.key === 'Enter' && newTaskInput.trim() && onSaveTask) {
                const newTask: DayTask = {
                  id: 'task-' + Date.now(),
                  date,
                  title: newTaskInput.trim(),
                  category: newTaskCategory,
                  durationSeconds: 0,
                  isCompleted: false,
                  createdAt: new Date().toISOString(),
                };
                await onSaveTask(newTask);
                setNewTaskInput('');
              }
            }}
            placeholder="Add a task done on this day (e.g. Deep work, Read chapter 2, Gym)..."
            className="flex-1 px-3 py-2 rounded-xl bg-[#0f1a1c] border border-[#1f343a] text-xs text-white placeholder-stone-500 focus:outline-hidden focus:border-emerald-500"
          />

          <select
            value={newTaskCategory}
            onChange={(e) => setNewTaskCategory(e.target.value)}
            className="px-2.5 py-2 rounded-xl bg-[#0f1a1c] border border-[#1f343a] text-xs text-stone-300 focus:outline-hidden"
          >
            <option value="Work">Work</option>
            <option value="Coding">Coding</option>
            <option value="Study">Study</option>
            <option value="Reading">Reading</option>
            <option value="Mindfulness">Mindfulness</option>
            <option value="Fitness">Fitness</option>
            <option value="Personal">Personal</option>
          </select>

          <button
            type="button"
            onClick={async () => {
              if (!newTaskInput.trim() || !onSaveTask) return;
              const newTask: DayTask = {
                id: 'task-' + Date.now(),
                date,
                title: newTaskInput.trim(),
                category: newTaskCategory,
                durationSeconds: 0,
                isCompleted: false,
                createdAt: new Date().toISOString(),
              };
              await onSaveTask(newTask);
              setNewTaskInput('');
            }}
            disabled={!newTaskInput.trim()}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>

        {/* Tasks list */}
        {dayTasks.length === 0 ? (
          <p className="text-xs text-stone-500 italic py-2">
            No tasks logged for this day yet. Add what you worked on above to save it with this entry!
          </p>
        ) : (
          <div className="space-y-2 pt-1">
            {dayTasks.map(task => {
              const isThisTiming = task.id === activeTimerTaskId;
              const meta = getCategoryMeta(task.category);
              const displaySecs = (task.durationSeconds || 0) + (isThisTiming ? activeTimerSeconds : 0);

              return (
                <div
                  key={task.id}
                  className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                    isThisTiming
                      ? 'bg-[#182a30] border-emerald-500/60'
                      : 'bg-[#0f1a1c] border-[#1f343a]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={async () => {
                        if (!onSaveTask) return;
                        const updated: DayTask = {
                          ...task,
                          isCompleted: !task.isCompleted,
                          completedAt: !task.isCompleted ? new Date().toISOString() : undefined,
                        };
                        await onSaveTask(updated);
                      }}
                      className="text-stone-400 hover:text-emerald-400 shrink-0"
                    >
                      {task.isCompleted ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <div className="w-4 h-4 rounded border border-stone-500 hover:border-emerald-400" />
                      )}
                    </button>
                    <span className={`text-xs truncate ${task.isCompleted ? 'line-through text-stone-500' : 'text-stone-200'}`}>
                      {task.title}
                    </span>
                    <span className={`hidden sm:inline-block px-1.5 py-0.5 rounded text-[9px] border ${meta.badgeClass}`}>
                      {task.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-[11px] text-stone-400 tabular-nums">
                      {formatDurationHuman(displaySecs)}
                    </span>
                    {setActiveTimerTaskId && setIsTimerRunning && (
                      <button
                        type="button"
                        onClick={() => {
                          if (isThisTiming) {
                            setIsTimerRunning(!isTimerRunning);
                          } else {
                            setActiveTimerTaskId(task.id);
                            setIsTimerRunning(true);
                            playChime('start');
                          }
                        }}
                        className={`p-1.5 rounded-lg text-xs transition-colors ${
                          isThisTiming && isTimerRunning
                            ? 'bg-amber-600 text-white'
                            : 'bg-[#16262a] text-stone-300 hover:text-white hover:bg-emerald-700/80'
                        }`}
                        title={isThisTiming && isTimerRunning ? 'Pause timer' : 'Start stopwatch for this task'}
                      >
                        {isThisTiming && isTimerRunning ? (
                          <span className="text-[10px] font-mono font-bold">PAUSE</span>
                        ) : (
                          <Play className="w-3 h-3 fill-current" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Structured Reflection Sections (Gratitude, Lessons, Accomplishments, Prompt) */}
      <div className="mt-8 space-y-4">
        <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-600" />
          <span>Structured Reflections (Optional)</span>
        </h3>


        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Gratitude Notes */}
          <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 space-y-3">
            <h4 className="text-xs font-semibold text-stone-800 dark:text-stone-200">
              Three things I am grateful for today
            </h4>
            <div className="space-y-2">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="text-xs font-mono text-stone-400">{idx + 1}.</span>
                  <input
                    type="text"
                    placeholder={`Gratitude note ${idx + 1}...`}
                    value={gratitudeNotes[idx] || ''}
                    onChange={(e) => updateGratitude(idx, e.target.value)}
                    className="w-full text-xs p-2 rounded-lg bg-stone-50 dark:bg-stone-800/60 border border-stone-200/60 dark:border-stone-700/60 focus:outline-none focus:ring-1 focus:ring-stone-400 text-stone-800 dark:text-stone-200"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Lessons Learned & Accomplishments */}
          <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 space-y-3">
            <h4 className="text-xs font-semibold text-stone-800 dark:text-stone-200">
              Lessons & Accomplishments
            </h4>
            <div className="space-y-2">
              <input
                type="text"
                placeholder="What did I learn or realize today?"
                value={lessonsLearned}
                onChange={(e) => setLessonsLearned(e.target.value)}
                className="w-full text-xs p-2 rounded-lg bg-stone-50 dark:bg-stone-800/60 border border-stone-200/60 dark:border-stone-700/60 focus:outline-none focus:ring-1 focus:ring-stone-400 text-stone-800 dark:text-stone-200"
              />
              <input
                type="text"
                placeholder="What did I accomplish or move forward?"
                value={accomplishments}
                onChange={(e) => setAccomplishments(e.target.value)}
                className="w-full text-xs p-2 rounded-lg bg-stone-50 dark:bg-stone-800/60 border border-stone-200/60 dark:border-stone-700/60 focus:outline-none focus:ring-1 focus:ring-stone-400 text-stone-800 dark:text-stone-200"
              />
            </div>
          </div>
        </div>

        {/* Daily Prompt Question & Answer if present */}
        {promptQuestion && (
          <div className="p-5 rounded-2xl bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Prompt: {promptQuestion}</span>
              </span>
              <button
                onClick={() => setPromptQuestion('')}
                className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <textarea
              rows={2}
              placeholder="Your answer to this prompt..."
              value={promptAnswer}
              onChange={(e) => setPromptAnswer(e.target.value)}
              className="w-full text-xs p-2.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 focus:outline-none text-stone-800 dark:text-stone-200"
            />
          </div>
        )}

        {/* Emotion Tags & Custom Tags */}
        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 space-y-4">
          {/* Emotion tags */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-stone-500 dark:text-stone-400">
              Emotions felt today
            </label>
            <div className="flex flex-wrap gap-1.5">
              {COMMON_EMOTIONS.map((em) => {
                const active = emotions.includes(em);
                return (
                  <button
                    key={em}
                    type="button"
                    onClick={() => toggleEmotion(em)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                      active
                        ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700'
                    }`}
                  >
                    {em}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom tags input */}
          <div className="space-y-2 pt-2 border-t border-stone-100 dark:border-stone-800">
            <label className="text-xs font-medium text-stone-500 dark:text-stone-400">
              Custom Tags
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 max-w-sm">
                <Tag className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-stone-400" />
                <input
                  type="text"
                  placeholder="Add tag (e.g. Travel, Morning, Family) & Enter"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  className="w-full text-xs pl-8 pr-3 py-1.5 rounded-lg bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleAddTag}
                className="p-1.5 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700"
                  >
                    <span>#{t}</span>
                    <button
                      onClick={() => handleRemoveTag(t)}
                      className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-6 shadow-xl space-y-4">
            <h3 className="text-base font-semibold text-stone-900 dark:text-stone-100">
              Delete this journal entry?
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
              This entry will be permanently removed from your local storage. This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-3 py-1.5 text-xs font-medium text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  setShowDeleteModal(false);
                  await onDelete(entry.id);
                }}
                className="px-3.5 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification Banner */}
      {printToast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold shadow-2xl animate-fade-in flex items-center gap-2 border border-emerald-400">
          <Check className="w-4 h-4" />
          <span>{printToast}</span>
        </div>
      )}
    </div>
  );
};


