import React, { useState } from 'react';
import { Lock, Delete, ShieldCheck } from 'lucide-react';

interface PasscodeLockProps {
  passcodeHash: string;
  onUnlock: () => void;
}

export const PasscodeLock: React.FC<PasscodeLockProps> = ({ passcodeHash, onUnlock }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleDigit = (digit: string) => {
    if (pin.length < 4) {
      const nextPin = pin + digit;
      setPin(nextPin);
      setError(false);

      if (nextPin.length === 4) {
        verifyPin(nextPin);
      }
    }
  };

  const verifyPin = (inputPin: string) => {
    // Simple verification check
    if (btoa(inputPin) === passcodeHash || inputPin === passcodeHash) {
      onUnlock();
    } else {
      setError(true);
      setTimeout(() => {
        setPin('');
        setError(false);
      }, 700);
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
    setError(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-100 dark:bg-stone-950 p-4">
      <div className="w-full max-w-xs text-center">
        <div className="mx-auto w-12 h-12 rounded-full bg-stone-200 dark:bg-stone-800 flex items-center justify-center text-stone-700 dark:text-stone-300 mb-4">
          <Lock className="w-5 h-5" />
        </div>

        <h2 className="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 mb-1">
          Solace Journal
        </h2>
        <p className="text-xs text-stone-500 dark:text-stone-400 mb-8">
          Enter your 4-digit passcode to unlock your journal
        </p>

        {/* PIN Indicators */}
        <div className={`flex justify-center gap-4 mb-8 ${error ? 'animate-shake' : ''}`}>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${
                i < pin.length
                  ? error
                    ? 'bg-rose-500 scale-110'
                    : 'bg-stone-900 dark:bg-stone-100 scale-110'
                  : 'border border-stone-300 dark:border-stone-700 bg-transparent'
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="text-xs text-rose-600 dark:text-rose-400 mb-4">
            Incorrect passcode. Try again.
          </p>
        )}

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              onClick={() => handleDigit(digit)}
              className="h-14 rounded-xl text-lg font-medium text-stone-800 dark:text-stone-200 bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-800/80 active:scale-95 transition-transform"
            >
              {digit}
            </button>
          ))}
          <div className="flex items-center justify-center text-xs text-stone-400">
            <ShieldCheck className="w-4 h-4 opacity-40" />
          </div>
          <button
            onClick={() => handleDigit('0')}
            className="h-14 rounded-xl text-lg font-medium text-stone-800 dark:text-stone-200 bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-800/80 active:scale-95 transition-transform"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            aria-label="Delete last digit"
            className="h-14 rounded-xl flex items-center justify-center text-stone-600 dark:text-stone-400 bg-stone-50 dark:bg-stone-900/40 hover:bg-stone-100 dark:hover:bg-stone-800 active:scale-95 transition-transform"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>

        <p className="text-[11px] text-stone-400 dark:text-stone-500">
          Encrypted & stored locally on device
        </p>
      </div>
    </div>
  );
};
