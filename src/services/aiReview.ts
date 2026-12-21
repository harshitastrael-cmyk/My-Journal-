import { GoogleGenAI } from '@google/genai';
import { JournalEntry } from '../types/journal';

export interface ReviewSynthesis {
  summary: string;
  keyThemes: string[];
  gratitudeHighlights: string[];
  encouragement: string;
  source: 'ai' | 'algorithmic';
}

export function generateAlgorithmicSummary(entries: JournalEntry[], periodName: string): ReviewSynthesis {
  if (entries.length === 0) {
    return {
      summary: `No entries recorded during this ${periodName}. A clean slate awaits your upcoming reflections.`,
      keyThemes: ['Beginning a fresh cycle'],
      gratitudeHighlights: [],
      encouragement: 'Even a single line written each day builds clarity over time.',
      source: 'algorithmic',
    };
  }

  const totalWords = entries.reduce((acc, e) => acc + (e.wordCount || 0), 0);
  const moods = entries.map(e => e.mood).filter(Boolean);
  const positiveCount = moods.filter(m => m === 'very-positive' || m === 'positive').length;
  
  // Collect gratitude
  const allGratitudes = entries.flatMap(e => e.gratitudeNotes || []).filter(g => g.trim().length > 0);
  // Collect emotions
  const allEmotions = entries.flatMap(e => e.emotions || []);
  const emotionCounts: Record<string, number> = {};
  allEmotions.forEach(em => { emotionCounts[em] = (emotionCounts[em] || 0) + 1; });
  const topEmotions = Object.entries(emotionCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([em]) => em);

  // Collect tags
  const allTags = entries.flatMap(e => e.tags || []);
  const tagCounts: Record<string, number> = {};
  allTags.forEach(t => { tagCounts[t] = (tagCounts[t] || 0) + 1; });
  const topTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([t]) => t);

  const moodSummary = moods.length > 0 
    ? `${positiveCount} out of ${moods.length} logged days were positive or joyful.` 
    : 'Mood tracking was kept flexible.';

  const summary = `During this ${periodName}, you recorded ${entries.length} journal ${entries.length === 1 ? 'entry' : 'entries'} comprising ${totalWords.toLocaleString()} total words. ${moodSummary} Common themes centered around ${topTags.length > 0 ? topTags.join(', ') : 'everyday life and self-reflection'}.`;

  return {
    summary,
    keyThemes: topTags.length > 0 ? topTags : ['Self-Reflection', 'Everyday Awareness'],
    gratitudeHighlights: allGratitudes.slice(0, 4),
    encouragement: 'By recording your honest thoughts, you give yourself the gift of clarity and self-compassion.',
    source: 'algorithmic',
  };
}

export async function generateGeminiReviewSummary(
  entries: JournalEntry[],
  periodName: string
): Promise<ReviewSynthesis> {
  const apiKey = (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) || 
    (import.meta as any).env?.VITE_GEMINI_API_KEY || 
    (import.meta as any).env?.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    // Graceful fallback to algorithmic synthesis
    return generateAlgorithmicSummary(entries, periodName);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    // Anonymized excerpts: pass only titles, moods, and content snippets to respect brevity
    const contextLines = entries.slice(0, 15).map(e => {
      const cleanContent = e.content.replace(/<[^>]+>/g, ' ').slice(0, 250);
      return `Date: ${e.date} | Mood: ${e.mood || 'none'} | Title: ${e.title} | Content: ${cleanContent}`;
    }).join('\n');

    const prompt = `You are a thoughtful, compassionate personal journaling companion reviewing a user's private reflections for a ${periodName} review.
Analyze the following journal entry summaries:
${contextLines}

Instructions:
1. Provide a gentle 2-3 sentence overview highlighting patterns, growth, and how the user navigated the period.
2. List 2 to 4 key recurring themes.
3. Extract up to 3 notable gratitude or positive moments mentioned.
4. Provide a 1-sentence mindful word of encouragement.
5. Do NOT invent or hallucinate any events not mentioned. Return valid JSON only in this exact format:
{
  "summary": "...",
  "keyThemes": ["theme 1", "theme 2"],
  "gratitudeHighlights": ["item 1", "item 2"],
  "encouragement": "..."
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const text = response.text?.trim();
    if (text) {
      const parsed = JSON.parse(text);
      return {
        summary: parsed.summary || 'A meaningful period of reflection and progress.',
        keyThemes: parsed.keyThemes || ['Reflection', 'Personal Growth'],
        gratitudeHighlights: parsed.gratitudeHighlights || [],
        encouragement: parsed.encouragement || 'Keep showing up for yourself with patience and grace.',
        source: 'ai',
      };
    }
    return generateAlgorithmicSummary(entries, periodName);
  } catch (err) {
    console.warn('Gemini review generation fallback to local algorithm:', err);
    return generateAlgorithmicSummary(entries, periodName);
  }
}
