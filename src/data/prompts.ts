import { ReflectionPrompt } from '../types/journal';

export const PROMPTS_BANK: ReflectionPrompt[] = [
  {
    id: 'p-1',
    category: 'daily',
    question: 'What was the single most memorable or meaningful part of today?'
  },
  {
    id: 'p-2',
    category: 'gratitude',
    question: 'What three ordinary, small comforts brought you ease or joy today?'
  },
  {
    id: 'p-3',
    category: 'learning',
    question: 'What challenged you today, and what did it reveal about your resilience?'
  },
  {
    id: 'p-4',
    category: 'growth',
    question: 'What did you do today that moved your life or peace of mind forward?'
  },
  {
    id: 'p-5',
    category: 'mindfulness',
    question: 'Where did you feel tension or joy in your body today, and what triggered it?'
  },
  {
    id: 'p-6',
    category: 'daily',
    question: 'If you could relive one moment from today with full presence, which one would it be?'
  },
  {
    id: 'p-7',
    category: 'learning',
    question: 'What is one lesson from today you want your future self to remember?'
  },
  {
    id: 'p-8',
    category: 'gratitude',
    question: 'Who showed you kindness, patience, or understanding recently?'
  },
  {
    id: 'p-9',
    category: 'growth',
    question: 'What expectation did you let go of today, and how did it feel?'
  },
  {
    id: 'p-10',
    category: 'daily',
    question: 'What is one simple intention or mindset you want to carry into tomorrow?'
  },
  {
    id: 'p-11',
    category: 'mindfulness',
    question: 'What thoughts occupied your mind today that you are ready to put down?'
  },
  {
    id: 'p-12',
    category: 'growth',
    question: 'In what subtle way did you stay true to your values today?'
  }
];

export function getRandomPrompt(category?: string): ReflectionPrompt {
  const filtered = category && category !== 'all'
    ? PROMPTS_BANK.filter(p => p.category === category)
    : PROMPTS_BANK;
  return filtered[Math.floor(Math.random() * filtered.length)] || PROMPTS_BANK[0];
}
