import React from 'react';
import { FRIDGE_STYLES, getFoodEmoji } from '../data/constants';
import { getExpiryMetrics } from '../utils/dateUtils';

const STATUS_BADGE = {
  green: 'bg-leaf-100 border-leaf-300 text-leaf-800',
  yellow: 'bg-amber-100 border-amber-300 text-amber-800',
  red: 'bg-rose-100 border-rose-300 text-rose-800'
};

export default function VirtualFridge({
  items = [],
  activeStyleId = 'classic-mint',
  nowTick,
  onSelectItem
}) {
  const style = FRIDGE_STYLES.find((s) => s.id === activeStyleId) || FRIDGE_STYLES[0];
  const shelves = [
    { label: 'Chilled & Fresh', locations: ['Fridge'] },
    { label: 'Deep Freeze', locations: ['Freezer'] },
    { label: 'Pantry & Cabinet', locations: ['Pantry', 'Cabinet'] }
  ];

  return (
    <div className={`rounded-3xl border-2 p-4 shadow-soft transition-all ${style.frameClass}`}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-800">Virtual Kitchen Fridge</h3>
          <p className="text-xs text-slate-600">Tap any ingredient to use or inspect it</p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/80 text-slate-700 border border-black/5">
          {style.name}
        </span>
      </div>

      <div className="space-y-3">
        {shelves.map((shelf) => {
          const shelfItems = items.filter((i) => shelf.locations.includes(i.storageLocation));
          return (
            <div key={shelf.label} className={`rounded-2xl border p-3 ${style.shelfClass}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  {shelf.label}
                </span>
                <span className="text-xs text-slate-500">{shelfItems.length} items</span>
              </div>

              {shelfItems.length === 0 ? (
                <p className="text-xs text-slate-500 italic py-2">Empty shelf — ready for fresh groceries!</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {shelfItems.map((item) => {
                    const metrics = getExpiryMetrics(item.expiryDate, nowTick);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectItem?.(item)}
                        title={`${item.name} • ${item.quantity} ${item.unit} • ${metrics.countdownText}`}
                        className={`group flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition hover:-translate-y-0.5 hover:shadow-sm ${STATUS_BADGE[metrics.pantryStatus]}`}
                      >
                        <span className="text-base leading-none">{getFoodEmoji(item.name, item.category)}</span>
                        <span className="max-w-[100px] truncate">{item.name}</span>
                        <span className="opacity-75">×{item.quantity}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600">
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-leaf-500" /> Safe (&gt;5d)
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Approaching (2-5d)
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Urgent / Expired
        </span>
      </div>
    </div>
  );
}
