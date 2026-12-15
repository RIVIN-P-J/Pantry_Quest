import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getMonsterStageInfo } from '../utils/gamification';
import { playGameSound } from '../utils/soundEffects';

const STAGE_STYLES = [
  { scale: 0.72, body: '#86EFAC', belly: '#DCFCE7', cheek: '#FDA4AF', horn: '#4ADE80' },
  { scale: 0.84, body: '#A7F3D0', belly: '#ECFDF5', cheek: '#FDBA74', horn: '#34D399' },
  { scale: 0.96, body: '#FDBA74', belly: '#FFEDD5', cheek: '#FB7185', horn: '#F59E0B' },
  { scale: 1.08, body: '#FB923C', belly: '#FED7AA', cheek: '#F43F5E', horn: '#EA580C' },
  { scale: 1.18, body: '#C084FC', belly: '#F3E8FF', cheek: '#FB7185', horn: '#9333EA' }
];

const CUTE_REPLIES = [
  'Boop! Rescue something soon-to-expire to shrink me!',
  'Psst… 5 zero-waste days sends me straight to nap time!',
  'Try Recipe Rescue—veggie omelettes are super effective!',
  'Freezing bread or berries keeps me tiny and sleepy!'
];

export default function FoodWasteMonster({ monsterLevel = 1, zeroWasteStreak = 0, compact = false }) {
  const [tapCount, setTapCount] = useState(0);
  const [bubble, setBubble] = useState('');

  const stage = Math.min(4, Math.max(0, monsterLevel));
  const info = getMonsterStageInfo(stage);
  const palette = STAGE_STYLES[stage];

  function handleBoop() {
    const next = tapCount + 1;
    setTapCount(next);
    setBubble(CUTE_REPLIES[(next - 1) % CUTE_REPLIES.length]);
    playGameSound('pop', true);
  }

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      <motion.button
        type="button"
        onClick={handleBoop}
        whileHover={{ scale: palette.scale * 1.06 }}
        whileTap={{ scale: palette.scale * 0.88, rotate: tapCount % 2 === 0 ? -8 : 8 }}
        animate={{ scale: palette.scale, y: [0, -5, 0] }}
        transition={{
          scale: { type: 'spring', stiffness: 260, damping: 16 },
          y: { duration: 3, repeat: Infinity, ease: 'easeInOut' }
        }}
        className={`relative flex items-center justify-center shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-leaf-500 rounded-full ${
          compact ? 'w-24 h-24' : 'w-32 h-32'
        }`}
        aria-label={`Food Waste Monster Munchy, stage ${stage}: ${info.name}. Tap to interact!`}
      >
        <svg viewBox="0 0 140 140" className="w-full h-full drop-shadow-md">
          {stage === 0 && (
            <g>
              <path d="M70 28 C62 14, 78 10, 72 28" fill="#22C55E" />
              <path d="M70 28 C82 14, 88 22, 71 29" fill="#4ADE80" />
            </g>
          )}
          {stage >= 2 && stage < 4 && (
            <g>
              <path d="M44 36 L34 18 L55 29 Z" fill={palette.horn} />
              <path d="M96 36 L106 18 L85 29 Z" fill={palette.horn} />
            </g>
          )}
          {stage === 4 && (
            <g>
              <path d="M46 32 L52 14 L64 26 L70 10 L76 26 L88 14 L94 32 Z" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
            </g>
          )}

          <path
            d="M28 84 C24 44, 46 26, 70 26 C94 26, 116 44, 112 84 C110 112, 95 120, 70 120 C45 120, 30 112, 28 84 Z"
            fill={palette.body}
          />
          <ellipse cx="70" cy="92" rx="28" ry="20" fill={palette.belly} opacity="0.9" />

          <ellipse cx="26" cy="82" rx="9" ry="6" transform="rotate(-20 26 82)" fill={palette.body} />
          <ellipse cx="114" cy="82" rx="9" ry="6" transform="rotate(20 114 82)" fill={palette.body} />

          <circle cx="45" cy="74" r="6" fill={palette.cheek} opacity="0.45" />
          <circle cx="95" cy="74" r="6" fill={palette.cheek} opacity="0.45" />

          {stage === 0 ? (
            <>
              <path d="M48 62 Q54 67 60 62" stroke="#1E293B" strokeWidth="3.2" fill="none" strokeLinecap="round" />
              <path d="M80 62 Q86 67 92 62" stroke="#1E293B" strokeWidth="3.2" fill="none" strokeLinecap="round" />
              <text x="103" y="42" fontSize="13" fill="#15803D" fontWeight="bold">zZ</text>
            </>
          ) : (
            <>
              <circle cx="54" cy="60" r="8" fill="#FFFFFF" />
              <circle cx="86" cy="60" r="8" fill="#FFFFFF" />
              <circle cx="55" cy="60" r="4.5" fill="#1E293B" />
              <circle cx="87" cy="60" r="4.5" fill="#1E293B" />
              <circle cx="57" cy="58" r="1.6" fill="#FFFFFF" />
              <circle cx="89" cy="58" r="1.6" fill="#FFFFFF" />
            </>
          )}

          {stage <= 1 && (
            <path d="M62 76 Q70 83 78 76" stroke="#1E293B" strokeWidth="3" fill="none" strokeLinecap="round" />
          )}
          {stage === 2 && (
            <path d="M60 76 Q70 86 80 76 Z" fill="#1E293B" />
          )}
          {stage >= 3 && (
            <g>
              <path d="M56 75 Q70 91 84 75 Z" fill="#1E293B" />
              <path d="M62 76 L65 81 L68 76 Z" fill="#FFFFFF" />
              <path d="M72 76 L75 81 L78 76 Z" fill="#FFFFFF" />
            </g>
          )}
        </svg>
      </motion.button>

      <div className="flex-1 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-leaf-100 text-leaf-700 mb-1">
          <span>Stage {stage + 1}/5</span>
          <span>•</span>
          <span>{info.mood}</span>
        </div>
        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-inherit">
          Munchy: {info.name}
        </h3>

        <AnimatePresence mode="wait">
          {bubble ? (
            <motion.p
              key={tapCount}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-xs font-bold text-leaf-700 bg-leaf-50 border border-leaf-200 rounded-xl px-3 py-1.5 mt-1 inline-block"
            >
              💬 {bubble}
            </motion.p>
          ) : (
            <p className="text-sm opacity-80 mt-0.5 leading-snug">
              {info.description} <span className="text-xs font-bold text-leaf-600">(Tap Munchy!)</span>
            </p>
          )}
        </AnimatePresence>

        <div className="mt-3">
          <div className="flex items-center justify-between text-xs font-semibold mb-1">
            <span>Zero-Waste Streak Goal</span>
            <span className="text-leaf-600">{Math.min(5, zeroWasteStreak)}/5 days</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-cream-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-leaf-400 to-leaf-600 transition-all duration-500"
              style={{ width: `${Math.min(100, (zeroWasteStreak / 5) * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
