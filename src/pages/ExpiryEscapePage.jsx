import React from 'react';
import { AlertTriangle, Clock, ShieldCheck, Sparkles, Trash2 } from 'lucide-react';
import { usePantry } from '../context/PantryContext';
import { getFoodEmoji } from '../data/constants';
import { getRescueXpByUrgency } from '../utils/gamification';

const SECTIONS = [
  {
    key: 'expired',
    title: 'Expired',
    subtitle: 'Check if still salvageable — mark as Rescued if good, or mark Expired if spoiled.',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
    cardAccent: 'border-l-4 border-l-rose-500'
  },
  {
    key: 'critical',
    title: 'Critical (Today or Tomorrow)',
    subtitle: 'High-priority rescue! Big XP bonuses for saving these right away.',
    badgeClass: 'bg-tangerine-100 text-tangerine-700 border-tangerine-300',
    cardAccent: 'border-l-4 border-l-tangerine-500'
  },
  {
    key: 'warning',
    title: 'Warning (2–5 Days)',
    subtitle: 'Plan these into your upcoming meals or Recipe Rescue!',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    cardAccent: 'border-l-4 border-l-amber-400'
  },
  {
    key: 'safe',
    title: 'Safe (>5 Days)',
    subtitle: 'Fresh and well-stocked with plenty of time left.',
    badgeClass: 'bg-leaf-100 text-leaf-800 border-leaf-200',
    cardAccent: 'border-l-4 border-l-leaf-500'
  }
];

export default function ExpiryEscapePage() {
  const { expiryBuckets, userProgress, rescueGrocery, markGroceryExpired } = usePantry();

  const criticalCount = expiryBuckets.critical.length + expiryBuckets.expired.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Expiry Escape</h1>
        <p className="text-sm opacity-75">
          Live countdowns from real timestamps. Rescue ingredients manually to shrink Munchy — items never auto-consume!
        </p>
      </div>

      {userProgress?.notificationPrefs?.inAppBanners !== false && criticalCount > 0 && (
        <div className="rounded-2xl border border-rose-300 bg-rose-50 p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-rose-900">
              Expiry Escape Alert: {criticalCount} item{criticalCount === 1 ? '' : 's'} at risk!
            </p>
            <p className="text-xs text-rose-800 mt-0.5">
              Tap &ldquo;Mark as Rescued&rdquo; once you use, freeze, or cook them to earn urgency-scaled XP and shrink the Food Waste Monster.
            </p>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {SECTIONS.map((section) => {
          const entries = expiryBuckets[section.key] || [];
          return (
            <section key={section.key} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold flex items-center gap-2">
                    <span>{section.title}</span>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${section.badgeClass}`}>
                      {entries.length}
                    </span>
                  </h2>
                  <p className="text-xs opacity-75">{section.subtitle}</p>
                </div>
              </div>

              {entries.length === 0 ? (
                <div className="pq-card p-5 text-xs opacity-75 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-leaf-600" />
                  <span>No items in {section.title}.</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {entries.map(({ item, metrics }) => {
                    const reward = getRescueXpByUrgency(metrics.escapeGroup, metrics.daysRemaining);
                    return (
                      <div key={item.id} className={`pq-card p-4 flex flex-col justify-between gap-3 ${section.cardAccent}`}>
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="text-2xl sm:text-3xl">{getFoodEmoji(item.name, item.category)}</span>
                            <div className="min-w-0">
                              <h3 className="font-bold text-base truncate">{item.name}</h3>
                              <p className="text-xs opacity-75">
                                {item.quantity} {item.unit} • {item.storageLocation} • Exp {item.expiryDate}
                              </p>
                            </div>
                          </div>
                          <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-xl pq-muted shrink-0">
                            <Clock className="w-3.5 h-3.5" /> {metrics.countdownText}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => rescueGrocery(item.id)}
                            className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-leaf-600 hover:bg-leaf-700 text-white text-xs font-bold transition"
                          >
                            <Sparkles className="w-4 h-4 shrink-0" /> <span>Rescued (+{reward.xp} XP, +{reward.coins}c)</span>
                          </button>

                          {section.key === 'expired' && (
                            <button
                              type="button"
                              onClick={() => markGroceryExpired(item.id)}
                              title="Mark as spoiled/expired"
                              className="min-h-[42px] inline-flex items-center gap-1 py-2 px-3 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Toss
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
