import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { playGameSound } from '../utils/soundEffects';

const LEVEL_THRESHOLDS = [
  { xp: 0, title: 'Pantry Beginner' },
  { xp: 200, title: 'Grocery Explorer' },
  { xp: 500, title: 'Food Rescuer' },
  { xp: 900, title: 'Kitchen Hero' },
  { xp: 1400, title: 'Zero Waste Champion' },
  { xp: 2000, title: 'Pantry Master' }
];

const FRIDGE_CAPACITY = 9;
const FREEZER_CAPACITY = 4;

const CAMERA_PRESETS = [
  { id: 'front', label: 'Front', x: -4, y: -6 },
  { id: 'left', label: 'Peek Left', x: -6, y: 26 },
  { id: 'right', label: 'Peek Right', x: -6, y: -28 },
  { id: 'freezer', label: 'Freezer Cam', x: 10, y: -8 }
];

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function getLevelMeta(xp) {
  let current = LEVEL_THRESHOLDS[0];
  let next = LEVEL_THRESHOLDS[1] || null;

  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i].xp) {
      current = LEVEL_THRESHOLDS[i];
      next = LEVEL_THRESHOLDS[i + 1] || null;
    }
  }

  const span = next ? next.xp - current.xp : 1;
  const gained = next ? xp - current.xp : 1;
  const pct = next ? clamp(Math.round((gained / span) * 100), 0, 100) : 100;

  return {
    title: current.title,
    xp,
    nextTitle: next ? next.title : null,
    nextXp: next ? next.xp : null,
    progressPct: pct
  };
}

function getFreshnessInfo(item, nowMs) {
  const expiresMs = new Date(item.expiresAt).getTime();
  const remainingHours = (expiresMs - nowMs) / 3600000;
  const initialLife = Math.max(1, Number(item.initialLifeHours) || 24);
  const freshnessRatio = clamp(remainingHours / initialLife, 0, 1);

  let status = 'Fresh';
  let borderColor = '#639922';
  let pillClass = 'bg-[#EEF4F0] text-[#456D17] border-[#97C459]';
  let ringColor = '#639922';
  let rescueXp = 10;

  if (remainingHours <= 0) {
    status = 'Expired';
    borderColor = '#8B1A1A';
    pillClass = 'bg-rose-950/10 text-[#8B1A1A] border-[#8B1A1A]/40';
    ringColor = '#8B1A1A';
    rescueXp = 0;
  } else if (remainingHours < 24) {
    status = 'Rescue now';
    borderColor = '#DC2626';
    pillClass = 'bg-rose-50 text-rose-700 border-rose-300';
    ringColor = '#DC2626';
    rescueXp = 40;
  } else if (remainingHours < 96) {
    status = 'Use soon';
    borderColor = '#EF9F27';
    pillClass = 'bg-[#EF9F27]/15 text-[#9A5B06] border-[#EF9F27]';
    ringColor = '#EF9F27';
    rescueXp = 20;
  }

  let timeLeftText = 'Expired';
  let shortCountdown = 'Exp';
  if (remainingHours > 0) {
    if (remainingHours < 1) {
      const mins = Math.max(1, Math.round(remainingHours * 60));
      timeLeftText = `${mins}m left`;
      shortCountdown = `${mins}m`;
    } else if (remainingHours < 48) {
      const hrs = Math.ceil(remainingHours);
      timeLeftText = `${hrs}h left`;
      shortCountdown = `${hrs}h`;
    } else {
      const days = Math.floor(remainingHours / 24);
      timeLeftText = `${days}d left`;
      shortCountdown = `${days}d`;
    }
  }

  return {
    remainingHours,
    freshnessRatio,
    freshnessPct: Math.round(freshnessRatio * 100),
    status,
    borderColor,
    pillClass,
    ringColor,
    rescueXp,
    timeLeftText,
    shortCountdown
  };
}

function ProgressHeader({ xp, coins, rescuedCount, healthPct, combo, levelUpNotice }) {
  const meta = useMemo(() => getLevelMeta(xp), [xp]);

  return (
    <div className="rounded-2xl border-[0.5px] border-[var(--pq-border,#d8e2dc)] bg-[var(--pq-surface,#ffffff)] p-4 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-[#639922] uppercase tracking-wider">
              <i className="ti ti-award text-sm" aria-hidden="true" />
              {meta.title}
            </span>
            <span className="text-[var(--pq-text,#1e293b)]">
              {meta.xp} XP {meta.nextXp ? `/ ${meta.nextXp}` : '(Max)'}
            </span>
          </div>
          <div className="mt-1.5 h-3 w-full rounded-full bg-[#EEF4F0] overflow-hidden border-[0.5px] border-[#97C459]/40">
            <div
              className="pq-reduced-motion-none h-full rounded-full bg-[#639922] transition-all duration-500"
              style={{ width: `${meta.progressPct}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center sm:gap-2 shrink-0">
          <div className="rounded-xl bg-[#EF9F27]/12 border-[0.5px] border-[#EF9F27]/50 px-2.5 py-1.5 text-center">
            <p className="text-[10px] font-bold uppercase opacity-70">Coins</p>
            <p className="text-sm font-extrabold text-[#B76E06]">{coins}</p>
          </div>
          <div className="rounded-xl bg-[#EEF4F0] border-[0.5px] border-[#97C459]/50 px-2.5 py-1.5 text-center">
            <p className="text-[10px] font-bold uppercase opacity-70">Rescued</p>
            <p className="text-sm font-extrabold text-[#639922]">
              {rescuedCount}
              {combo > 1 && <span className="ml-1 text-[10px] text-[#EF9F27]">({combo}x)</span>}
            </p>
          </div>
          <div className="rounded-xl bg-[#E3EEF6] border-[0.5px] border-sky-300/60 px-2.5 py-1.5 text-center">
            <p className="text-[10px] font-bold uppercase opacity-70">Health</p>
            <p className="text-sm font-extrabold text-sky-800">{healthPct}%</p>
          </div>
        </div>
      </div>

      {levelUpNotice && (
        <div
          role="status"
          className="mt-3 rounded-xl bg-[#639922] text-white px-3 py-2 text-xs font-bold flex items-center gap-2 shadow-sm"
        >
          <i className="ti ti-sparkles text-sm" aria-hidden="true" />
          <span>{levelUpNotice}</span>
        </div>
      )}
    </div>
  );
}

const MONSTER_QUIPS = [
  'Tap me anytime! Got crunchy veggies to save?',
  'Rescue items before 24h for a 40 XP combo!',
  'Freezer chills me right out — try freezing leftovers!',
  'Zero expired items = tiny sleepy Munchy!'
];

function Monster({ expiredCount, wastedCount, onTapSound }) {
  const [boopCount, setBoopCount] = useState(0);
  const score = expiredCount * 2 + wastedCount;
  const scale = 1 + Math.min(score, 6) * 0.04;

  let mood = 'happy';
  let bodyFill = '#639922';
  let bellyFill = '#97C459';
  let message = 'Zero waste vibes! Keep rescuing fresh food.';

  if (score >= 1 && score <= 3) {
    mood = 'worried';
    bodyFill = '#EF9F27';
    bellyFill = '#FBE2B4';
    message = 'Hmm, a couple items are slipping — check your shelves!';
  } else if (score >= 4) {
    mood = 'grumpy';
    bodyFill = '#F28482';
    bellyFill = '#FCD5CE';
    message = 'Munchy is puffed up! Rescue expiring items to calm him down.';
  }

  const activeMessage = boopCount > 0 ? MONSTER_QUIPS[(boopCount - 1) % MONSTER_QUIPS.length] : message;

  return (
    <button
      type="button"
      onClick={() => {
        setBoopCount((c) => c + 1);
        onTapSound?.();
      }}
      aria-label={`Food Waste Monster mood: ${mood}. Tap for a tip.`}
      className="w-full text-left rounded-2xl border-[0.5px] border-[var(--pq-border,#d8e2dc)] bg-[var(--pq-surface,#ffffff)] p-3.5 flex items-center gap-3 pq-card-game cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639922]"
    >
      <div
        className="pq-reduced-motion-none w-14 h-14 shrink-0 flex items-center justify-center transition-transform duration-300"
        style={{
          transform: `scale(${scale}) rotate(${boopCount % 2 === 1 ? '-4deg' : '0deg'})`
        }}
      >
        <svg viewBox="0 0 80 80" className="w-12 h-12 drop-shadow-sm">
          <path
            d="M16 48 C14 22, 28 12, 40 12 C52 12, 66 22, 64 48 C63 64, 54 68, 40 68 C26 68, 17 64, 16 48 Z"
            fill={bodyFill}
          />
          <ellipse cx="40" cy="52" rx="16" ry="11" fill={bellyFill} opacity="0.85" />
          <circle cx="31" cy="34" r="4.5" fill="#FFFFFF" />
          <circle cx="49" cy="34" r="4.5" fill="#FFFFFF" />
          <circle cx="31.5" cy="34" r="2.2" fill="#1E293B" />
          <circle cx="49.5" cy="34" r="2.2" fill="#1E293B" />

          {mood === 'worried' && (
            <>
              <path d="M26 27 L35 29" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
              <path d="M54 27 L45 29" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
            </>
          )}
          {mood === 'grumpy' && (
            <>
              <path d="M26 29 L35 26" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M54 29 L45 26" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
            </>
          )}

          {mood === 'happy' && (
            <path d="M33 44 Q40 50 47 44" stroke="#1E293B" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          )}
          {mood === 'worried' && (
            <line x1="34" y1="45" x2="46" y2="45" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
          )}
          {mood === 'grumpy' && (
            <path d="M34 48 Q40 43 46 48" stroke="#1E293B" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          )}
        </svg>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--pq-text,#1e293b)]">
            Waste Monster
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EEF4F0] text-[#456D17]">
            Score {score}
          </span>
        </div>
        <p className="text-xs opacity-80 mt-0.5 leading-snug">{activeMessage}</p>
      </div>
    </button>
  );
}

const ItemTile = React.memo(function ItemTile({
  item,
  info,
  isSelected,
  isDimmed,
  onSelect
}) {
  const isUrgent = info.remainingHours > 0 && info.remainingHours < 24;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(item.id);
      }}
      aria-label={`${item.name}, ${info.timeLeftText}`}
      aria-pressed={isSelected}
      style={{ borderBottomColor: info.borderColor }}
      className={`pq-tile-3d group relative flex flex-col items-center justify-between w-[72px] h-[68px] rounded-xl bg-white text-slate-800 border-[0.5px] border-slate-300/80 border-b-[3.5px] px-1.5 py-1.5 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639922] ${
        isSelected ? 'ring-2 ring-[#639922] shadow-md' : ''
      } ${isUrgent && !isDimmed ? 'shadow-[0_0_10px_rgba(220,38,38,0.22)]' : ''} ${
        isDimmed ? 'opacity-25 saturate-50' : 'opacity-100'
      }`}
    >
      <div className="w-full flex items-center justify-between gap-1">
        <i className={`${item.icon || 'ti ti-apple'} text-base text-[#639922]`} aria-hidden="true" />
        <span className="text-[9px] font-extrabold px-1 py-0.5 rounded bg-[#EEF4F0] text-slate-700 leading-none">
          {item.quantity > 1 ? `×${item.quantity}` : info.shortCountdown}
        </span>
      </div>

      <span className="w-full text-[10px] font-bold truncate text-center leading-tight">
        {item.name}
      </span>
    </button>
  );
});

function Shelf({ shelfItems, itemsMeta, selectedId, matchesFilter, onSelect }) {
  return (
    <div className="relative pq-preserve-3d">
      <div className="grid grid-cols-3 gap-2 px-2 pb-1.5 min-h-[76px] items-end justify-items-center pq-preserve-3d">
        {shelfItems.map((item) => (
          <ItemTile
            key={item.id}
            item={item}
            info={itemsMeta.get(item.id)}
            isSelected={selectedId === item.id}
            isDimmed={!matchesFilter(item)}
            onSelect={onSelect}
          />
        ))}
      </div>
      {/* Frosted Glass Shelf Surface */}
      <div
        className="h-2.5 w-full rounded-md bg-white/80 border-[0.5px] border-[#97C459]/45 shadow-sm"
        style={{ transform: 'rotateX(65deg) translateZ(-2px)' }}
      />
    </div>
  );
}

function Freezer({
  drawerOpen,
  onToggleDrawer,
  freezerItems,
  itemsMeta,
  selectedId,
  matchesFilter,
  onSelect
}) {
  return (
    <div className="relative pq-preserve-3d mt-2">
      <div
        className="rounded-b-2xl bg-[#E3EEF6] border-[0.5px] border-sky-300/70 p-2 min-h-[112px] pq-preserve-3d"
        onClick={(e) => {
          e.stopPropagation();
          onToggleDrawer();
        }}
      >
        <div
          className="pq-drawer-transition pq-preserve-3d relative rounded-xl bg-[#E3EEF6] border-[0.5px] border-sky-400/60 p-2 shadow-md cursor-pointer"
          style={{
            transform: drawerOpen ? 'translateZ(72px)' : 'translateZ(12px)'
          }}
        >
          {drawerOpen && (
            <div
              aria-hidden="true"
              className="animate-frost pointer-events-none absolute inset-0 rounded-xl border border-white/70 bg-white/25"
            />
          )}

          <div className="relative flex items-center justify-between mb-1.5">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-sky-900">
              <i className="ti ti-snowflake text-xs" aria-hidden="true" /> Freezer ({freezerItems.length}/{FREEZER_CAPACITY})
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleDrawer();
              }}
              aria-expanded={drawerOpen}
              className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/85 text-sky-900 border-[0.5px] border-sky-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639922]"
            >
              {drawerOpen ? 'Push In' : 'Pull Out'}
            </button>
          </div>

          <div className="relative grid grid-cols-4 gap-1.5 justify-items-center min-h-[70px] items-center pq-preserve-3d">
            {freezerItems.length === 0 ? (
              <p className="col-span-4 text-[10px] text-sky-900/65 italic">Empty freezer drawer</p>
            ) : (
              freezerItems.map((item) => (
                <div key={item.id} className="scale-[0.86] origin-center pq-preserve-3d">
                  <ItemTile
                    item={item}
                    info={itemsMeta.get(item.id)}
                    isSelected={selectedId === item.id}
                    isDimmed={!matchesFilter(item)}
                    onSelect={onSelect}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Fridge({
  rotation,
  doorOpen,
  drawerOpen,
  lightOn,
  magnetSpin,
  onSpinMagnet,
  onToggleDoor,
  onToggleDrawer,
  fridgeItems,
  freezerItems,
  itemsMeta,
  selectedId,
  matchesFilter,
  onSelect,
  floatingPopups,
  stageHandlers
}) {
  const shelves = useMemo(() => {
    const capped = fridgeItems.slice(0, FRIDGE_CAPACITY);
    return [capped.slice(0, 3), capped.slice(3, 6), capped.slice(6, 9)];
  }, [fridgeItems]);

  const interiorBg = lightOn ? '#F7FBF9' : '#D7E2DC';

  return (
    <div
      className="pq-3d-stage relative w-full flex flex-col items-center justify-center py-4 sm:py-6 overflow-hidden"
      {...stageHandlers}
      title="Drag to rotate 3D fridge • Double-click to reset view"
    >
      {/* Floating Game XP / Combo Popups */}
      <div className="pointer-events-none absolute inset-x-0 top-6 z-30 flex justify-center">
        {floatingPopups.map((popup) => (
          <div
            key={popup.id}
            style={{ left: `${popup.x}%` }}
            className="animate-xp-float absolute px-3 py-1 rounded-full bg-[#639922] text-white text-xs font-extrabold shadow-md whitespace-nowrap"
          >
            {popup.text}
          </div>
        ))}
      </div>

      {/* Responsive scale container keeps full 3D depth on phones < 480px and centers open door */}
      <div
        className="relative flex flex-col items-center scale-[0.74] min-[390px]:scale-[0.84] sm:scale-100 transition-transform duration-500 origin-center my-[-34px] min-[390px]:my-[-18px] sm:my-0"
        style={{
          transform: undefined
        }}
      >
        <div
          className="pq-reduced-motion-none transition-transform duration-500 flex flex-col items-center"
          style={{
            transform: `translateX(${doorOpen ? 30 : 0}px)`
          }}
        >
        {/* 3D Rotated Fridge Assembly */}
        <div
          className="pq-preserve-3d pq-reduced-motion-none relative w-[290px]"
          style={{
            transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
            transition: stageHandlers.isDragging ? 'none' : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)'
          }}
        >
          {/* Back Layer (visible 3D depth) */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-[26px] bg-[#D7E2DC] border-[0.5px] border-slate-400/40"
            style={{ transform: 'translateZ(-84px)' }}
          />
          {/* Left Side Wall */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-0 w-[84px] rounded-l-lg bg-[#E0EAE4] border-[0.5px] border-slate-400/35"
            style={{
              transformOrigin: 'left center',
              transform: 'rotateY(90deg) translateX(-84px)'
            }}
          />
          {/* Right Side Wall */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 right-0 w-[84px] rounded-r-lg bg-[#E0EAE4] border-[0.5px] border-slate-400/35"
            style={{
              transformOrigin: 'right center',
              transform: 'rotateY(-90deg) translateX(84px)'
            }}
          />
          {/* Top Roof */}
          <div
            aria-hidden="true"
            className="absolute top-0 left-2 right-2 h-[84px] bg-[#EEF4F0] border-[0.5px] border-slate-400/35"
            style={{
              transformOrigin: 'top center',
              transform: 'rotateX(-90deg)'
            }}
          />

          {/* Main Fridge Shell */}
          <div className="relative pq-preserve-3d rounded-[26px] bg-[#EEF4F0] border-[0.5px] border-slate-400/50 p-3 shadow-xl">
            {/* Upper Fridge Interior */}
            <div
              className="relative pq-preserve-3d rounded-2xl border-[0.5px] border-[#97C459]/40 p-2.5 space-y-2 transition-colors duration-300"
              style={{
                backgroundColor: interiorBg,
                boxShadow: lightOn ? 'inset 0 18px 36px rgba(239, 159, 39, 0.12)' : 'none'
              }}
            >
              {/* Interior Bulb Strip */}
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#639922]">
                  Chilled Shelves ({Math.min(fridgeItems.length, FRIDGE_CAPACITY)}/{FRIDGE_CAPACITY})
                </span>
                <span
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    lightOn ? 'bg-[#EF9F27] shadow-[0_0_10px_#EF9F27]' : 'bg-slate-400/50'
                  }`}
                  aria-hidden="true"
                />
              </div>

              {shelves.map((shelfItems, idx) => (
                <Shelf
                  key={idx}
                  shelfItems={shelfItems}
                  itemsMeta={itemsMeta}
                  selectedId={selectedId}
                  matchesFilter={matchesFilter}
                  onSelect={onSelect}
                />
              ))}

              {/* Left-Hinged Fridge Door */}
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleDoor();
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onToggleDoor();
                  }
                }}
                aria-expanded={doorOpen}
                aria-label={doorOpen ? 'Close fridge door' : 'Open fridge door'}
                className="pq-door-transition pq-preserve-3d absolute inset-0 rounded-2xl bg-[#EEF4F0] border-[0.5px] border-slate-400/55 shadow-lg cursor-pointer flex flex-col justify-between p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639922]"
                style={{
                  transformOrigin: 'left center',
                  transform: doorOpen
                    ? 'translateZ(18px) rotateY(-102deg)'
                    : 'translateZ(20px) rotateY(0deg)'
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#639922]">
                    <i className="ti ti-leaf" aria-hidden="true" /> Pantry Quest
                  </span>
                  <span className="inline-flex items-center gap-1 text-[9px] font-extrabold px-2 py-0.5 rounded-md bg-slate-900 text-emerald-300 tracking-wider">
                    3°C • FRESH
                  </span>
                </div>

                {/* Interactive Magnetic Stickers + Note + Door Handle */}
                <div className="flex items-center justify-between my-auto">
                  <div className="flex flex-col gap-2 items-start">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSpinMagnet();
                      }}
                      aria-label="Spin cute fridge star magnet"
                      style={{ transform: `rotate(${magnetSpin * 180}deg)` }}
                      className="pq-reduced-motion-none w-9 h-9 rounded-full bg-[#EF9F27]/20 border-[0.5px] border-[#EF9F27] flex items-center justify-center text-[#D97706] shadow-xs transition-transform duration-500"
                    >
                      <i className="ti ti-star-filled text-base" aria-hidden="true" />
                    </button>

                    <div className="rounded-lg bg-[#FFF9DB] border-[0.5px] border-[#EF9F27]/60 px-2 py-1 shadow-xs -rotate-3">
                      <p className="text-[9px] font-extrabold text-amber-900 leading-tight">
                        {doorOpen ? 'Tap door to close' : 'Tap to peek!'}
                      </p>
                    </div>
                  </div>

                  <div className="w-2.5 h-24 rounded-full bg-[#97C459] border-[0.5px] border-[#639922]/50 shadow-sm" />
                </div>

                <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500">
                  <span>{fridgeItems.length} chilled items inside</span>
                  <span className="px-1.5 py-0.5 rounded bg-white/80 text-[#639922] font-bold">
                    Eco Mode
                  </span>
                </div>

                {/* Inner Door Condiment Pocket (visible from back/side when swung open) */}
                <div
                  aria-hidden="true"
                  className="absolute inset-y-4 left-3 right-3 rounded-xl border-[0.5px] border-[#97C459]/40 bg-[#F7FBF9]/85 flex flex-col justify-around p-2 pointer-events-none"
                  style={{
                    transform: 'translateZ(-4px) rotateY(180deg)',
                    backfaceVisibility: 'hidden'
                  }}
                >
                  <div className="h-7 rounded-lg bg-[#E3EEF6]/70 border-[0.5px] border-sky-200 flex items-center px-2 gap-2 text-[10px] font-bold text-slate-600">
                    <i className="ti ti-bottle text-[#639922]" /> Door Rack
                  </div>
                  <div className="h-7 rounded-lg bg-[#EEF4F0] border-[0.5px] border-[#97C459]/40 flex items-center px-2 gap-2 text-[10px] font-bold text-slate-600">
                    <i className="ti ti-droplet text-[#EF9F27]" /> Fresh Sauces
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Freezer Drawer */}
            <Freezer
              drawerOpen={drawerOpen}
              onToggleDrawer={onToggleDrawer}
              freezerItems={freezerItems}
              itemsMeta={itemsMeta}
              selectedId={selectedId}
              matchesFilter={matchesFilter}
              onSelect={onSelect}
            />
          </div>
        </div>

        {/* Cozy Woven Kitchen Mat + Soft Floor Ellipse */}
        <div className="relative mt-3 flex flex-col items-center">
          <div
            aria-hidden="true"
            className="w-64 h-7 rounded-[999px] bg-[#639922]/22 blur-md"
          />
          <div
            aria-hidden="true"
            className="-mt-3 w-72 h-6 rounded-2xl bg-[#EEF4F0] border-[0.5px] border-[#97C459]/50 shadow-xs flex items-center justify-center"
            style={{ transform: 'rotateX(58deg)' }}
          >
            <div className="w-60 h-2.5 rounded-full bg-[#97C459]/30" />
          </div>
        </div>
        </div>
      </div>

      <p className="text-[11px] opacity-65 text-center mt-1">
        Drag stage to rotate • Tap star magnet • Double-click to reset
      </p>
    </div>
  );
}

function DetailPanel({
  item,
  info,
  freezerFull,
  feedback,
  onRescue,
  onUse,
  onFreeze,
  onDiscard
}) {
  if (!item || !info) {
    return (
      <div className="rounded-2xl border-[0.5px] border-[var(--pq-border,#d8e2dc)] bg-[var(--pq-surface,#ffffff)] p-5 text-center pq-card-game">
        <i className="ti ti-hand-click text-2xl text-[#639922] mb-1 inline-block" aria-hidden="true" />
        <p className="text-sm font-bold">Tap any 3D item tile to inspect</p>
        <p className="text-xs opacity-70 mt-1">
          Rescue expiring ingredients for XP combos, use items, or freeze them for 30 days.
        </p>
      </div>
    );
  }

  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - info.freshnessRatio);

  return (
    <div className="rounded-2xl border-[0.5px] border-[var(--pq-border,#d8e2dc)] bg-[var(--pq-surface,#ffffff)] p-4 space-y-3.5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 72 72" className="w-16 h-16 -rotate-90">
              <circle cx="36" cy="36" r={radius} fill="none" stroke="#EEF4F0" strokeWidth="6" />
              <circle
                cx="36"
                cy="36"
                r={radius}
                fill="none"
                stroke={info.ringColor}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="pq-reduced-motion-none transition-all duration-500"
              />
            </svg>
            <span className="absolute text-xs font-extrabold">{info.freshnessPct}%</span>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-extrabold truncate">{item.name}</h3>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border-[0.5px] ${info.pillClass}`}>
                {info.status}
              </span>
            </div>
            <p className="text-xs opacity-75 mt-0.5">
              {item.quantity} {item.unit} • {item.location === 'freezer' ? 'Freezer' : 'Fridge'} •{' '}
              <strong>{info.timeLeftText}</strong>
            </p>
          </div>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-xl bg-[#EEF4F0] border-[0.5px] border-[#97C459] px-3 py-2 text-xs font-bold text-[#3C6014]"
        >
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onRescue(item, info)}
          className="pq-btn-3d inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#639922] hover:bg-[#53831B] border-[#456D17] text-white text-xs font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639922]"
        >
          <i className="ti ti-heart-handshake text-sm" aria-hidden="true" />
          Rescue (+{info.rescueXp} XP)
        </button>

        <button
          type="button"
          onClick={() => onUse(item)}
          className="pq-btn-3d inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#EEF4F0] hover:bg-[#DFECE3] text-slate-800 border-[0.5px] border-[#97C459] text-xs font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639922]"
        >
          <i className="ti ti-circle-minus text-sm" aria-hidden="true" />
          Use one
        </button>

        <button
          type="button"
          onClick={() => onFreeze(item)}
          className="pq-btn-3d inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#E3EEF6] hover:bg-[#D2E4F1] text-sky-950 border-[0.5px] border-sky-400 text-xs font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639922]"
        >
          <i className="ti ti-snowflake text-sm" aria-hidden="true" />
          {freezerFull && item.location !== 'freezer' ? 'Freezer full (4/4)' : 'Freeze for a month'}
        </button>

        <button
          type="button"
          onClick={() => onDiscard(item, info)}
          className="pq-btn-3d inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border-[0.5px] border-rose-300 text-xs font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          <i className="ti ti-trash text-sm" aria-hidden="true" />
          Discard
        </button>
      </div>
    </div>
  );
}

function ActivityLog({ entries }) {
  return (
    <div className="rounded-2xl border-[0.5px] border-[var(--pq-border,#d8e2dc)] bg-[var(--pq-surface,#ffffff)] p-4">
      <h3 className="text-xs font-extrabold uppercase tracking-wider opacity-75 mb-2.5">
        Recent Activity
      </h3>
      {entries.length === 0 ? (
        <p className="text-xs opacity-70 italic">No activity yet. Rescue something to start.</p>
      ) : (
        <ul className="space-y-1.5">
          {entries.slice(0, 4).map((entry) => (
            <li
              key={entry.id}
              className="flex items-center justify-between gap-2 text-xs py-1 border-b-[0.5px] border-[var(--pq-border,#d8e2dc)] last:border-b-0"
            >
              <span className="truncate">{entry.label}</span>
              {entry.xp > 0 && (
                <span className="font-extrabold text-[#639922] shrink-0">+{entry.xp} XP</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function PantryFridge3D({
  items = [],
  onRescue,
  onUse,
  onFreeze,
  onDiscard,
  showHud = true
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [doorOpen, setDoorOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lightOn, setLightOn] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [magnetSpin, setMagnetSpin] = useState(0);
  const [rotation, setRotation] = useState({ x: -4, y: -6 });
  const [isDragging, setIsDragging] = useState(false);

  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [floatingPopups, setFloatingPopups] = useState([]);

  // Internal progress & activity state
  const [xp, setXp] = useState(140);
  const [coins, setCoins] = useState(25);
  const [rescuedCount, setRescuedCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [wastedCount, setWastedCount] = useState(0);
  const [activityLog, setActivityLog] = useState([]);
  const [levelUpNotice, setLevelUpNotice] = useState('');

  const dragRef = useRef({ active: false, startX: 0, startY: 0, baseRotX: -4, baseRotY: -6 });

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const spawnPopup = useCallback((text) => {
    const id = `${Date.now()}-${Math.random()}`;
    const x = 35 + Math.round(Math.random() * 30);
    setFloatingPopups((prev) => [...prev, { id, text, x }].slice(-4));
    setTimeout(() => {
      setFloatingPopups((prev) => prev.filter((p) => p.id !== id));
    }, 1400);
  }, []);

  const itemsMeta = useMemo(() => {
    const map = new Map();
    for (const item of items) {
      map.set(item.id, getFreshnessInfo(item, nowMs));
    }
    return map;
  }, [items, nowMs]);

  const fridgeItems = useMemo(
    () => items.filter((i) => i.location !== 'freezer'),
    [items]
  );
  const freezerItems = useMemo(
    () => items.filter((i) => i.location === 'freezer'),
    [items]
  );

  const expiredCount = useMemo(
    () => items.filter((i) => (itemsMeta.get(i.id)?.remainingHours ?? 1) <= 0).length,
    [items, itemsMeta]
  );

  const healthPct = useMemo(() => {
    if (items.length === 0) return 100;
    const healthy = items.filter((i) => (itemsMeta.get(i.id)?.remainingHours ?? 0) > 24).length;
    return Math.round((healthy / items.length) * 100);
  }, [items, itemsMeta]);

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedId) || null,
    [items, selectedId]
  );

  const matchesFilter = useCallback(
    (item) => {
      if (locationFilter !== 'all' && item.location !== locationFilter) return false;
      if (search.trim() && !item.name.toLowerCase().includes(search.trim().toLowerCase())) {
        return false;
      }
      return true;
    },
    [locationFilter, search]
  );

  const awardXp = useCallback(
    (earnedXp, earnedCoins = 0) => {
      if (earnedXp <= 0 && earnedCoins <= 0) return;
      setXp((prev) => {
        const next = prev + earnedXp;
        const beforeTitle = getLevelMeta(prev).title;
        const afterTitle = getLevelMeta(next).title;
        if (beforeTitle !== afterTitle) {
          setLevelUpNotice(`Level Up! You reached ${afterTitle}!`);
          playGameSound('levelup', soundEnabled);
        }
        return next;
      });
      if (earnedCoins > 0) {
        setCoins((c) => c + earnedCoins);
      }
    },
    [soundEnabled]
  );

  const pushActivity = useCallback((label, awardedXp = 0) => {
    setActivityLog((prev) => [
      { id: `${Date.now()}-${Math.random()}`, label, xp: awardedXp },
      ...prev
    ].slice(0, 4));
  }, []);

  const handleToggleDoor = useCallback(() => {
    playGameSound('door', soundEnabled);
    setDoorOpen((prev) => {
      const next = !prev;
      setLightOn(next);
      return next;
    });
  }, [soundEnabled]);

  const handleToggleDrawer = useCallback(() => {
    playGameSound('freeze', soundEnabled);
    setDrawerOpen((prev) => !prev);
  }, [soundEnabled]);

  const handleFilterChange = useCallback(
    (nextFilter) => {
      playGameSound('pop', soundEnabled);
      setLocationFilter(nextFilter);
      if (nextFilter === 'fridge') {
        setDoorOpen(true);
        setLightOn(true);
      } else if (nextFilter === 'freezer') {
        setDrawerOpen(true);
      }
    },
    [soundEnabled]
  );

  const handleRescueAction = useCallback(
    (item, info) => {
      const earned = info.rescueXp;
      const coinBonus = earned > 0 ? Math.max(2, Math.round(earned / 4)) : 0;
      awardXp(earned, coinBonus);
      if (earned > 0) {
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setRescuedCount((c) => c + 1);
        playGameSound('rescue', soundEnabled);
        spawnPopup(nextCombo > 1 ? `+${earned} XP • ${nextCombo}x Combo!` : `+${earned} XP ✨`);
      } else {
        playGameSound('error', soundEnabled);
      }
      pushActivity(`Rescued ${item.name}`, earned);
      setFeedback(
        earned > 0
          ? `Rescued ${item.name}! Earned +${earned} XP & +${coinBonus} coins.`
          : `${item.name} had expired (0 XP). Consider discarding or composting it.`
      );
      onRescue?.(item.id);
    },
    [awardXp, combo, soundEnabled, spawnPopup, pushActivity, onRescue]
  );

  const handleUseAction = useCallback(
    (item) => {
      playGameSound('pop', soundEnabled);
      awardXp(10, 2);
      spawnPopup('+10 XP 🍽️');
      pushActivity(`Used 1 ${item.unit} of ${item.name}`, 10);
      setFeedback(`Used 1 ${item.unit} of ${item.name} (+10 XP).`);
      onUse?.(item.id);
    },
    [soundEnabled, awardXp, spawnPopup, pushActivity, onUse]
  );

  const handleFreezeAction = useCallback(
    (item) => {
      if (item.location !== 'freezer' && freezerItems.length >= FREEZER_CAPACITY) {
        playGameSound('error', soundEnabled);
        setFeedback(`Freezer is full (${FREEZER_CAPACITY}/${FREEZER_CAPACITY} items). Use or discard a frozen item first!`);
        return;
      }
      playGameSound('freeze', soundEnabled);
      awardXp(15, 3);
      setDrawerOpen(true);
      spawnPopup('+15 XP ❄️');
      pushActivity(`Froze ${item.name} (+30 days)`, 15);
      setFeedback(`${item.name} moved to the freezer (+720h shelf life, +15 XP).`);
      onFreeze?.(item.id);
    },
    [freezerItems.length, soundEnabled, awardXp, spawnPopup, pushActivity, onFreeze]
  );

  const handleDiscardAction = useCallback(
    (item, info) => {
      const isExpired = info.remainingHours <= 0;
      if (isExpired) {
        setWastedCount((w) => w + 1);
        setCombo(0);
      }
      playGameSound('error', soundEnabled);
      pushActivity(`${isExpired ? 'Wasted' : 'Discarded'} ${item.name}`, 0);
      setFeedback(
        isExpired
          ? `Discarded expired ${item.name}. Waste Monster felt that!`
          : `Removed ${item.name} from storage.`
      );
      setSelectedId(null);
      onDiscard?.(item.id);
    },
    [soundEnabled, pushActivity, onDiscard]
  );

  const stageHandlers = useMemo(
    () => ({
      isDragging,
      onPointerDown: (e) => {
        if (e.target.closest('button')) return;
        dragRef.current = {
          active: true,
          startX: e.clientX,
          startY: e.clientY,
          baseRotX: rotation.x,
          baseRotY: rotation.y
        };
        setIsDragging(true);
      },
      onPointerMove: (e) => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        const nextY = clamp(dragRef.current.baseRotY + dx * 0.28, -40, 40);
        const nextX = clamp(dragRef.current.baseRotX - dy * 0.2, -20, 12);
        setRotation({ x: nextX, y: nextY });
      },
      onPointerUp: () => {
        dragRef.current.active = false;
        setIsDragging(false);
      },
      onPointerCancel: () => {
        dragRef.current.active = false;
        setIsDragging(false);
      },
      onDoubleClick: () => {
        setRotation({ x: -4, y: -6 });
      }
    }),
    [isDragging, rotation.x, rotation.y]
  );

  const fridgeOverflow = fridgeItems.length > FRIDGE_CAPACITY;

  return (
    <section
      aria-label="Interactive 3D Pantry Fridge"
      className="space-y-4 text-[var(--pq-text,#1e293b)]"
    >
      {showHud && (
        <ProgressHeader
          xp={xp}
          coins={coins}
          rescuedCount={rescuedCount}
          healthPct={healthPct}
          combo={combo}
          levelUpNotice={levelUpNotice}
        />
      )}

      {/* Search, Filter & Controls Bar */}
      <div className="rounded-2xl border-[0.5px] border-[var(--pq-border,#d8e2dc)] bg-[var(--pq-surface,#ffffff)] p-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <label htmlFor="fridge-3d-search" className="sr-only">
            Search groceries in 3D fridge
          </label>
          <i
            className="ti ti-search absolute left-3 top-1/2 -translate-y-1/2 text-sm opacity-55"
            aria-hidden="true"
          />
          <input
            id="fridge-3d-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find an ingredient…"
            className="w-full pl-9 pr-3 py-2 rounded-xl border-[0.5px] border-[var(--pq-border,#d8e2dc)] bg-[var(--pq-surface-muted,#faf6ee)] text-base sm:text-xs font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639922]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter by compartment"
            className="inline-flex rounded-xl p-1 bg-[var(--pq-surface-muted,#faf6ee)] border-[0.5px] border-[var(--pq-border,#d8e2dc)]"
          >
            {['all', 'fridge', 'freezer'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => handleFilterChange(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639922] ${
                  locationFilter === tab
                    ? 'bg-[#639922] text-white'
                    : 'opacity-75 hover:opacity-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setLightOn((v) => !v)}
            aria-pressed={lightOn}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border-[0.5px] border-[var(--pq-border,#d8e2dc)] bg-[var(--pq-surface-muted,#faf6ee)] text-xs font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639922]"
          >
            <i className={`ti ${lightOn ? 'ti-bulb text-[#EF9F27]' : 'ti-bulb-off opacity-60'}`} aria-hidden="true" />
            Light
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            aria-pressed={soundEnabled}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border-[0.5px] border-[var(--pq-border,#d8e2dc)] bg-[var(--pq-surface-muted,#faf6ee)] text-xs font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639922]"
          >
            <i className={`ti ${soundEnabled ? 'ti-volume text-[#639922]' : 'ti-volume-off opacity-60'}`} aria-hidden="true" />
            SFX
          </button>
        </div>
      </div>

      {fridgeOverflow && (
        <div
          role="status"
          className="rounded-xl border-[0.5px] border-[#EF9F27] bg-[#EF9F27]/12 px-3.5 py-2 text-xs font-bold text-[#9A5B06]"
        >
          Fridge shelves are at capacity ({FRIDGE_CAPACITY}/{FRIDGE_CAPACITY}). Showing the first {FRIDGE_CAPACITY} chilled items — freeze or use an item to make space!
        </div>
      )}

      {/* Main 3D Stage + Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 rounded-2xl border-[0.5px] border-[var(--pq-border,#d8e2dc)] bg-[var(--pq-surface,#ffffff)] p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <div className="grid grid-cols-2 sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleDoor}
                className="pq-btn-3d px-2.5 py-1.5 rounded-xl bg-[#EEF4F0] text-[#456D17] text-[11px] font-bold border-[0.5px] border-[#97C459] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639922]"
              >
                {doorOpen ? 'Close Door' : 'Open Door'}
              </button>
              <button
                type="button"
                onClick={handleToggleDrawer}
                className="pq-btn-3d px-2.5 py-1.5 rounded-xl bg-[#E3EEF6] text-sky-900 text-[11px] font-bold border-[0.5px] border-sky-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639922]"
              >
                {drawerOpen ? 'Close Freezer' : 'Open Freezer'}
              </button>
            </div>

            {/* 3D Camera Angle Presets */}
            <div className="grid grid-cols-4 sm:flex items-center gap-1">
              {CAMERA_PRESETS.map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => {
                    playGameSound('pop', soundEnabled);
                    setRotation({ x: cam.x, y: cam.y });
                    if (cam.id === 'freezer') setDrawerOpen(true);
                  }}
                  className="px-2 py-1.5 rounded-xl bg-[var(--pq-surface-muted,#faf6ee)] border-[0.5px] border-[var(--pq-border,#d8e2dc)] text-[10px] font-bold hover:border-[#639922] text-center whitespace-nowrap"
                >
                  {cam.label}
                </button>
              ))}
            </div>
          </div>

          <Fridge
            rotation={rotation}
            doorOpen={doorOpen}
            drawerOpen={drawerOpen}
            lightOn={lightOn}
            magnetSpin={magnetSpin}
            onSpinMagnet={() => {
              setMagnetSpin((n) => n + 1);
              playGameSound('pop', soundEnabled);
              spawnPopup('Lucky Magnet! ⭐');
            }}
            onToggleDoor={handleToggleDoor}
            onToggleDrawer={handleToggleDrawer}
            fridgeItems={fridgeItems}
            freezerItems={freezerItems}
            itemsMeta={itemsMeta}
            selectedId={selectedId}
            matchesFilter={matchesFilter}
            onSelect={(id) => {
              playGameSound('pop', soundEnabled);
              setSelectedId(id);
              setFeedback('');
            }}
            floatingPopups={floatingPopups}
            stageHandlers={stageHandlers}
          />
        </div>

        <div className="lg:col-span-5 space-y-4">
          <DetailPanel
            item={selectedItem}
            info={selectedItem ? itemsMeta.get(selectedItem.id) : null}
            freezerFull={freezerItems.length >= FREEZER_CAPACITY}
            feedback={feedback}
            onRescue={handleRescueAction}
            onUse={handleUseAction}
            onFreeze={handleFreezeAction}
            onDiscard={handleDiscardAction}
          />

          {showHud && (
            <Monster
              expiredCount={expiredCount}
              wastedCount={wastedCount}
              onTapSound={() => playGameSound('pop', soundEnabled)}
            />
          )}

          <ActivityLog entries={activityLog} />
        </div>
      </div>
    </section>
  );
}
