import React from 'react';
import { X, CheckCircle2, AlertTriangle, Info, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ICON_BY_TYPE = {
  success: { Icon: CheckCircle2, bg: 'bg-leaf-50 border-leaf-200 text-leaf-700' },
  warning: { Icon: AlertTriangle, bg: 'bg-tangerine-50 border-tangerine-200 text-tangerine-600' },
  achievement: { Icon: Sparkles, bg: 'bg-amber-50 border-amber-200 text-amber-800' },
  levelup: { Icon: Sparkles, bg: 'bg-leaf-100 border-leaf-300 text-leaf-700' },
  celebration: { Icon: Sparkles, bg: 'bg-leaf-100 border-leaf-300 text-leaf-700' },
  info: { Icon: Info, bg: 'bg-white border-cream-200 text-slate-700' }
};

export default function ToastContainer({ toasts = [], onDismiss }) {
  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const style = ICON_BY_TYPE[toast.type] || ICON_BY_TYPE.info;
          const Icon = style.Icon;
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 30, scale: 0.95 }}
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl border shadow-soft ${style.bg}`}
            >
              <Icon className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold leading-tight">{toast.title}</p>
                {toast.message && <p className="text-xs opacity-90 mt-0.5">{toast.message}</p>}
              </div>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
                className="p-1 rounded-lg hover:bg-black/5 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
