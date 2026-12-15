import React from 'react';
import { CheckCircle2, Coins, History, Sparkles, Target } from 'lucide-react';
import { usePantry } from '../context/PantryContext';

const DIFFICULTY_BADGE = {
  easy: 'bg-leaf-100 text-leaf-800',
  medium: 'bg-amber-100 text-amber-800',
  hard: 'bg-rose-100 text-rose-800'
};

export default function DailyQuestsPage() {
  const { missions, userProgress, claimMissionReward } = usePantry();

  const history = userProgress?.history || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Daily Quests</h1>
        <p className="text-sm opacity-75">
          Fresh missions generated every day from your real pantry inventory. Complete quests and claim your rewards once per quest!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {missions.map((mission) => {
          const pct = Math.min(100, Math.round((mission.progress / mission.target) * 100));
          return (
            <div
              key={mission.id}
              className={`pq-card pq-card-game p-5 flex flex-col justify-between gap-4 ${
                mission.completed && !mission.claimed ? 'ring-2 ring-tangerine-400 shadow-pop' : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-leaf-100 text-leaf-700">
                      <Target className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-bold leading-tight">{mission.title}</h2>
                      <span className="text-[11px] opacity-65">Deadline: {mission.deadline}</span>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                      DIFFICULTY_BADGE[mission.difficulty] || DIFFICULTY_BADGE.easy
                    }`}
                  >
                    {mission.difficulty}
                  </span>
                </div>

                <p className="text-sm opacity-80 mt-3">{mission.description}</p>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                    <span>Progress</span>
                    <span>
                      {mission.progress}/{mission.target}
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-cream-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-leaf-400 to-leaf-600 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--pq-border)]">
                <div className="flex items-center gap-3 text-xs font-bold">
                  <span className="inline-flex items-center gap-1 text-leaf-700">
                    <Sparkles className="w-3.5 h-3.5" /> +{mission.reward.xp} XP
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-600">
                    <Coins className="w-3.5 h-3.5" /> +{mission.reward.coins}
                  </span>
                </div>

                {mission.claimed ? (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-leaf-100 text-leaf-800 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4" /> Claimed
                  </span>
                ) : mission.completed ? (
                  <button
                    type="button"
                    onClick={() => claimMissionReward(mission)}
                    className="pq-btn-3d px-4 py-2 rounded-xl bg-tangerine-500 hover:bg-tangerine-600 border-tangerine-600 text-white text-xs font-bold shadow-sm"
                  >
                    🎁 Claim Reward
                  </button>
                ) : (
                  <span className="px-3.5 py-2 rounded-xl pq-muted text-xs font-semibold opacity-70">
                    In Progress
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity History */}
      <section className="pq-card p-5">
        <h2 className="font-display text-lg font-bold flex items-center gap-2 mb-3">
          <History className="w-5 h-5 text-leaf-600" /> Recent Kitchen Log
        </h2>
        {history.length === 0 ? (
          <p className="text-xs opacity-70">No actions recorded yet. Use or rescue an item to start your log!</p>
        ) : (
          <ul className="divide-y divide-[var(--pq-border)]">
            {history.slice(0, 8).map((entry) => (
              <li key={entry.id} className="py-2.5 flex items-center justify-between text-xs sm:text-sm">
                <div>
                  <span className="font-bold">{entry.groceryName}</span>{' '}
                  <span className="opacity-75 capitalize">({entry.action})</span>
                  <span className="text-[11px] opacity-60 ml-2">{entry.date}</span>
                </div>
                {entry.xpAwarded > 0 && (
                  <span className="font-bold text-leaf-600">+{entry.xpAwarded} XP</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
