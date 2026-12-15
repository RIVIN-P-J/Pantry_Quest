import { describe, expect, it } from 'vitest';
import { SEED_RECIPES } from '../data/recipes';
import { createDemoSeedData } from '../data/seedData';
import { addDaysToDateKey, diffCalendarDays, getExpiryMetrics, getLocalDateKey } from '../utils/dateUtils';
import { applyXpAndCoins, getLevelInfo, getRescueXpByUrgency, syncDailyProgress } from '../utils/gamification';
import { generateDailyMissions } from '../utils/missions';
import { rankRecipesByPantry } from '../utils/recipes';

describe('Date & Expiry Metrics', () => {
  it('computes calendar day differences accurately across month/year boundaries', () => {
    expect(diffCalendarDays('2026-12-30', '2027-01-02')).toBe(3);
    expect(diffCalendarDays('2026-03-07', '2026-03-09')).toBe(2); // DST boundary in US timezones
  });

  it('classifies expiry buckets accurately into expired, critical, warning, and safe', () => {
    const now = new Date(2026, 11, 14, 12, 0, 0); // Dec 14, 2026 12:00 local
    const todayKey = getLocalDateKey(now);

    expect(getExpiryMetrics(addDaysToDateKey(todayKey, -1), now).escapeGroup).toBe('expired');
    expect(getExpiryMetrics(todayKey, now).escapeGroup).toBe('critical');
    expect(getExpiryMetrics(addDaysToDateKey(todayKey, 1), now).escapeGroup).toBe('critical');
    expect(getExpiryMetrics(addDaysToDateKey(todayKey, 3), now).escapeGroup).toBe('warning');
    expect(getExpiryMetrics(addDaysToDateKey(todayKey, 7), now).escapeGroup).toBe('safe');
  });

  it('scales rescue XP by urgency', () => {
    const expired = getRescueXpByUrgency('expired', -1);
    const today = getRescueXpByUrgency('critical', 0);
    const safe = getRescueXpByUrgency('safe', 10);
    expect(expired.xp).toBeGreaterThan(today.xp);
    expect(today.xp).toBeGreaterThan(safe.xp);
  });
});

describe('Gamification Engine', () => {
  it('resolves all 6 level thresholds properly', () => {
    expect(getLevelInfo(0).title).toBe('Pantry Beginner');
    expect(getLevelInfo(100).title).toBe('Grocery Explorer');
    expect(getLevelInfo(250).title).toBe('Food Rescuer');
    expect(getLevelInfo(500).title).toBe('Kitchen Hero');
    expect(getLevelInfo(850).title).toBe('Zero Waste Champion');
    expect(getLevelInfo(1300).title).toBe('Pantry Master');
  });

  it('increments streak on consecutive day and resets when a day is missed', () => {
    const base = createDemoSeedData('tester').userProgress;
    base.lastActiveDate = '2026-12-13';
    base.lastZeroWasteCheckDate = '2026-12-13';
    base.streak = 3;
    base.zeroWasteStreak = 4;

    const dec14 = new Date(2026, 11, 14, 10, 0, 0);
    const nextDay = syncDailyProgress(base, dec14);
    expect(nextDay.progress.streak).toBe(4);
    expect(nextDay.progress.zeroWasteStreak).toBe(5);
    expect(nextDay.progress.unlockedAchievements).toContain('zero-waste-champion');

    // Simulate skipping 2 days -> streak resets to 1
    const dec17 = new Date(2026, 11, 17, 10, 0, 0);
    const missed = syncDailyProgress(nextDay.progress, dec17);
    expect(missed.progress.streak).toBe(1);
  });

  it('awards achievements once only even across multiple updates', () => {
    const base = createDemoSeedData('tester').userProgress;
    base.stats.itemsRescued = 1;
    const first = applyXpAndCoins(base, { xpDelta: 20 });
    expect(first.progress.unlockedAchievements).toContain('first-food-rescued');
    const xpAfterFirst = first.progress.xp;

    const second = applyXpAndCoins(first.progress, { xpDelta: 0 });
    expect(second.progress.xp).toBe(xpAfterFirst);
    expect(second.events).toHaveLength(0);
  });
});

describe('Daily Quests & Recipe Rescue', () => {
  it('generates inventory-driven daily missions that change by date', () => {
    const seed = createDemoSeedData('tester');
    const dec14 = new Date(2026, 11, 14, 10, 0, 0);
    const dec15 = new Date(2026, 11, 15, 10, 0, 0);

    const m1 = generateDailyMissions(seed.groceries, seed.userProgress, dec14);
    const m2 = generateDailyMissions(seed.groceries, seed.userProgress, dec15);

    expect(m1.length).toBeGreaterThanOrEqual(3);
    expect(m1[0].id).not.toBe(m2[0].id);
  });

  it('includes at least 15 seed recipes and ranks near-expiry matches first', () => {
    expect(SEED_RECIPES.length).toBeGreaterThanOrEqual(15);
    const seed = createDemoSeedData('tester');
    const ranked = rankRecipesByPantry(SEED_RECIPES, seed.groceries, new Date());
    expect(ranked[0].nearExpiryMatchCount).toBeGreaterThan(0);
    expect(ranked[0].rescueScore).toBeGreaterThanOrEqual(ranked[ranked.length - 1].rescueScore);
  });
});
