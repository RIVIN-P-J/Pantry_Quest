import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Coins,
  Flame,
  Leaf,
  Plus,
  Sparkles,
  Target,
  ShieldAlert
} from 'lucide-react';
import { usePantry } from '../context/PantryContext';
import FoodWasteMonster from '../components/FoodWasteMonster';
import VirtualFridge from '../components/VirtualFridge';
import PantryFridge3D from '../components/PantryFridge3D';
import Fridge3DDemo from '../components/Fridge3DDemo';
import GroceryFormModal from '../components/GroceryFormModal';
import { getFoodEmoji } from '../data/constants';
import { getEndOfLocalDay, getExpiryMetrics, parseLocalDateKey } from '../utils/dateUtils';

function mapGroceryToTablerIcon(name = '', category = '') {
  const lower = name.toLowerCase();
  if (lower.includes('spinach') || lower.includes('kale')) return 'ti ti-leaf';
  if (lower.includes('lettuce') || lower.includes('salad')) return 'ti ti-plant';
  if (lower.includes('milk') || lower.includes('yogurt')) return 'ti ti-milk';
  if (lower.includes('egg')) return 'ti ti-egg';
  if (lower.includes('bread')) return 'ti ti-bread';
  if (lower.includes('cheese')) return 'ti ti-cheese';
  if (lower.includes('strawberr') || lower.includes('berry')) return 'ti ti-cherry';
  if (lower.includes('carrot')) return 'ti ti-carrot';
  if (lower.includes('ice cream')) return 'ti ti-ice-cream';
  if (lower.includes('chicken') || lower.includes('meat')) return 'ti ti-meat';
  if (lower.includes('juice')) return 'ti ti-cup';
  if (category === 'Fruits') return 'ti ti-apple';
  if (category === 'Vegetables') return 'ti ti-salad';
  if (category === 'Dairy') return 'ti ti-milk';
  if (category === 'Bakery') return 'ti ti-bread';
  return 'ti ti-basket';
}

export default function DashboardPage() {
  const {
    activeGroceries,
    userProgress,
    levelInfo,
    expiryBuckets,
    missions,
    streakAtRisk,
    nowTick,
    addGrocery,
    useGrocery,
    rescueGrocery,
    freezeGrocery,
    deleteGrocery
  } = usePantry();

  const [addOpen, setAddOpen] = useState(false);
  const [selectedFridgeItem, setSelectedFridgeItem] = useState(null);
  const [fridgeMode, setFridgeMode] = useState('3d-live');

  const fridge3DItems = useMemo(() => {
    return activeGroceries
      .filter((g) => g.storageLocation === 'Fridge' || g.storageLocation === 'Freezer')
      .map((g) => {
        const startMs = parseLocalDateKey(g.purchaseDate).getTime();
        const endMs = getEndOfLocalDay(g.expiryDate).getTime();
        const initialLifeHours = Math.max(24, Math.round((endMs - startMs) / 3600000));
        return {
          id: g.id,
          name: g.name,
          icon: mapGroceryToTablerIcon(g.name, g.category),
          location: g.storageLocation === 'Freezer' ? 'freezer' : 'fridge',
          expiresAt: new Date(endMs).toISOString(),
          initialLifeHours,
          quantity: g.quantity,
          unit: g.unit
        };
      });
  }, [activeGroceries]);

  if (!userProgress) return null;

  const urgentItems = [...expiryBuckets.expired, ...expiryBuckets.critical];
  const selectedMetrics = selectedFridgeItem
    ? getExpiryMetrics(selectedFridgeItem.expiryDate, nowTick)
    : null;

  const rankEmblems = ['🌱', '🧭', '🦸', '🍳', '🌍', '👑'];
  const rankCrest = rankEmblems[Math.min(5, Math.max(0, (levelInfo.level || 1) - 1))];
  const stats = userProgress.stats || {};

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Unified RPG Game HUD Header */}
      <section className="pq-card p-4 sm:p-5 space-y-3 bg-gradient-to-br from-[var(--pq-surface)] via-[var(--pq-surface)] to-[var(--pq-accent-soft)]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              aria-hidden="true"
              className="w-11 h-11 rounded-2xl bg-gradient-to-br from-leaf-400 to-tangerine-400 text-2xl flex items-center justify-center shadow-sm ring-2 ring-leaf-100 shrink-0"
            >
              {rankCrest}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-leaf-600 truncate">
                Every Ingredient Deserves a Second Chance
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-bold mt-0.5 truncate">
                {userProgress.profileName || 'Chef'}&apos;s Kitchen
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="pq-btn-3d inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-2xl bg-leaf-600 hover:bg-leaf-700 border-leaf-700 text-white font-bold text-xs sm:text-sm shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" /> Add Item
          </button>
        </div>

        {/* XP Level Bar */}
        <div>
          <div className="flex items-center justify-between text-xs font-bold mb-1">
            <span className="inline-flex items-center gap-1 text-leaf-700">
              <Sparkles className="w-3.5 h-3.5" /> Lv.{levelInfo.level} {levelInfo.title}
            </span>
            <span className="opacity-75">
              {userProgress.xp} XP {levelInfo.nextLevel ? `• ${levelInfo.xpToNext} to Lv.${levelInfo.nextLevel.level}` : '• Max'}
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-cream-200 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${levelInfo.progressPercent}%` }}
              transition={{ duration: 0.6 }}
              className="h-full rounded-full bg-gradient-to-r from-leaf-400 to-leaf-600"
            />
          </div>
        </div>

        {/* Compact 3-pill RPG Status Strip */}
        <div className="grid grid-cols-3 gap-2">
          <Link
            to="/achievements"
            className="pq-card-game rounded-xl pq-muted border border-[var(--pq-border)] px-2.5 py-2 flex items-center justify-between gap-1"
          >
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase opacity-65">Coins</p>
              <p className="font-display text-base sm:text-lg font-bold text-amber-600 leading-tight">
                {userProgress.coins}
              </p>
            </div>
            <Coins className="w-4 h-4 text-amber-500 shrink-0" />
          </Link>

          <div className="rounded-xl pq-muted border border-[var(--pq-border)] px-2.5 py-2 flex items-center justify-between gap-1">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase opacity-65">Streak</p>
              <p className="font-display text-base sm:text-lg font-bold text-tangerine-500 leading-tight">
                {userProgress.streak}d
              </p>
            </div>
            <Flame className="w-4 h-4 text-tangerine-500 shrink-0" />
          </div>

          <div className="rounded-xl pq-muted border border-[var(--pq-border)] px-2.5 py-2 flex items-center justify-between gap-1">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase opacity-65">Zero Waste</p>
              <p className="font-display text-base sm:text-lg font-bold text-leaf-600 leading-tight">
                {userProgress.zeroWasteStreak}/5d
              </p>
            </div>
            <Leaf className="w-4 h-4 text-leaf-600 shrink-0" />
          </div>
        </div>

        {/* Rescue Scoreboard Micro-Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--pq-border)] text-[11px] font-bold opacity-80">
          <span>🦸 {stats.itemsRescued || 0} Rescued</span>
          <span>🍳 {stats.recipesCooked || 0} Cooked</span>
          <span>🛒 {stats.duplicatesAvoided || 0} Smart Saves</span>
          <span>🏆 {(userProgress.unlockedAchievements || []).length}/8 Badges</span>
        </div>
      </section>

      {/* In-app Notification Banners */}
      {userProgress.notificationPrefs?.inAppBanners !== false && urgentItems.length > 0 && (
        <div className="rounded-2xl border border-tangerine-300 bg-tangerine-50 px-3.5 py-2.5 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <AlertTriangle className="w-5 h-5 text-tangerine-600 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                {urgentItems.length} item{urgentItems.length === 1 ? '' : 's'} need rescue today!
              </p>
              <p className="text-[11px] text-slate-700 truncate">
                {urgentItems.slice(0, 2).map((u) => u.item.name).join(', ')}
              </p>
            </div>
          </div>
          <Link
            to="/expiry-escape"
            className="pq-btn-3d inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-tangerine-500 hover:bg-tangerine-600 border-tangerine-600 text-white text-xs font-bold shrink-0"
          >
            Rescue <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {userProgress.notificationPrefs?.inAppBanners !== false && streakAtRisk && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Flame className="w-4 h-4 text-amber-600 shrink-0" />
            <p className="text-xs font-semibold text-amber-900 truncate">
              Keep your {userProgress.streak}-day streak alive today!
            </p>
          </div>
          <Link to="/quests" className="text-xs font-bold text-amber-800 underline shrink-0">
            Quests
          </Link>
        </div>
      )}

      {/* Interactive 3D Fridge Stage (Featured front & center on mobile!) */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-display text-lg sm:text-xl font-bold">3D Kitchen Fridge</h2>
          <div
            role="group"
            aria-label="Fridge view mode"
            className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto rounded-xl p-1 pq-card gap-1"
          >
            {[
              { id: '3d-live', label: '3D Live' },
              { id: '3d-demo', label: '3D Demo' },
              { id: '2d-shelf', label: 'Classic' }
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setFridgeMode(mode.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition text-center ${
                  fridgeMode === mode.id
                    ? 'bg-leaf-600 text-white shadow-xs'
                    : 'opacity-75 hover:opacity-100'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {fridgeMode === '3d-live' && (
          <PantryFridge3D
            items={fridge3DItems}
            showHud={false}
            onRescue={(id) => rescueGrocery(id)}
            onUse={(id) => useGrocery(id, 1)}
            onFreeze={(id) => freezeGrocery(id)}
            onDiscard={(id) => deleteGrocery(id)}
          />
        )}

        {fridgeMode === '3d-demo' && <Fridge3DDemo />}

        {fridgeMode === '2d-shelf' && (
          <div className="space-y-3">
            <VirtualFridge
              items={activeGroceries}
              activeStyleId={userProgress.activeFridgeStyle}
              nowTick={nowTick}
              onSelectItem={(item) => setSelectedFridgeItem(item)}
            />

            {selectedFridgeItem && selectedMetrics && (
              <div className="pq-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{getFoodEmoji(selectedFridgeItem.name, selectedFridgeItem.category)}</span>
                  <div>
                    <p className="font-bold text-sm">
                      {selectedFridgeItem.name} ({selectedFridgeItem.quantity} {selectedFridgeItem.unit})
                    </p>
                    <p className="text-xs opacity-75">
                      {selectedFridgeItem.storageLocation} • {selectedMetrics.countdownText}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      useGrocery(selectedFridgeItem.id, 1);
                      setSelectedFridgeItem(null);
                    }}
                    className="pq-btn-3d px-3 py-1.5 rounded-xl bg-leaf-600 hover:bg-leaf-700 border-leaf-700 text-white text-xs font-bold"
                  >
                    Use 1
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      rescueGrocery(selectedFridgeItem.id);
                      setSelectedFridgeItem(null);
                    }}
                    className="pq-btn-3d px-3 py-1.5 rounded-xl bg-tangerine-500 hover:bg-tangerine-600 border-tangerine-600 text-white text-xs font-bold"
                  >
                    Mark Rescued
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedFridgeItem(null)}
                    className="px-2.5 py-1.5 rounded-xl border border-cream-200 text-xs font-semibold"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Monster + Critical Items Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="pq-card pq-card-game p-4 sm:p-5 lg:col-span-7">
          <FoodWasteMonster
            monsterLevel={userProgress.monsterLevel}
            zeroWasteStreak={userProgress.zeroWasteStreak}
          />
        </div>

        <div className="pq-card p-4 sm:p-5 lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-tangerine-500" /> Critical Items
              </h2>
              <Link to="/expiry-escape" className="text-xs font-bold text-leaf-600 hover:underline">
                See all
              </Link>
            </div>

            {urgentItems.length === 0 ? (
              <div className="rounded-2xl bg-leaf-50 border border-leaf-200 p-4 text-center">
                <p className="text-2xl mb-1">🎉</p>
                <p className="text-sm font-bold text-leaf-800">All clear! Zero urgent items.</p>
                <p className="text-xs text-leaf-700 mt-0.5">Munchy is having a hard time finding leftovers.</p>
              </div>
            ) : (
              <ul className="space-y-2">
                {urgentItems.slice(0, 3).map(({ item, metrics }) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-rose-50/70 border border-rose-200"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xl">{getFoodEmoji(item.name, item.category)}</span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">{item.name}</p>
                        <p className="text-xs font-semibold text-rose-600">{metrics.countdownText}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => rescueGrocery(item.id)}
                      className="pq-btn-3d px-3 py-1.5 rounded-xl bg-tangerine-500 hover:bg-tangerine-600 border-tangerine-600 text-white text-xs font-bold shrink-0"
                    >
                      Rescue
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Today's Missions */}
      <div className="pq-card p-4 sm:p-5 flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Target className="w-5 h-5 text-leaf-600" /> Today&apos;s Quests
          </h2>
          <Link to="/quests" className="text-xs font-bold text-leaf-600 hover:underline">
            Open Quests →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 flex-1">
          {missions.slice(0, 3).map((mission) => {
            const pct = Math.min(100, Math.round((mission.progress / mission.target) * 100));
            return (
              <div key={mission.id} className="p-3 rounded-2xl pq-muted border border-[var(--pq-border)]">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold">{mission.title}</p>
                  <span className="text-[11px] font-bold text-leaf-700 bg-leaf-100 px-2 py-0.5 rounded-full">
                    +{mission.reward.xp} XP
                  </span>
                </div>
                <p className="text-xs opacity-75 mt-0.5">{mission.description}</p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 h-2 rounded-full bg-black/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-leaf-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-bold">
                    {mission.claimed ? 'Claimed' : `${mission.progress}/${mission.target}`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <Link
          to="/recipes"
          className="pq-btn-3d mt-4 w-full py-2.5 px-4 rounded-xl bg-tangerine-50 hover:bg-tangerine-100 border border-tangerine-300 text-tangerine-700 text-xs font-bold text-center"
        >
          🍲 Need ideas? Check Recipe Rescue
        </Link>
      </div>

      <GroceryFormModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSave={(form) => addGrocery(form)}
      />
    </div>
  );
}
