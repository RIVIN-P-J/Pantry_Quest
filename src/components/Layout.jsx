import React, { useMemo, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBasket,
  Timer,
  Target,
  ChefHat,
  ShoppingCart,
  Trophy,
  Settings,
  Coins,
  Flame,
  Sparkles,
  Smartphone,
  Monitor
} from 'lucide-react';
import { usePantry } from '../context/PantryContext';
import ToastContainer from './ToastContainer';
import CelebrationModal from './CelebrationModal';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', shortLabel: 'Home', Icon: LayoutDashboard },
  { to: '/pantry', label: 'My Pantry', shortLabel: 'Pantry', Icon: ShoppingBasket },
  { to: '/expiry-escape', label: 'Expiry Escape', shortLabel: 'Escape', Icon: Timer },
  { to: '/quests', label: 'Daily Quests', shortLabel: 'Quests', Icon: Target },
  { to: '/recipes', label: 'Recipe Rescue', shortLabel: 'Recipes', Icon: ChefHat },
  { to: '/shopping-list', label: 'Shopping List', shortLabel: 'Shop', Icon: ShoppingCart },
  { to: '/achievements', label: 'Achievements', shortLabel: 'Badges', Icon: Trophy },
  { to: '/settings', label: 'Settings', shortLabel: 'Settings', Icon: Settings }
];

const PHONE_PRESETS = [
  { id: 'se', label: '375px', width: 375, height: 760 },
  { id: 'standard', label: '390px', width: 390, height: 820 },
  { id: 'plus', label: '430px', width: 430, height: 860 }
];

function MobileHeader({ userProgress, levelInfo }) {
  return (
    <header className="sticky top-0 z-20 lg:hidden flex items-center justify-between gap-2 px-3.5 pb-2.5 safe-top border-b border-[var(--pq-border)] bg-[var(--pq-surface)]/95 backdrop-blur-md">
      <div className="flex items-center gap-2 min-w-0">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-leaf-500 to-tangerine-400 text-white flex items-center justify-center text-base shadow-sm shrink-0">
          🥬
        </div>
        <div className="min-w-0">
          <span className="font-display font-bold text-[15px] text-leaf-600 block leading-none truncate">
            Pantry Quest
          </span>
          <span className="text-[10px] opacity-70 truncate block mt-0.5">
            Lv.{levelInfo.level} {levelInfo.title}
          </span>
        </div>
      </div>

      {userProgress && (
        <div className="flex items-center gap-1 text-[11px] font-bold shrink-0">
          <span className="inline-flex items-center gap-0.5 px-2 py-1 rounded-full bg-leaf-50 text-leaf-700">
            <Sparkles className="w-3 h-3" /> {userProgress.xp}
          </span>
          <span className="inline-flex items-center gap-0.5 px-2 py-1 rounded-full bg-amber-50 text-amber-700">
            <Coins className="w-3 h-3" /> {userProgress.coins}
          </span>
          <span className="inline-flex items-center gap-0.5 px-2 py-1 rounded-full bg-tangerine-50 text-tangerine-600">
            <Flame className="w-3 h-3" /> {userProgress.streak}d
          </span>
        </div>
      )}
    </header>
  );
}

function MobileBottomNav({ urgentCount, readyQuests }) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--pq-border)] bg-[var(--pq-surface)]/95 backdrop-blur-md safe-bottom pt-1 px-1.5"
    >
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1">
        {NAV_ITEMS.map(({ to, shortLabel, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            aria-label={label}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center min-h-[42px] py-1 px-1 rounded-xl text-[10px] font-bold transition active:scale-95 ${
                isActive
                  ? 'text-white bg-leaf-600 shadow-sm'
                  : 'opacity-75 hover:opacity-100 hover:bg-leaf-50/70'
              }`
            }
          >
            <Icon className="w-4 h-4 mb-0.5 shrink-0" />
            <span className="truncate max-w-full leading-none">{shortLabel}</span>
            {to === '/expiry-escape' && urgentCount > 0 && (
              <span className="absolute top-0.5 right-1.5 min-w-[14px] h-[14px] px-1 rounded-full bg-tangerine-500 text-white text-[9px] font-extrabold flex items-center justify-center ring-1 ring-white">
                {urgentCount}
              </span>
            )}
            {to === '/quests' && readyQuests > 0 && (
              <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-amber-400 ring-1 ring-white" />
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

export default function Layout({ children }) {
  const {
    userProgress,
    levelInfo,
    expiryBuckets,
    missions,
    toasts,
    dismissToast,
    celebration,
    setCelebration
  } = usePantry();

  const location = useLocation();
  const [phonePreview, setPhonePreview] = useState(false);
  const [phonePresetId, setPhonePresetId] = useState('standard');

  const isEmbeddedPhone = useMemo(() => {
    if (typeof window === 'undefined') return false;
    try {
      return (
        window.self !== window.top ||
        new URLSearchParams(window.location.search).get('phone') === '1'
      );
    } catch {
      return true;
    }
  }, []);

  const activePreset = useMemo(
    () => PHONE_PRESETS.find((p) => p.id === phonePresetId) || PHONE_PRESETS[1],
    [phonePresetId]
  );

  const urgentCount = expiryBuckets.critical.length + expiryBuckets.expired.length;
  const readyQuests = missions.filter((m) => m.completed && !m.claimed).length;

  // Desktop Phone Preview uses a real 390px iframe viewport so all media queries,
  // fixed bottom nav, bottom-sheet modals, and 3D stage scaling match real phones accurately.
  if (phonePreview && !isEmbeddedPhone) {
    const iframeUrl = `${window.location.origin}${location.pathname}?phone=1`;
    return (
      <div className="min-h-screen bg-gradient-to-br from-leaf-50 via-cream-100 to-tangerine-50 flex flex-col items-center justify-center p-4 gap-3">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <div className="inline-flex rounded-full bg-white/90 p-1 border border-leaf-200 shadow-xs">
            {PHONE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setPhonePresetId(preset.id)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                  phonePresetId === preset.id
                    ? 'bg-leaf-600 text-white'
                    : 'text-slate-700 hover:bg-leaf-50'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPhonePreview(false)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm transition"
          >
            <Monitor className="w-3.5 h-3.5" /> Exit Phone View
          </button>
        </div>

        <div
          style={{
            width: `${activePreset.width + 20}px`,
            height: `${activePreset.height}px`
          }}
          className="max-w-full max-h-[88vh] rounded-[3rem] border-[10px] border-slate-900 bg-[var(--pq-bg)] shadow-2xl overflow-hidden flex flex-col transition-all duration-300"
        >
          {/* Phone Status Bar + Dynamic Island */}
          <div className="bg-[var(--pq-surface)] pt-2 pb-1.5 px-6 flex items-center justify-between text-[11px] font-bold text-slate-700 shrink-0 border-b border-black/5">
            <span>9:41</span>
            <div className="w-24 h-5 rounded-full bg-slate-900" aria-hidden="true" />
            <span>5G 🔋</span>
          </div>

          <iframe
            key={iframeUrl}
            title="Pantry Quest Phone View"
            src={iframeUrl}
            className="w-full flex-1 border-0 bg-[var(--pq-bg)]"
          />

          <div className="bg-[var(--pq-surface)] py-1.5 flex justify-center shrink-0">
            <div className="w-28 h-1 rounded-full bg-slate-300" aria-hidden="true" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row overflow-x-hidden">
      {/* Desktop Sidebar (hidden inside embedded phone preview) */}
      {!isEmbeddedPhone && (
        <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[var(--pq-border)] bg-[var(--pq-surface)] z-30">
          <div className="p-5 border-b border-[var(--pq-border)]">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-leaf-500 to-tangerine-400 text-white flex items-center justify-center text-xl shadow-sm">
                🥬
              </div>
              <div>
                <h1 className="font-display text-xl font-bold leading-none text-leaf-600">
                  Pantry Quest
                </h1>
                <p className="text-[11px] opacity-70 mt-1 leading-tight">
                  Every Ingredient Deserves a Second Chance.
                </p>
              </div>
            </div>
          </div>

          {/* Mini Player Card */}
          {userProgress && (
            <div className="p-4 mx-3 mt-3 rounded-2xl pq-muted border border-[var(--pq-border)]">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="truncate">{userProgress.profileName || 'Chef'}</span>
                <span className="px-2 py-0.5 rounded-full bg-leaf-100 text-leaf-700">
                  Lv.{levelInfo.level}
                </span>
              </div>
              <p className="text-xs opacity-75 mt-0.5">{levelInfo.title}</p>
              <div className="mt-2 h-2 w-full rounded-full bg-black/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-leaf-400 to-leaf-600 transition-all duration-500"
                  style={{ width: `${levelInfo.progressPercent}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs font-semibold">
                <span className="inline-flex items-center gap-1 text-amber-600">
                  <Coins className="w-3.5 h-3.5" /> {userProgress.coins}
                </span>
                <span className="inline-flex items-center gap-1 text-tangerine-500">
                  <Flame className="w-3.5 h-3.5" /> {userProgress.streak}d streak
                </span>
              </div>
            </div>
          )}

          <nav aria-label="Main navigation" className="flex-1 p-3 space-y-1 overflow-y-auto">
            {NAV_ITEMS.map(({ to, label, Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    isActive
                      ? 'bg-leaf-600 text-white shadow-sm'
                      : 'hover:bg-leaf-50 hover:text-leaf-700 opacity-85'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </span>
                {to === '/expiry-escape' && urgentCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-tangerine-500 text-white">
                    {urgentCount}
                  </span>
                )}
                {to === '/quests' && readyQuests > 0 && (
                  <span className="px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-amber-400 text-slate-900">
                    {readyQuests}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="p-3 border-t border-[var(--pq-border)]">
            <button
              type="button"
              onClick={() => setPhonePreview(true)}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl pq-muted hover:bg-leaf-50 border border-[var(--pq-border)] text-xs font-bold transition"
            >
              <Smartphone className="w-4 h-4 text-leaf-600" /> Switch to Phone View
            </button>
          </div>
        </aside>
      )}

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-h-screen pb-28 sm:pb-24 ${isEmbeddedPhone ? '' : 'lg:pl-64 lg:pb-6'}`}>
        <MobileHeader userProgress={userProgress} levelInfo={levelInfo} />

        <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-3.5 sm:py-7">
          {children}
        </main>
      </div>

      <MobileBottomNav urgentCount={urgentCount} readyQuests={readyQuests} />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      <CelebrationModal event={celebration} onClose={() => setCelebration(null)} />
    </div>
  );
}
