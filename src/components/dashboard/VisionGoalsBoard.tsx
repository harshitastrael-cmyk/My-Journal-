import React, { useState } from 'react';
import {
  Target,
  Sparkles,
  Camera,
  Upload,
  Edit3,
  Check,
  X,
  Plus,
  RefreshCw,
  Image as ImageIcon
} from 'lucide-react';
import { VisionGoalPhoto } from '../../types/journal';

interface VisionGoalsBoardProps {
  visionPhotos: VisionGoalPhoto[];
  onUpdateVisionPhotos: (photos: VisionGoalPhoto[]) => Promise<void>;
}

// High-quality offline-ready preset inspirations for common life goals
const PRESET_GOAL_PHOTOS = [
  {
    category: 'Fitness & Health',
    title: '🏃 Daily Peak Fitness & Health',
    imageUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80',
    targetNote: 'Consistent workouts, clean diet, mental strength',
  },
  {
    category: 'Career & Tech',
    title: '💻 Software Engineer & Creative Success',
    imageUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80',
    targetNote: 'Build impactful products & master programming',
  },
  {
    category: 'Travel & Freedom',
    title: '🏔️ Peaceful Mind, Freedom & Travel',
    imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80',
    targetNote: 'Explore beautiful mountains & live with inner peace',
  },
  {
    category: 'Knowledge & Books',
    title: '📚 Deep Learning & Continuous Growth',
    imageUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80',
    targetNote: 'Read 20+ books this year and sharpen my mind',
  },
  {
    category: 'Dream Home & Family',
    title: '🏡 Cozy Dream Home & Family Peace',
    imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80',
    targetNote: 'Provide comfort, security & joy for my loved ones',
  },
  {
    category: 'Mindfulness & Meditation',
    title: '🧘 Serenity, Focus & Calm Presence',
    imageUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80',
    targetNote: 'Begin each morning with stillness and clarity',
  },
];

export const VisionGoalsBoard: React.FC<VisionGoalsBoardProps> = ({
  visionPhotos,
  onUpdateVisionPhotos,
}) => {
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number>(0);
  const [draftPhotos, setDraftPhotos] = useState<VisionGoalPhoto[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Ensure always exactly 3 slots
  const currentSlots: VisionGoalPhoto[] = [
    visionPhotos[0] || PRESET_GOAL_PHOTOS[0],
    visionPhotos[1] || PRESET_GOAL_PHOTOS[1],
    visionPhotos[2] || PRESET_GOAL_PHOTOS[2],
  ];

  const handleOpenModal = (slotIndex: number = 0) => {
    setSelectedSlotIndex(slotIndex);
    setDraftPhotos(JSON.parse(JSON.stringify(currentSlots)));
    setSaveSuccess(false);
    setIsCustomizeOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, slotIdx: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Read as Base64 so it works completely offline and persists locally
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Url = event.target?.result as string;
      if (base64Url) {
        setDraftPhotos((prev) => {
          const next = [...prev];
          next[slotIdx] = {
            ...next[slotIdx],
            imageUrl: base64Url,
          };
          return next;
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplyPreset = (preset: typeof PRESET_GOAL_PHOTOS[0], slotIdx: number) => {
    setDraftPhotos((prev) => {
      const next = [...prev];
      next[slotIdx] = {
        ...next[slotIdx],
        title: preset.title,
        imageUrl: preset.imageUrl,
        category: preset.category,
        targetNote: preset.targetNote,
      };
      return next;
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onUpdateVisionPhotos(draftPhotos);
      setSaveSuccess(true);
      setTimeout(() => {
        setIsCustomizeOpen(false);
        setSaveSuccess(false);
      }, 700);
    } catch (err) {
      console.error('Failed to save vision board:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      {/* 🎯 3 Goal Vision Photos Banner */}
      <div className="p-5 rounded-2xl bg-[#142226] border border-[#1f343a] space-y-3.5 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Target className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <span>My Life Goals & Vision Board</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-normal">
                  3 Daily Reminders
                </span>
              </h2>
              <p className="text-[11px] text-stone-400">
                Remember your top goals every time you open your journal
              </p>
            </div>
          </div>

          <button
            onClick={() => handleOpenModal(0)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:text-white bg-emerald-950/60 hover:bg-emerald-800/60 border border-emerald-500/30 rounded-xl transition-all"
            title="Customize your 3 goal photos"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Customize Photos</span>
          </button>
        </div>

        {/* 3 Photo Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
          {currentSlots.map((goal, idx) => (
            <div
              key={goal.id || idx}
              onClick={() => handleOpenModal(idx)}
              className="group relative h-40 sm:h-44 rounded-xl overflow-hidden border border-[#223b42] hover:border-emerald-500/60 transition-all cursor-pointer shadow-sm hover:shadow-md bg-[#0f191c]"
            >
              {/* Background Goal Image */}
              <img
                src={goal.imageUrl}
                alt={goal.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                onError={(e) => {
                  // Fallback if image fails to load
                  (e.target as HTMLImageElement).src = PRESET_GOAL_PHOTOS[idx % PRESET_GOAL_PHOTOS.length].imageUrl;
                }}
              />

              {/* Gradient Scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

              {/* Slot Badge */}
              <div className="absolute top-2.5 left-2.5 flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-xs border border-white/10 text-[10px] text-stone-200">
                <span className="font-bold text-emerald-400">#{idx + 1}</span>
                <span className="text-stone-300">{goal.category || 'Goal'}</span>
              </div>

              {/* Edit Icon on Hover */}
              <div className="absolute top-2.5 right-2.5 w-6 h-6 rounded-md bg-black/60 backdrop-blur-xs text-white/80 group-hover:text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Edit3 className="w-3 h-3" />
              </div>

              {/* Bottom Content / Goal Title */}
              <div className="absolute bottom-0 inset-x-0 p-3 space-y-1">
                <p className="text-xs font-semibold text-white line-clamp-2 leading-snug drop-shadow-xs">
                  {goal.title}
                </p>
                {goal.targetNote && (
                  <p className="text-[10px] text-stone-300 line-clamp-1 opacity-90">
                    {goal.targetNote}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 🖼️ Customize Vision Photos Modal */}
      {isCustomizeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-3xl rounded-2xl bg-[#121e21] border border-[#233a41] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#1f343a]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">
                    Customize Your 3 Goal & Vision Photos
                  </h3>
                  <p className="text-xs text-stone-400">
                    Upload your own goal photos or pick preset inspirations. Stored 100% offline!
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsCustomizeOpen(false)}
                className="p-1.5 text-stone-400 hover:text-white rounded-lg hover:bg-[#1a2b30]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Slot Switcher Tabs */}
              <div className="flex items-center gap-2 p-1 rounded-xl bg-[#0b1315] border border-[#1f343a]">
                {[0, 1, 2].map((idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedSlotIndex(idx)}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-2 ${
                      selectedSlotIndex === idx
                        ? 'bg-emerald-700 text-white shadow-sm'
                        : 'text-stone-400 hover:text-stone-200 hover:bg-[#152327]'
                    }`}
                  >
                    <span>Goal Photo #{idx + 1}</span>
                    <span className="text-[10px] opacity-75 truncate max-w-[80px]">
                      {draftPhotos[idx]?.category || ''}
                    </span>
                  </button>
                ))}
              </div>

              {/* Active Slot Editor */}
              {draftPhotos[selectedSlotIndex] && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                  {/* Left Column: Preview & Upload */}
                  <div className="md:col-span-5 space-y-3">
                    <label className="text-xs font-semibold text-stone-300 block">
                      Card Preview
                    </label>
                    <div className="relative h-48 rounded-xl overflow-hidden border border-[#2a454d] bg-black/40 shadow-inner">
                      <img
                        src={draftPhotos[selectedSlotIndex].imageUrl}
                        alt="Goal preview"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                      <div className="absolute bottom-0 inset-x-0 p-3">
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/30 text-emerald-300 font-medium">
                          {draftPhotos[selectedSlotIndex].category || 'Goal'}
                        </span>
                        <p className="text-xs font-bold text-white mt-1">
                          {draftPhotos[selectedSlotIndex].title || 'Your Goal Title'}
                        </p>
                      </div>
                    </div>

                    {/* Upload Custom Image from Device Button */}
                    <div className="pt-1">
                      <label className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl bg-[#18282c] hover:bg-[#1f343a] border border-[#2a454d] text-emerald-300 hover:text-emerald-200 text-xs font-medium cursor-pointer transition-colors">
                        <Upload className="w-4 h-4" />
                        <span>Upload Photo from Device (Offline)</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileChange(e, selectedSlotIndex)}
                          className="hidden"
                        />
                      </label>
                      <p className="text-[10px] text-stone-500 mt-1 text-center">
                        Supports JPG, PNG, WEBP. Saved directly to device offline storage.
                      </p>
                    </div>
                  </div>

                  {/* Right Column: Goal Details & Preset Options */}
                  <div className="md:col-span-7 space-y-4">
                    {/* Goal Title Input */}
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-300">
                        Goal Title / Affirmation:
                      </label>
                      <input
                        type="text"
                        value={draftPhotos[selectedSlotIndex].title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraftPhotos((prev) => {
                            const next = [...prev];
                            next[selectedSlotIndex] = { ...next[selectedSlotIndex], title: val };
                            return next;
                          });
                        }}
                        placeholder="e.g. 🏃 10K Marathon / 💼 Lead Engineer / 🏡 Dream Home"
                        className="w-full px-3 py-2 rounded-xl bg-[#0b1315] border border-[#233a41] text-xs text-white placeholder-stone-500 focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    {/* Goal Category / Tag */}
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-300">
                        Category / Theme:
                      </label>
                      <input
                        type="text"
                        value={draftPhotos[selectedSlotIndex].category || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraftPhotos((prev) => {
                            const next = [...prev];
                            next[selectedSlotIndex] = { ...next[selectedSlotIndex], category: val };
                            return next;
                          });
                        }}
                        placeholder="e.g. Health, Career, Mindfulness, Travel"
                        className="w-full px-3 py-2 rounded-xl bg-[#0b1315] border border-[#233a41] text-xs text-white placeholder-stone-500 focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    {/* Reminder Note */}
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-300">
                        Why this matters to me (Reminder Note):
                      </label>
                      <input
                        type="text"
                        value={draftPhotos[selectedSlotIndex].targetNote || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraftPhotos((prev) => {
                            const next = [...prev];
                            next[selectedSlotIndex] = { ...next[selectedSlotIndex], targetNote: val };
                            return next;
                          });
                        }}
                        placeholder="e.g. Daily consistency leads to huge achievements"
                        className="w-full px-3 py-2 rounded-xl bg-[#0b1315] border border-[#233a41] text-xs text-white placeholder-stone-500 focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    {/* Or Pick From Curated Presets */}
                    <div className="space-y-2 pt-2 border-t border-[#1f343a]">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-stone-300">
                          Or Choose from Inspirational Presets:
                        </label>
                        <span className="text-[10px] text-stone-400">Click to apply</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {PRESET_GOAL_PHOTOS.map((preset, pIdx) => (
                          <button
                            key={pIdx}
                            type="button"
                            onClick={() => handleApplyPreset(preset, selectedSlotIndex)}
                            className="p-2 rounded-lg bg-[#0e181b] hover:bg-[#17272b] border border-[#21353c] text-left transition-colors flex items-center gap-2 group"
                          >
                            <img
                              src={preset.imageUrl}
                              alt={preset.category}
                              className="w-8 h-8 rounded-md object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-[11px] font-medium text-stone-200 group-hover:text-emerald-300 truncate">
                                {preset.category}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-[#1f343a] bg-[#0c1417]">
              {saveSuccess ? (
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 animate-fade-in">
                  <Check className="w-4 h-4" />
                  <span>3 Goal Photos Saved to Dashboard!</span>
                </div>
              ) : (
                <p className="text-[11px] text-stone-400">
                  Visible every time you launch your journal.
                </p>
              )}

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsCustomizeOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-stone-400 hover:text-white rounded-xl hover:bg-[#19292d]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-all shadow-sm active:scale-95"
                >
                  {isSaving ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>Save Vision Photos</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
