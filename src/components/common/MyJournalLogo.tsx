import React from 'react';

interface MyJournalLogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
}

export const MyJournalLogo: React.FC<MyJournalLogoProps> = ({
  className = '',
  size = 40,
  showText = false,
}) => {
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      {/* SVG Emblem matching the uploaded logo: Open book, feather quill, 4-point star & circular ring */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-md select-none"
      >
        <defs>
          <linearGradient id="circleGrad" x1="20" y1="20" x2="180" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#142629" />
            <stop offset="100%" stopColor="#081012" />
          </linearGradient>

          <linearGradient id="ringGrad" x1="40" y1="20" x2="160" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#10b981" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#064e3b" stopOpacity="0.3" />
          </linearGradient>

          <linearGradient id="pageLeftGrad" x1="60" y1="80" x2="98" y2="135" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="40%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>

          <linearGradient id="pageRightGrad" x1="140" y1="80" x2="102" y2="135" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="60%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>

          <linearGradient id="quillGrad" x1="100" y1="130" x2="140" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#065f46" />
            <stop offset="40%" stopColor="#10b981" />
            <stop offset="85%" stopColor="#6ee7b7" />
            <stop offset="100%" stopColor="#a7f3d0" />
          </linearGradient>

          <filter id="starGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Circular Emblem Frame */}
        <circle cx="100" cy="100" r="92" fill="url(#circleGrad)" stroke="url(#ringGrad)" strokeWidth="2.5" />

        {/* Inner Subtle Accent Ring */}
        <circle cx="100" cy="100" r="84" stroke="#10b981" strokeOpacity="0.2" strokeWidth="1" strokeDasharray="4 2" />

        {/* 4-Point Shining North Star */}
        <g filter="url(#starGlow)">
          <path
            d="M 106 46 Q 106 54 114 54 Q 106 54 106 62 Q 106 54 98 54 Q 106 54 106 46 Z"
            fill="#ffffff"
          />
        </g>

        {/* Book Base / Hardcover Border */}
        <path
          d="M 52 92 L 52 136 C 70 134 88 138 100 148 C 112 138 130 134 148 136 L 148 92 C 132 90 114 94 100 102 C 86 94 68 90 52 92 Z"
          fill="#0a1517"
          stroke="#334155"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />

        {/* Left Book Page */}
        <path
          d="M 56 94 C 72 92 88 97 100 144 C 86 137 70 134 56 135 Z"
          fill="url(#pageLeftGrad)"
          stroke="#475569"
          strokeWidth="1"
        />

        {/* Left Page Edge Highlight */}
        <path
          d="M 58 97 L 58 133"
          stroke="#ffffff"
          strokeWidth="1.5"
          strokeOpacity="0.6"
        />

        {/* Right Book Page (Underneath Quill) */}
        <path
          d="M 144 94 C 128 92 112 97 100 144 C 114 137 130 134 144 135 Z"
          fill="url(#pageRightGrad)"
          stroke="#475569"
          strokeWidth="1"
        />

        {/* Right Page Edge Highlight */}
        <path
          d="M 142 97 L 142 133"
          stroke="#ffffff"
          strokeWidth="1.5"
          strokeOpacity="0.4"
        />

        {/* Center Spine Crease */}
        <path
          d="M 100 102 L 100 145"
          stroke="#0f172a"
          strokeWidth="2.5"
        />

        {/* Elegant Feather Quill rising from spine to top right */}
        {/* Main Leaf/Quill Body */}
        <path
          d="M 100 144 C 101 128 103 108 108 92 C 114 74 124 64 142 58 C 138 72 138 90 130 106 C 122 120 110 134 100 144 Z"
          fill="url(#quillGrad)"
          stroke="#10b981"
          strokeWidth="1.2"
        />

        {/* Quill Spine / Shaft */}
        <path
          d="M 100 144 C 104 126 112 100 125 78 C 132 68 138 61 142 58"
          stroke="#ffffff"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity="0.9"
        />

        {/* Delicate Feather Vane Ribs */}
        <path d="M 116 94 Q 124 93 131 99" stroke="#ffffff" strokeWidth="0.8" strokeOpacity="0.6" />
        <path d="M 120 86 Q 128 84 135 90" stroke="#ffffff" strokeWidth="0.8" strokeOpacity="0.6" />
        <path d="M 125 77 Q 132 75 138 80" stroke="#ffffff" strokeWidth="0.8" strokeOpacity="0.6" />
      </svg>

      {/* Optional Typography Lockup */}
      {showText && (
        <div className="flex flex-col justify-center leading-none">
          <span className="text-xl font-serif font-bold tracking-tight text-white">
            MyJournal
          </span>
          <span className="text-[9px] font-sans font-medium tracking-[0.25em] text-emerald-400/90 uppercase mt-1">
            Reflect • Grow • Be Better
          </span>
        </div>
      )}
    </div>
  );
};
