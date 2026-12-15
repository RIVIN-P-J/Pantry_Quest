import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';

const CONFETTI_PIECES = [
  { x: -95, y: -70, rotate: -35, emoji: '✨' },
  { x: 92, y: -65, rotate: 40, emoji: '🎉' },
  { x: -110, y: 12, rotate: -60, emoji: '🥬' },
  { x: 108, y: 18, rotate: 50, emoji: '⭐' },
  { x: -65, y: 78, rotate: -20, emoji: '🍅' },
  { x: 70, y: 82, rotate: 28, emoji: '🏆' }
];

export default function CelebrationModal({ event, onClose }) {
  return (
    <AnimatePresence>
      {event && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="celebration-title"
        >
          <motion.div
            initial={{ scale: 0.78, y: 24 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 18 }}
            className="pq-card relative max-w-sm w-full p-6 text-center overflow-visible"
          >
            {/* Bursting Confetti Icons */}
            {CONFETTI_PIECES.map((piece, idx) => (
              <motion.span
                key={idx}
                aria-hidden="true"
                initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  x: piece.x,
                  y: piece.y,
                  rotate: piece.rotate,
                  scale: [0.5, 1.25, 1]
                }}
                transition={{ duration: 1.6, delay: idx * 0.05, ease: 'easeOut' }}
                className="pointer-events-none absolute left-1/2 top-1/3 text-xl"
              >
                {piece.emoji}
              </motion.span>
            ))}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close celebration"
              className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-black/5"
            >
              <X className="w-4 h-4" />
            </button>

            <motion.div
              animate={{ rotate: [0, -6, 6, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 1.2 }}
              className="mx-auto w-20 h-20 rounded-3xl bg-gradient-to-br from-leaf-400 to-tangerine-400 text-white flex items-center justify-center shadow-pop mb-4 ring-4 ring-leaf-100"
            >
              {event.achievement?.icon ? (
                <span className="text-4xl">{event.achievement.icon}</span>
              ) : (
                <Sparkles className="w-9 h-9" />
              )}
            </motion.div>

            <p className="text-xs font-extrabold uppercase tracking-wider text-tangerine-500">
              {event.type === 'levelup' ? 'Level Up!' : 'Quest Milestone!'}
            </p>
            <h2 id="celebration-title" className="font-display text-2xl font-bold mt-1">
              {event.title}
            </h2>
            <p className="text-sm opacity-80 mt-2">{event.message}</p>

            <button
              type="button"
              onClick={onClose}
              className="pq-btn-3d mt-5 w-full py-2.5 px-4 rounded-xl bg-leaf-600 hover:bg-leaf-700 border-leaf-700 text-white font-bold shadow-sm"
            >
              Awesome, Keep Questing!
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
