import React, { useState, useEffect } from 'react';
import {
  HardDrive,
  Download,
  Upload,
  FileText,
  Lock,
  Unlock,
  Bell,
  Sun,
  Moon,
  Type,
  Trash2,
  Check,
  AlertTriangle,
  Shield,
  Smartphone,
  Laptop,
  Printer
} from 'lucide-react';
import { UserSettings, JournalEntry } from '../../types/journal';
import { storage } from '../../services/storage';
import { requestNotificationPermission, sendBrowserNotification } from '../../services/notifications';
import { exportAllEntriesToPDF } from '../../utils/pdfExport';

interface SettingsViewProps {
  settings: UserSettings;
  entries: JournalEntry[];
  onUpdateSettings: (newSettings: UserSettings) => Promise<void>;
  onRefreshData: () => Promise<void>;
  storageUsageStr: string;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  entries,
  onUpdateSettings,
  onRefreshData,
  storageUsageStr,
}) => {
  const [userName, setUserName] = useState(settings.userName || '');
  const [theme, setTheme] = useState(settings.theme || 'system');
  const [editorFont, setEditorFont] = useState(settings.editorFont || 'serif');
  const [fontSize, setFontSize] = useState(settings.fontSize || 'normal');
  const [reminderTime, setReminderTime] = useState(settings.dailyReminderTime || '21:00');
  const [reminderEnabled, setReminderEnabled] = useState(settings.dailyReminderEnabled || false);

  // Passcode modal state
  const [showPasscodeSetup, setShowPasscodeSetup] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [hasAcknowledgedPinWarning, setHasAcknowledgedPinWarning] = useState(false);

  // Storage quota details
  const [stats, setStats] = useState<{
    entriesCount: number;
    goalsCount: number;
    reviewsCount: number;
    estimatedBytes: number;
    quotaBytes?: number;
    isPersisted?: boolean;
  } | null>(null);

  // Restore file state
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingImportData, setPendingImportData] = useState<string | null>(null);
  const [importPreview, setImportPreview] = useState<{ entriesCount: number; date: string } | null>(null);

  // Danger zone
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearInput, setClearInput] = useState('');

  useEffect(() => {
    storage.getStorageStats().then(setStats);
  }, [entries]);

  // Save general settings
  const handleSaveProfileAndAppearance = async () => {
    const updated: UserSettings = {
      ...settings,
      userName,
      theme,
      editorFont,
      fontSize,
      dailyReminderTime: reminderTime,
      dailyReminderEnabled: reminderEnabled,
    };
    await onUpdateSettings(updated);
  };

  // Setup Passcode
  const handleSetPasscode = async () => {
    if (newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
      setPinError('Passcode must be exactly 4 digits');
      return;
    }
    if (newPin !== confirmPin) {
      setPinError('Passcodes do not match');
      return;
    }
    if (!hasAcknowledgedPinWarning) {
      setPinError('Please confirm that you have remembered/noted down your PIN.');
      return;
    }

    const updated: UserSettings = {
      ...settings,
      hasPasscode: true,
      passcodeHash: btoa(newPin),
    };
    await onUpdateSettings(updated);
    setShowPasscodeSetup(false);
    setNewPin('');
    setConfirmPin('');
    setPinError('');
    setHasAcknowledgedPinWarning(false);
  };

  const handleRemovePasscode = async () => {
    if (confirm('Remove passcode lock protection from your journal?')) {
      const updated: UserSettings = {
        ...settings,
        hasPasscode: false,
        passcodeHash: null,
      };
      await onUpdateSettings(updated);
    }
  };

  // Export JSON Backup
  const handleDownloadJSONBackup = async () => {
    const json = await storage.exportJSONBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const filename = `solace-journal-backup-${new Date().toISOString().split('T')[0]}.json`;

    // Try Desktop File System Access API if available
    if ('showSaveFilePicker' in window) {
      try {
        const handle = await (window as any).showSaveFilePicker({
          suggestedName: filename,
          types: [{
            description: 'Solace Journal Backup JSON',
            accept: { 'application/json': ['.json'] },
          }],
        });
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
        alert('Backup successfully saved directly to your local disk.');
        return;
      } catch (err: any) {
        if (err.name === 'AbortError') return;
        // Fall back to browser download
      }
    }

    // Standard download fallback (works on phone & desktop)
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export all to Markdown
  const handleExportMarkdownArchive = async () => {
    const allEntries = await storage.getEntries();
    const md = storage.generateMarkdownArchive(allEntries);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const filename = `solace-journal-archive-${new Date().toISOString().split('T')[0]}.md`;

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import JSON File Picker
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportError(null);
    setImportStatus(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        if (!parsed?.data?.entries) {
          throw new Error('Unrecognized backup format.');
        }
        setPendingImportData(content);
        setImportPreview({
          entriesCount: parsed.data.entries.length,
          date: parsed.exportedAt || 'Unknown',
        });
      } catch (err: any) {
        setImportError(err.message || 'Failed to read backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Confirm Import (Merge or Replace)
  const executeImport = async (mode: 'merge' | 'replace') => {
    if (!pendingImportData) return;
    try {
      const res = await storage.importJSONBackup(pendingImportData, mode);
      setImportStatus(res.message);
      setPendingImportData(null);
      setImportPreview(null);
      await onRefreshData();
    } catch (err: any) {
      setImportError(err.message || 'Import failed.');
    }
  };

  // Notifications test
  const handleTestNotification = async () => {
    const perm = await requestNotificationPermission();
    if (perm === 'granted') {
      sendBrowserNotification('Solace Journal Reminder', 'Take five quiet minutes to capture your reflections today.');
    } else {
      alert('Notification permission was not granted by your browser.');
    }
  };

  // Request storage persistence
  const handleRequestPersist = async () => {
    const persisted = await storage.requestPersistentStorage();
    if (persisted) {
      alert('Persistent storage granted. The browser will never delete your journal during low-disk cleaning.');
      storage.getStorageStats().then(setStats);
    } else {
      alert('Storage is already managed safely by the browser.');
    }
  };

  // Clear all data
  const handleClearAllData = async () => {
    if (clearInput.toLowerCase() !== 'delete all') return;
    await storage.clearAllData();
    setShowClearConfirm(false);
    setClearInput('');
    await onRefreshData();
    alert('All journal entries, habits, and reviews have been cleared.');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-24 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-serif font-bold tracking-tight text-stone-900 dark:text-stone-100">
          Settings & Local Storage
        </h1>
        <p className="text-xs text-stone-500 dark:text-stone-400">
          Control your data privacy, local disk storage, security PIN, and writing preferences
        </p>
      </div>

      {/* Local Disk & Phone Storage Section */}
      <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 shadow-2xs space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
          <div className="flex items-center gap-2.5">
            <HardDrive className="w-5 h-5 text-stone-700 dark:text-stone-300" />
            <div>
              <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                Local Device Storage Engine
              </h2>
              <p className="text-xs text-stone-500">
                Stored in browser IndexedDB on this device's disk
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs font-mono font-bold text-stone-800 dark:text-stone-200">
              {storageUsageStr}
            </span>
            <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
              100% Offline & Private
            </p>
          </div>
        </div>

        {/* Storage stats badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200/60 dark:border-stone-700/60">
            <span className="text-stone-400">Stored Entries</span>
            <p className="font-bold text-stone-900 dark:text-stone-100 text-sm mt-0.5">{stats?.entriesCount || 0}</p>
          </div>
          <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200/60 dark:border-stone-700/60">
            <span className="text-stone-400">Habit Goals</span>
            <p className="font-bold text-stone-900 dark:text-stone-100 text-sm mt-0.5">{stats?.goalsCount || 0}</p>
          </div>
          <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200/60 dark:border-stone-700/60">
            <span className="text-stone-400">Saved Reviews</span>
            <p className="font-bold text-stone-900 dark:text-stone-100 text-sm mt-0.5">{stats?.reviewsCount || 0}</p>
          </div>
          <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200/60 dark:border-stone-700/60">
            <span className="text-stone-400">Persistence</span>
            <p className="font-bold text-stone-900 dark:text-stone-100 text-sm mt-0.5">
              {stats?.isPersisted ? 'Guaranteed' : 'Active'}
            </p>
          </div>
        </div>

        {/* Persistence button */}
        {!stats?.isPersisted && (
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200/80 dark:border-stone-700/80 text-xs">
            <div>
              <p className="font-medium text-stone-800 dark:text-stone-200">Prevent OS Storage Eviction</p>
              <p className="text-stone-500 text-[11px]">Request OS permission to never delete your local journal database on low disk.</p>
            </div>
            <button
              onClick={handleRequestPersist}
              className="px-3 py-1.5 text-xs font-medium bg-stone-200 dark:bg-stone-700 hover:bg-stone-300 dark:hover:bg-stone-600 rounded-lg shrink-0 transition-colors"
            >
              Enable Guaranteed Storage
            </button>
          </div>
        )}

        {/* Data Export & Backup Actions */}
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-semibold text-stone-800 dark:text-stone-200">
            Backup & Data Portability
          </h3>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => exportAllEntriesToPDF(entries)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-500/40 hover:bg-emerald-900/60 rounded-xl transition-colors shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Complete Journal to PDF (.pdf)</span>
            </button>

            <button
              onClick={handleDownloadJSONBackup}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-stone-900 dark:text-stone-100 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 rounded-xl transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save Full Backup (.json)</span>
            </button>

            <button
              onClick={handleExportMarkdownArchive}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-stone-900 dark:text-stone-100 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 rounded-xl transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Export as Markdown Archive (.md)</span>
            </button>

            <button
              onClick={() => {
                try {
                  window.print();
                } catch {
                  exportAllEntriesToPDF(entries);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-stone-900 dark:text-stone-100 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 rounded-xl transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Journal</span>
            </button>
          </div>
          <p className="text-[11px] text-stone-400">
            On Desktop, clicking "Save Full Backup" will prompt you to save the file anywhere on your computer hard drive.
          </p>
        </div>

        {/* Restore Backup Section */}
        <div className="space-y-3 pt-4 border-t border-stone-100 dark:border-stone-800">
          <h3 className="text-xs font-semibold text-stone-800 dark:text-stone-200">
            Restore Journal from File
          </h3>
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-stone-700 dark:text-stone-300 bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-xl cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>Select Backup File (.json)</span>
            <input
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>

          {importError && (
            <p className="text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{importError}</span>
            </p>
          )}

          {importStatus && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              <span>{importStatus}</span>
            </p>
          )}

          {/* Import Preview Modal / Box */}
          {importPreview && (
            <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 space-y-3 text-xs">
              <p className="font-semibold text-amber-900 dark:text-amber-200">
                Ready to restore {importPreview.entriesCount} entries (Backup date: {importPreview.date})
              </p>
              <p className="text-amber-800 dark:text-amber-300 leading-relaxed text-[11px]">
                Choose how you want to restore:
                <br /><strong>Merge:</strong> Keeps existing entries and adds backup entries that are newer or missing.
                <br /><strong>Replace:</strong> Clears current database and replaces it entirely with the backup file.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => executeImport('merge')}
                  className="px-3 py-1.5 font-medium bg-amber-700 text-white rounded-lg hover:bg-amber-800"
                >
                  Merge with Current
                </button>
                <button
                  onClick={() => {
                    if (confirm('Warning: Replace will overwrite current data with the backup file. Continue?')) {
                      executeImport('replace');
                    }
                  }}
                  className="px-3 py-1.5 font-medium bg-rose-600 text-white rounded-lg hover:bg-rose-700"
                >
                  Replace All Data
                </button>
                <button
                  onClick={() => { setImportPreview(null); setPendingImportData(null); }}
                  className="px-3 py-1.5 text-stone-500 hover:text-stone-700"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Security & Privacy Passcode Lock */}
      <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-stone-700 dark:text-stone-300" />
            <div>
              <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                Passcode Lock (PIN Protection)
              </h2>
              <p className="text-xs text-stone-500">
                Prevent anyone with access to your device from reading your journal
              </p>
            </div>
          </div>

          {settings.hasPasscode ? (
            <button
              onClick={handleRemovePasscode}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors border border-rose-200 dark:border-rose-900"
            >
              <Unlock className="w-3.5 h-3.5" />
              <span>Remove Passcode</span>
            </button>
          ) : (
            <button
              onClick={() => setShowPasscodeSetup(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-stone-900 dark:text-stone-100 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 rounded-lg transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Set 4-Digit Passcode</span>
            </button>
          )}
        </div>

        {/* Passcode setup drawer */}
        {showPasscodeSetup && (
          <div className="p-4 sm:p-5 rounded-xl bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 space-y-4 text-xs animate-fade-in">
            {/* Offline PIN Warning Banner */}
            <div className="p-3.5 rounded-xl bg-amber-500/10 dark:bg-amber-950/40 border border-amber-500/30 text-amber-900 dark:text-amber-200 space-y-2">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-xs text-amber-800 dark:text-amber-200">
                    ⚠️ Dhyan Dein / Important Security Warning:
                  </p>
                  <p className="text-[11px] leading-relaxed text-amber-900/90 dark:text-amber-300/90">
                    This app is <strong>100% offline and stores your journal only on this device</strong>.
                    Because of this, <strong>we do NOT have a 'Forgot PIN' or password reset option</strong>.
                  </p>
                  <p className="text-[11px] leading-relaxed text-amber-900/80 dark:text-amber-300/80">
                    Agar aap apna PIN bhool gaye toh journal recover nahi hoga. <em>Please remember or safely write down your 4-digit PIN!</em>
                  </p>
                </div>
              </div>

              <label className="flex items-start gap-2 pt-1.5 border-t border-amber-500/20 text-[11px] text-amber-800 dark:text-amber-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={hasAcknowledgedPinWarning}
                  onChange={(e) => setHasAcknowledgedPinWarning(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-amber-400 text-amber-600 focus:ring-amber-500"
                />
                <span className="font-medium">
                  I understand there is no 'Forgot PIN' option and I have memorized or noted down my PIN.
                </span>
              </label>
            </div>

            <p className="font-semibold text-stone-800 dark:text-stone-200">
              Enter your 4-digit PIN
            </p>
            <div className="grid grid-cols-2 gap-3 max-w-sm">
              <input
                type="password"
                maxLength={4}
                placeholder="New 4-digit PIN"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                className="p-2.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-center font-mono tracking-widest text-base focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
              <input
                type="password"
                maxLength={4}
                placeholder="Confirm PIN"
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                className="p-2.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-center font-mono tracking-widest text-base focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            {pinError && (
              <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{pinError}</p>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={handleSetPasscode}
                disabled={!hasAcknowledgedPinWarning || newPin.length !== 4 || confirmPin.length !== 4}
                className={`px-4 py-2 font-medium rounded-lg transition-all ${
                  hasAcknowledgedPinWarning && newPin.length === 4 && confirmPin.length === 4
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                    : 'bg-stone-300 dark:bg-stone-700 text-stone-500 dark:text-stone-400 cursor-not-allowed'
                }`}
              >
                Enable PIN Lock
              </button>
              <button
                onClick={() => {
                  setShowPasscodeSetup(false);
                  setNewPin('');
                  setConfirmPin('');
                  setPinError('');
                  setHasAcknowledgedPinWarning(false);
                }}
                className="px-3.5 py-2 text-stone-500 hover:text-stone-700 dark:hover:text-stone-300"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Preferences & Typography */}
      <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 shadow-2xs space-y-5">
        <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-2 pb-2 border-b border-stone-100 dark:border-stone-800">
          <Type className="w-4 h-4 text-stone-400" />
          <span>Journal Appearance & Writing Comfort</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          {/* User Name */}
          <div className="space-y-1">
            <label className="block text-stone-700 dark:text-stone-300 font-medium">
              Your Name / Alias
            </label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="e.g. Eleanor"
              className="w-full p-2.5 rounded-lg bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
            />
          </div>

          {/* Theme */}
          <div className="space-y-1">
            <label className="block text-stone-700 dark:text-stone-300 font-medium">
              Color Theme
            </label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as any)}
              className="w-full p-2.5 rounded-lg bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
            >
              <option value="system">Follow System</option>
              <option value="light">Warm Light Mode</option>
              <option value="dark">Deep Night Mode</option>
            </select>
          </div>

          {/* Editor Font */}
          <div className="space-y-1">
            <label className="block text-stone-700 dark:text-stone-300 font-medium">
              Writing Canvas Typography
            </label>
            <select
              value={editorFont}
              onChange={(e) => setEditorFont(e.target.value as any)}
              className="w-full p-2.5 rounded-lg bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
            >
              <option value="serif">Editorial Serif (Lora)</option>
              <option value="sans">Modern Sans (Plus Jakarta Sans)</option>
            </select>
          </div>

          {/* Daily Reminder */}
          <div className="space-y-1">
            <label className="block text-stone-700 dark:text-stone-300 font-medium flex items-center justify-between">
              <span>Daily Reminder Notification</span>
              <input
                type="checkbox"
                checked={reminderEnabled}
                onChange={(e) => setReminderEnabled(e.target.checked)}
                className="rounded text-stone-900"
              />
            </label>
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                disabled={!reminderEnabled}
                className="p-2 rounded-lg bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 flex-1 disabled:opacity-50"
              />
              <button
                type="button"
                onClick={handleTestNotification}
                className="px-2.5 py-2 text-stone-600 dark:text-stone-300 bg-stone-100 dark:bg-stone-800 rounded-lg hover:bg-stone-200 transition-colors shrink-0"
                title="Send test notification"
              >
                <Bell className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <button
          onClick={handleSaveProfileAndAppearance}
          className="px-4 py-2 text-xs font-medium bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 rounded-lg hover:opacity-90"
        >
          Save Preferences
        </button>
      </div>

      {/* Danger Zone */}
      <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-rose-200/80 dark:border-rose-950 shadow-2xs space-y-3">
        <h2 className="text-sm font-semibold text-rose-700 dark:text-rose-400 flex items-center gap-2">
          <Trash2 className="w-4 h-4" />
          <span>Danger Zone: Clear Local Data</span>
        </h2>
        <p className="text-xs text-stone-500">
          Permanently erase all entries, goals, and reviews stored on this device.
        </p>

        {showClearConfirm ? (
          <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 space-y-3 text-xs">
            <p className="text-rose-900 dark:text-rose-200 font-medium">
              Type <strong className="font-mono">delete all</strong> below to confirm permanent deletion:
            </p>
            <input
              type="text"
              value={clearInput}
              onChange={(e) => setClearInput(e.target.value)}
              placeholder="delete all"
              className="w-full p-2 rounded-lg bg-white dark:bg-stone-900 border border-rose-300 dark:border-rose-800"
            />
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={handleClearAllData}
                disabled={clearInput.toLowerCase() !== 'delete all'}
                className="px-4 py-1.5 text-xs font-medium bg-rose-600 hover:bg-rose-700 text-white rounded-lg disabled:opacity-40"
              >
                Permanently Clear Everything
              </button>
              <button
                onClick={() => { setShowClearConfirm(false); setClearInput(''); }}
                className="px-3 py-1.5 text-stone-500 hover:text-stone-700"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowClearConfirm(true)}
            className="px-3.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-lg transition-colors"
          >
            Clear All Data...
          </button>
        )}
      </div>
    </div>
  );
};
