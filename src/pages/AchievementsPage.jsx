import React from 'react';
import { Check, Coins, Lock, Palette, Refrigerator, Sparkles, Trophy } from 'lucide-react';
import { usePantry } from '../context/PantryContext';
import { ACHIEVEMENTS, FRIDGE_STYLES, LEVELS, THEMES } from '../data/constants';

export default function AchievementsPage() {
  const {
    userProgress,
    levelInfo,
    purchaseOrEquipTheme,
    purchaseOrEquipFridgeStyle
  } = usePantry();

  if (!userProgress) return null;

  const unlockedSet = new Set(userProgress.unlockedAchievements || []);
  const ownedThemes = userProgress.ownedThemes || ['fresh-meadow'];
  const ownedFridges = userProgress.ownedFridgeStyles || ['classic-mint'];

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Achievements &amp; Shop</h1>
          <p className="text-sm opacity-75">
            Track your food-rescue badges, climb all 6 levels, and spend coins on themes and fridge designs!
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl pq-card font-bold text-sm">
          <Coins className="w-4 h-4 text-amber-500" />
          <span>{userProgress.coins} Coins Available</span>
        </div>
      </div>

      {/* Level Progression */}
      <section className="pq-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-leaf-600" /> Level Roadmap
          </h2>
          <span className="text-xs font-bold text-leaf-700">
            Current: Lv.{levelInfo.level} {levelInfo.title} ({userProgress.xp} XP)
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {LEVELS.map((lvl) => {
            const reached = levelInfo.level >= lvl.level;
            return (
              <div
                key={lvl.level}
                className={`p-3 rounded-2xl border text-center transition ${
                  reached
                    ? 'bg-leaf-50 border-leaf-300 text-leaf-900'
                    : 'pq-muted border-[var(--pq-border)] opacity-65'
                }`}
              >
                <p className="text-[11px] font-extrabold uppercase">Level {lvl.level}</p>
                <p className="text-xs font-bold mt-0.5 leading-snug">{lvl.title}</p>
                <p className="text-[11px] opacity-75 mt-1">{lvl.minXp} XP</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Achievements Grid */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-500" /> Badges ({unlockedSet.size}/{ACHIEVEMENTS.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = unlockedSet.has(ach.id);
            return (
              <div
                key={ach.id}
                className={`pq-card p-4 flex flex-col justify-between gap-3 ${
                  unlocked ? 'border-leaf-300' : 'opacity-70'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">{ach.icon}</span>
                    {unlocked ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-leaf-100 text-leaf-800">
                        <Check className="w-3 h-3" /> Unlocked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full pq-muted">
                        <Lock className="w-3 h-3" /> Locked
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-sm mt-2">{ach.title}</h3>
                  <p className="text-xs opacity-75 mt-1">{ach.description}</p>
                </div>
                <p className="text-[11px] font-bold text-amber-600">
                  Reward: +{ach.xpReward} XP • +{ach.coinReward} Coins
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Kitchen Themes Shop */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold flex items-center gap-2">
          <Palette className="w-5 h-5 text-tangerine-500" /> Kitchen Themes
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {THEMES.map((theme) => {
            const owned = ownedThemes.includes(theme.id);
            const active = userProgress.activeTheme === theme.id;
            return (
              <div key={theme.id} className="pq-card p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    {theme.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="w-5 h-5 rounded-full border border-black/10"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <h3 className="font-bold text-sm">{theme.name}</h3>
                  <p className="text-xs opacity-75 mt-0.5">{theme.description}</p>
                </div>

                <button
                  type="button"
                  onClick={() => purchaseOrEquipTheme(theme)}
                  disabled={active}
                  className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition ${
                    active
                      ? 'bg-leaf-100 text-leaf-800 cursor-default'
                      : owned
                      ? 'bg-leaf-600 hover:bg-leaf-700 text-white'
                      : 'bg-tangerine-500 hover:bg-tangerine-600 text-white'
                  }`}
                >
                  {active ? 'Equipped' : owned ? 'Equip Theme' : `Unlock (${theme.cost} Coins)`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Virtual Fridge Designs Shop */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold flex items-center gap-2">
          <Refrigerator className="w-5 h-5 text-leaf-600" /> Virtual Fridge Designs
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {FRIDGE_STYLES.map((style) => {
            const owned = ownedFridges.includes(style.id);
            const active = userProgress.activeFridgeStyle === style.id;
            return (
              <div key={style.id} className="pq-card p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className={`h-10 rounded-xl border-2 mb-2 ${style.frameClass}`} />
                  <h3 className="font-bold text-sm">{style.name}</h3>
                  <p className="text-xs opacity-75 mt-0.5">{style.description}</p>
                </div>

                <button
                  type="button"
                  onClick={() => purchaseOrEquipFridgeStyle(style)}
                  disabled={active}
                  className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition ${
                    active
                      ? 'bg-leaf-100 text-leaf-800 cursor-default'
                      : owned
                      ? 'bg-leaf-600 hover:bg-leaf-700 text-white'
                      : 'bg-tangerine-500 hover:bg-tangerine-600 text-white'
                  }`}
                >
                  {active ? 'Equipped' : owned ? 'Equip Fridge' : `Unlock (${style.cost} Coins)`}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
