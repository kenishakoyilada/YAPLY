import React from 'react';
import { motion } from 'framer-motion';

export type WaveState = 'idle' | 'listening' | 'processing' | 'speaking';

interface WaveformProps {
  state?: WaveState;
  bars?: number;
  height?: number;
  className?: string;
}

export const Waveform: React.FC<WaveformProps> = ({
  state = 'idle',
  bars = 28,
  height = 72,
  className = '',
}) => {
  const barArray = Array.from({ length: bars }, (_, i) => i);

  const getColor = (idx: number) => {
    const ratio = idx / Math.max(1, bars - 1);
    if (state === 'listening') return ratio > 0.55 ? '#22D3EE' : '#A855F7';
    if (state === 'speaking') return ratio > 0.45 ? '#22D3EE' : '#C084FC';
    if (state === 'processing') return '#7C3AED';
    return 'rgba(168, 85, 247, 0.55)';
  };

  return (
    <div
      className={`flex items-center justify-center gap-[4px] sm:gap-[5px] ${className}`}
      style={{ height }}
      aria-hidden="true"
    >
      {barArray.map((idx) => {
        const centerDist = Math.abs(idx - (bars - 1) / 2) / (bars / 2);
        const envelope = Math.max(0.22, 1 - centerDist * 0.78);
        const maxH = Math.round(height * envelope);
        const minH = Math.max(6, Math.round(height * 0.12));

        const animateHeights =
          state === 'listening'
            ? [minH, maxH, Math.round(maxH * 0.45), Math.round(maxH * 0.85), minH]
            : state === 'speaking'
              ? [minH, Math.round(maxH * 0.75), maxH, Math.round(maxH * 0.35), minH]
              : state === 'processing'
                ? [Math.round(height * 0.18), Math.round(height * 0.42), Math.round(height * 0.18)]
                : [minH, Math.round(maxH * 0.32), minH];

        const duration =
          state === 'listening'
            ? 0.75 + (idx % 5) * 0.1
            : state === 'speaking'
              ? 0.9 + (idx % 4) * 0.12
              : state === 'processing'
                ? 1.15
                : 2.2 + (idx % 5) * 0.25;

        return (
          <motion.span
            key={idx}
            className="w-[3px] sm:w-[4px] rounded-full"
            style={{ backgroundColor: getColor(idx) }}
            initial={{ height: minH }}
            animate={{ height: animateHeights }}
            transition={{
              duration,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: (idx % 7) * 0.06,
            }}
          />
        );
      })}
    </div>
  );
};
