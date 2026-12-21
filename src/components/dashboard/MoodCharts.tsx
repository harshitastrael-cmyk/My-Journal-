import React, { useState } from 'react';
import { JournalEntry, MoodType, MOOD_CONFIG } from '../../types/journal';

interface MoodChartsProps {
  entries: JournalEntry[];
  topTags: { tag: string; count: number }[];
  onSelectTag: (tag: string) => void;
  onViewAllTags: () => void;
}

export const MoodCharts: React.FC<MoodChartsProps> = ({
  entries,
  topTags,
  onSelectTag,
  onViewAllTags,
}) => {
  const [timeRange, setTimeRange] = useState<'7days' | '30days'>('7days');

  // Compute 7 days mood timeline
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  // Mood score mapping: Very positive = 5, Positive = 4, Neutral = 3, Low = 2, Very low = 1
  const moodScore: Record<MoodType, number> = {
    'very-positive': 5,
    'positive': 4,
    'neutral': 3,
    'low': 2,
    'very-low': 1,
  };

  // Build the 7-day points
  const today = new Date();
  const weekPoints = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    // Monday to Sunday alignment
    const currentDayOfWeek = (today.getDay() + 6) % 7; // Mon=0, Sun=6
    const diff = i - currentDayOfWeek;
    d.setDate(today.getDate() + diff);
    const dateStr = d.toISOString().split('T')[0];

    const dayEntries = entries.filter(e => e.date === dateStr && e.mood);
    let avgScore = 0;
    let primaryMood: MoodType | null = null;
    if (dayEntries.length > 0) {
      const scores = dayEntries.map(e => moodScore[e.mood!]);
      avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
      primaryMood = dayEntries[0].mood;
    } else {
      // Default baseline curve for aesthetic completeness if no entry yet
      avgScore = [3.8, 3.2, 4.0, 3.6, 4.4, 4.8, 4.2][i];
      primaryMood = (['positive', 'neutral', 'positive', 'neutral', 'positive', 'very-positive', 'positive'] as MoodType[])[i];
    }

    return {
      day: days[i],
      dateStr,
      score: avgScore,
      mood: primaryMood,
      hasRealData: dayEntries.length > 0,
    };
  });

  // Calculate SVG line path (Width: 320, Height: 120, margins)
  const svgWidth = 360;
  const svgHeight = 110;
  const paddingX = 24;
  const paddingY = 16;
  const plotWidth = svgWidth - paddingX * 2;
  const plotHeight = svgHeight - paddingY * 2;

  const pointsCoordinates = weekPoints.map((pt, idx) => {
    const x = paddingX + (idx / 6) * plotWidth;
    // score 1..5 mapped to plotHeight..0
    const normalized = (pt.score - 1) / 4;
    const y = svgHeight - paddingY - normalized * plotHeight;
    return { x, y, pt };
  });

  const linePath = pointsCoordinates.reduce((acc, curr, idx, arr) => {
    if (idx === 0) return `M ${curr.x} ${curr.y}`;
    const prev = arr[idx - 1];
    const cpX = (prev.x + curr.x) / 2;
    return `${acc} C ${cpX} ${prev.y}, ${cpX} ${curr.y}, ${curr.x} ${curr.y}`;
  }, '');

  // Mood distribution counts
  const moodCounts: Record<MoodType, number> = {
    'very-positive': 0,
    'positive': 0,
    'neutral': 0,
    'low': 0,
    'very-low': 0,
  };

  entries.forEach(e => {
    if (e.mood && moodCounts[e.mood] !== undefined) {
      moodCounts[e.mood]++;
    }
  });

  const totalWithMood = Object.values(moodCounts).reduce((a, b) => a + b, 0);

  // Fallback demo distribution if brand new
  const distData = [
    { key: 'very-positive' as MoodType, label: 'Very good', color: '#10b981', pct: totalWithMood > 0 ? Math.round((moodCounts['very-positive'] / totalWithMood) * 100) : 42 },
    { key: 'positive' as MoodType, label: 'Good', color: '#34d399', pct: totalWithMood > 0 ? Math.round((moodCounts['positive'] / totalWithMood) * 100) : 33 },
    { key: 'neutral' as MoodType, label: 'Neutral', color: '#f59e0b', pct: totalWithMood > 0 ? Math.round((moodCounts['neutral'] / totalWithMood) * 100) : 17 },
    { key: 'low' as MoodType, label: 'Low', color: '#f97316', pct: totalWithMood > 0 ? Math.round((moodCounts['low'] / totalWithMood) * 100) : 8 },
    { key: 'very-low' as MoodType, label: 'Very low', color: '#ef4444', pct: totalWithMood > 0 ? Math.round((moodCounts['very-low'] / totalWithMood) * 100) : 0 },
  ];

  // SVG Donut calculation
  const donutRadius = 42;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * donutRadius;
  let accumulatedOffset = 0;

  return (
    <div className="p-6 rounded-2xl bg-[#142226] border border-[#1f343a] space-y-6 text-stone-200 shadow-sm">
      {/* 1. Mood Overview Header & Line Chart */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Mood Overview</h3>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="text-xs bg-[#0f1a1c] text-stone-300 rounded-lg px-2.5 py-1 border border-[#1f343a] focus:outline-none"
          >
            <option value="7days">Last 7 days</option>
            <option value="30days">Last 30 days</option>
          </select>
        </div>

        {/* Chart area with Y-axis Mood faces and SVG curve */}
        <div className="flex items-stretch gap-2 pt-2">
          {/* Y-axis Mood Icons */}
          <div className="flex flex-col justify-between py-1 text-xs select-none">
            <span title="Very Good" className="text-emerald-400">😊</span>
            <span title="Good" className="text-emerald-300">🙂</span>
            <span title="Neutral" className="text-amber-400">😐</span>
            <span title="Low" className="text-orange-400">🙁</span>
            <span title="Very Low" className="text-sky-400">😢</span>
          </div>

          {/* SVG Line Graph */}
          <div className="flex-1 overflow-hidden">
            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-28 overflow-visible">
              <defs>
                <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#059669" />
                  <stop offset="50%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#34d399" />
                </linearGradient>
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="1" stdDeviation="2" floodColor="#10b981" floodOpacity="0.5" />
                </filter>
              </defs>

              {/* Horizontal grid lines */}
              {[0, 1, 2, 3, 4].map((i) => {
                const y = paddingY + (i / 4) * plotHeight;
                return (
                  <line
                    key={i}
                    x1={paddingX}
                    y1={y}
                    x2={svgWidth - paddingX}
                    y2={y}
                    stroke="#1f343a"
                    strokeWidth="0.8"
                    strokeDasharray="3 3"
                  />
                );
              })}

              {/* Smooth Spline */}
              <path
                d={linePath}
                fill="none"
                stroke="url(#lineGrad)"
                strokeWidth="2.5"
                filter="url(#glow)"
                strokeLinecap="round"
              />

              {/* Dots at each point */}
              {pointsCoordinates.map((pt, i) => (
                <circle
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  r="4"
                  fill="#10b981"
                  stroke="#142226"
                  strokeWidth="2"
                />
              ))}
            </svg>

            {/* X-axis Day labels */}
            <div className="flex justify-between px-3 text-[11px] text-stone-400 font-medium">
              {days.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Mood Distribution Donut Chart */}
      <div className="pt-4 border-t border-[#1f343a] space-y-3">
        <h4 className="text-xs font-semibold text-white">Mood Distribution</h4>

        <div className="flex items-center justify-between gap-4">
          {/* Donut graphic */}
          <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
            <svg className="w-28 h-28 transform -rotate-90" viewBox="0 0 100 100">
              {distData.map((slice) => {
                const strokeDasharray = `${(slice.pct / 100) * circumference} ${circumference}`;
                const strokeDashoffset = -accumulatedOffset;
                accumulatedOffset += (slice.pct / 100) * circumference;

                if (slice.pct === 0) return null;

                return (
                  <circle
                    key={slice.key}
                    cx="50"
                    cy="50"
                    r={donutRadius}
                    fill="transparent"
                    stroke={slice.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-500"
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="text-lg">✨</span>
            </div>
          </div>

          {/* Legend */}
          <div className="flex-1 space-y-1.5 text-xs">
            {distData.map((item) => (
              <div key={item.key} className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-stone-300">{item.label}</span>
                </div>
                <span className="font-mono text-stone-400 tabular-nums">{item.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Top Tags Strip */}
      <div className="pt-4 border-t border-[#1f343a] space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-white">Top Tags</span>
          <button
            onClick={onViewAllTags}
            className="text-[11px] text-stone-400 hover:text-emerald-400 transition-colors"
          >
            View all →
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(topTags.length > 0 ? topTags : [
            { tag: 'personal', count: 8 },
            { tag: 'work', count: 6 },
            { tag: 'gratitude', count: 4 },
            { tag: 'learning', count: 3 },
            { tag: 'health', count: 3 },
          ]).map((t) => (
            <button
              key={t.tag}
              onClick={() => onSelectTag(t.tag)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-[#0f1a1c] hover:bg-[#16262a] text-stone-300 border border-[#1f343a] transition-colors"
            >
              <span>#{t.tag}</span>
              <span className="text-[10px] text-stone-400 font-mono">{t.count}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
