import React from 'react';
import { X, Heart, Sparkles, Feather, ShieldCheck } from 'lucide-react';
import { MyJournalLogo } from '../common/MyJournalLogo';

interface AboutCreatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutCreatorModal: React.FC<AboutCreatorModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-fade-in">
      <div className="w-full max-w-lg rounded-2xl bg-[#0f1a1c] border border-[#1f343a] p-6 sm:p-8 shadow-2xl text-stone-100 relative space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-[#16262a] transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Logo Emblem Showcase */}
        <div className="flex flex-col items-center justify-center pt-2 pb-3 border-b border-[#1f343a] text-center">
          <MyJournalLogo size={76} showText={true} />
        </div>

        {/* Creator Header with Avatar & Name */}
        <div className="flex items-center gap-4 pb-2">
          <div className="w-13 h-13 rounded-full bg-emerald-950/80 border-2 border-emerald-500/50 flex items-center justify-center text-emerald-400 font-serif font-bold text-lg shadow-inner shrink-0">
            HT
          </div>
          <div>
            <h2 className="text-xl font-serif font-bold tracking-tight text-white flex items-center gap-2">
              <span>Harshit Tripathi</span>
              <Sparkles className="w-4 h-4 text-emerald-400" />
            </h2>
            <p className="text-xs text-emerald-400/90 font-medium">
              Creator of MyJournal
            </p>
          </div>
        </div>

        {/* Content as explicitly requested by user */}
        <div className="space-y-4 text-sm text-stone-300 leading-relaxed font-sans">
          <p>
            <strong className="text-white">MyJournal</strong> was created with a simple idea: to make self-reflection a meaningful part of everyday life. I believe that every day holds something worth remembering, every experience has something to teach us, and every thought deserves a place to be understood.
          </p>

          <p>
            I built MyJournal to create a calm, private space where people can capture their thoughts, reflect on their experiences, track their growth, and reconnect with themselves — one day at a time.
          </p>

          <div className="p-4 rounded-xl bg-[#142226] border border-[#1f343a]/80 text-center space-y-1">
            <p className="font-semibold text-emerald-300 text-sm">
              Small steps. Honest reflections. Meaningful growth.
            </p>
            <p className="text-xs text-stone-400 italic">
              — Harshit Tripathi
            </p>
          </div>
        </div>

        {/* Privacy Note & Footer */}
        <div className="pt-2 flex items-center justify-between text-xs text-stone-400 border-t border-[#1f343a]">
          <span className="flex items-center gap-1.5 text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>100% Local & Private to You</span>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs transition-colors shadow-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
