import { ACHIEVEMENTS, LEVELS } from '../data/constants';
import { addDaysToDateKey, diffCalendarDays, getLocalDateKey } from './dateUtils';

export function getLevelInfo(xp = 0) {
  let current = LEVELS[0];
  let next = LEVELS[1] || null;

  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].minXp) {
      current = LEVELS[i];
      next = LEVELS[i + 1] || null;
    }
  }

  const currentFloor = current.minXp;
  const nextCeil = next ? next.minXp : current.minXp;
  const span = next ? nextCeil - currentFloor : 1;
  const earnedInLevel = next ? xp - currentFloor : 1;
  const progressPercent = next ? Math.min(100, Math.max(0, Math.round((earnedInLevel / span) * 100))) : 100;
  const xpToNext = next ? Math.max(0, nextCeil - xp) : 0;

  return {
    level: current.level,
    title: current.title,
    nextLevel: next,
    progressPercent,
    xpToNext
  };
}

export function getRescueXpByUrgency(escapeGroup, daysRemaining) {
  if (escapeGroup === 'expired') return { xp: 50, coins: 12 };
  if (escapeGroup === 'critical') {
    return daysRemaining === 0 ? { xp: 45, coins: 10 } : { xp: 35, coins: 8 };
  }
  if (escapeGroup === 'warning') return { xp: 25, coins: 6 };
  return { xp: 15, coins: 4 };
}

/**
 * Ensures daily streak and zero-waste streak are updated accurately across timezones.
 * Returns updated UserProgress and any triggered celebration events.
 */
export function syncDailyProgress(progress, now = new Date()) {
  const todayKey = getLocalDateKey(now);
  const events = [];

  let updated = {
    ...progress,
    stats: { ...progress.stats },
    dailyActivity:
      progress.dailyActivity?.date === todayKey
        ? { ...progress.dailyActivity }
        : {
            date: todayKey,
            rescuedToday: 0,
            cookedToday: 0,
            addedToday: 0,
            duplicatesAvoidedToday: 0,
            expiredToday: 0,
            shopCompletedToday: 0
          }
  };

  const lastActive = updated.lastActiveDate;
  if (!lastActive) {
    updated.streak = 1;
    updated.lastActiveDate = todayKey;
  } else {
    const gap = diffCalendarDays(lastActive, todayKey);
    if (gap === 1) {
      updated.streak = (updated.streak || 0) + 1;
      updated.lastActiveDate = todayKey;
    } else if (gap > 1) {
      updated.streak = 1;
      updated.lastActiveDate = todayKey;
      events.push({
        type: 'info',
        title: 'Fresh Streak Started!',
        message: 'Welcome back! Check in daily to rebuild your rescue streak.'
      });
    }
  }

  // Zero-waste streak check: if at least 1 day passed since lastZeroWasteCheckDate and no expired items recorded since
  const lastZero = updated.lastZeroWasteCheckDate || todayKey;
  const zeroGap = diffCalendarDays(lastZero, todayKey);
  if (zeroGap >= 1) {
    if ((progress.dailyActivity?.expiredToday || 0) === 0 && zeroGap === 1) {
      updated.zeroWasteStreak = (updated.zeroWasteStreak || 0) + 1;
      // Consecutive zero-waste days weaken the monster
      updated.monsterLevel = Math.max(0, (updated.monsterLevel ?? 1) - 1);
    } else if (zeroGap > 1) {
      // Keep zero-waste streak only if they weren't gone with expired items; gently advance by 1 on return if nothing expired
      updated.zeroWasteStreak = Math.max(1, updated.zeroWasteStreak || 1);
    }
    updated.lastZeroWasteCheckDate = todayKey;

    // 5-day zero-waste streak special reward (can trigger once per 5-day milestone)
    if (updated.zeroWasteStreak >= 5 && !(updated.claimedRewards || []).includes(`zero-waste-5-${Math.floor(updated.zeroWasteStreak / 5)}`)) {
      const milestoneKey = `zero-waste-5-${Math.floor(updated.zeroWasteStreak / 5)}`;
      updated.claimedRewards = [...(updated.claimedRewards || []), milestoneKey];
      updated.xp += 150;
      updated.coins += 75;
      updated.monsterLevel = 0;
      events.push({
        type: 'celebration',
        title: '5-Day Zero-Waste Streak!',
        message: 'Munchy shrank to Tiny & Sleepy! +150 XP and +75 Coins!'
      });
    }
  }

  const levelInfo = getLevelInfo(updated.xp);
  updated.level = levelInfo.level;

  const achievementCheck = evaluateAchievements(updated);
  updated = achievementCheck.progress;
  events.push(...achievementCheck.events);

  return { progress: updated, events };
}

export function evaluateAchievements(progress) {
  const unlocked = new Set(progress.unlockedAchievements || []);
  const newlyUnlocked = [];
  let xp = progress.xp || 0;
  let coins = progress.coins || 0;

  const stats = progress.stats || {};
  const levelInfo = getLevelInfo(xp);

  const conditions = {
    'first-grocery-added': (stats.groceriesAdded || 0) >= 1,
    'first-food-rescued': (stats.itemsRescued || 0) >= 1,
    'five-day-streak': (progress.streak || 0) >= 5,
    'zero-waste-champion': (progress.zeroWasteStreak || 0) >= 5,
    'recipe-explorer': (stats.recipesCooked || 0) >= 1,
    'smart-shopper': (stats.duplicatesAvoided || 0) >= 1,
    'pantry-master': levelInfo.level >= 6,
    'fridge-guardian': (stats.itemsRescued || 0) >= 5
  };

  for (const achievement of ACHIEVEMENTS) {
    if (!unlocked.has(achievement.id) && conditions[achievement.id]) {
      unlocked.add(achievement.id);
      xp += achievement.xpReward;
      coins += achievement.coinReward;
      newlyUnlocked.push(achievement);
    }
  }

  // Re-check pantry-master in case achievement XP pushed user to Level 6
  const updatedLevelInfo = getLevelInfo(xp);
  if (!unlocked.has('pantry-master') && updatedLevelInfo.level >= 6) {
    const pm = ACHIEVEMENTS.find((a) => a.id === 'pantry-master');
    if (pm) {
      unlocked.add(pm.id);
      xp += pm.xpReward;
      coins += pm.coinReward;
      newlyUnlocked.push(pm);
    }
  }

  const finalLevelInfo = getLevelInfo(xp);
  const events = newlyUnlocked.map((ach) => ({
    type: 'achievement',
    title: `Achievement Unlocked: ${ach.title}`,
    message: `${ach.icon} +${ach.xpReward} XP & +${ach.coinReward} Coins!`,
    achievement: ach
  }));

  return {
    progress: {
      ...progress,
      xp,
      coins,
      level: finalLevelInfo.level,
      unlockedAchievements: Array.from(unlocked)
    },
    newlyUnlocked,
    events
  };
}

export function applyXpAndCoins(progress, { xpDelta = 0, coinsDelta = 0, monsterDelta = 0 } = {}) {
  const prevLevel = getLevelInfo(progress.xp || 0).level;
  let nextXp = Math.max(0, (progress.xp || 0) + xpDelta);
  let nextCoins = Math.max(0, (progress.coins || 0) + coinsDelta);
  const nextMonster = Math.min(4, Math.max(0, (progress.monsterLevel ?? 1) + monsterDelta));

  let nextProgress = {
    ...progress,
    xp: nextXp,
    coins: nextCoins,
    monsterLevel: nextMonster
  };

  const achResult = evaluateAchievements(nextProgress);
  nextProgress = achResult.progress;

  const newLevelInfo = getLevelInfo(nextProgress.xp);
  nextProgress.level = newLevelInfo.level;

  const events = [...achResult.events];
  if (newLevelInfo.level > prevLevel) {
    events.unshift({
      type: 'levelup',
      title: `Level Up! Level ${newLevelInfo.level}`,
      message: `You are now a ${newLevelInfo.title}!`,
      levelInfo: newLevelInfo
    });
  }

  return { progress: nextProgress, events };
}

export function isStreakAtRisk(progress, now = new Date()) {
  const todayKey = getLocalDateKey(now);
  const daily = progress.dailyActivity;
  if (!daily || daily.date !== todayKey) return true;
  const actionsToday =
    (daily.rescuedToday || 0) +
    (daily.cookedToday || 0) +
    (daily.addedToday || 0) +
    (daily.duplicatesAvoidedToday || 0);
  return actionsToday === 0 && now.getHours() >= 18;
}

export function getMonsterStageInfo(monsterLevel = 1) {
  const stages = [
    {
      stage: 0,
      name: 'Tiny Sprout Puff',
      mood: 'Sleepy & Peaceful',
      description: 'Your zero-waste habits keep Munchy tiny, sleepy, and harmless!'
    },
    {
      stage: 1,
      name: 'Curious Nibbler',
      mood: 'Mildly Peckish',
      description: 'Munchy is peeking at your fridge. Rescue an item to shrink him!'
    },
    {
      stage: 2,
      name: 'Plump Snacker',
      mood: 'Looking for Leftovers',
      description: 'A few expiring goodies caught Munchy’s eye. Cook a rescue meal!'
    },
    {
      stage: 3,
      name: 'Chubby Hoarder',
      mood: 'Hungry & Bouncy',
      description: 'Munchy grew from missed expirations. Tackle Expiry Escape to shrink him!'
    },
    {
      stage: 4,
      name: 'Giant Crumb King',
      mood: 'Dramatically Hungry',
      description: 'Whoa, Munchy is huge! Rescue items and hit a zero-waste streak to tame him!'
    }
  ];
  return stages[Math.min(4, Math.max(0, monsterLevel))] || stages[1];
}

export function createYesterdayKey(now = new Date()) {
  return addDaysToDateKey(getLocalDateKey(now), -1);
}
