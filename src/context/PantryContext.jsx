import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SEED_RECIPES } from '../data/recipes';
import { notificationService } from '../services/notificationService';
import { storageService } from '../services/storageService';
import { addDaysToDateKey, getExpiryMetrics, getLocalDateKey } from '../utils/dateUtils';
import {
  applyXpAndCoins,
  getLevelInfo,
  getRescueXpByUrgency,
  isStreakAtRisk,
  syncDailyProgress
} from '../utils/gamification';
import { generateDailyMissions } from '../utils/missions';
import { doesIngredientMatchGrocery, rankRecipesByPantry } from '../utils/recipes';

const PantryContext = createContext(null);

function makeId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function PantryProvider({ children }) {
  const [userId, setUserId] = useState(() => storageService.getActiveUserId());
  const [profiles, setProfiles] = useState(() => storageService.listProfiles());
  const [groceries, setGroceries] = useState([]);
  const [shoppingList, setShoppingList] = useState([]);
  const [userProgress, setUserProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);
  const [celebration, setCelebration] = useState(null);
  const [nowTick, setNowTick] = useState(() => new Date());

  // Live clock tick every 30s so countdowns update smoothly from real timestamps
  useEffect(() => {
    const timer = setInterval(() => {
      setNowTick(new Date());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const pushToast = useCallback((toast) => {
    const id = makeId('toast');
    const entry = {
      id,
      type: toast.type || 'info',
      title: toast.title,
      message: toast.message
    };
    setToasts((prev) => [entry, ...prev].slice(0, 4));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleGamificationEvents = useCallback(
    (events, prefs) => {
      for (const ev of events) {
        if (ev.type === 'levelup' || ev.type === 'celebration' || ev.type === 'achievement') {
          setCelebration(ev);
        }
        if (prefs?.inAppBanners !== false) {
          pushToast(ev);
        }
        if (prefs?.browserNotifications) {
          notificationService.send(ev.title, ev.message);
        }
      }
    },
    [pushToast]
  );

  // Load state for active user
  useEffect(() => {
    let active = true;
    setLoading(true);
    storageService.loadState(userId).then((loaded) => {
      if (!active) return;
      const synced = syncDailyProgress(loaded.userProgress, new Date());
      setGroceries(loaded.groceries);
      setShoppingList(loaded.shoppingList);
      setUserProgress(synced.progress);
      setLoading(false);
      if (synced.events.length > 0) {
        storageService.saveState(userId, {
          groceries: loaded.groceries,
          shoppingList: loaded.shoppingList,
          userProgress: synced.progress
        });
        handleGamificationEvents(synced.events, synced.progress.notificationPrefs);
      }
    });
    return () => {
      active = false;
    };
  }, [userId, handleGamificationEvents]);

  // Apply active theme attribute on document root
  useEffect(() => {
    const theme = userProgress?.activeTheme || 'fresh-meadow';
    document.documentElement.setAttribute('data-theme', theme);
  }, [userProgress?.activeTheme]);

  const commitState = useCallback(
    (nextGroceries, nextShopping, nextProgress) => {
      setGroceries(nextGroceries);
      setShoppingList(nextShopping);
      setUserProgress(nextProgress);
      storageService.saveState(userId, {
        groceries: nextGroceries,
        shoppingList: nextShopping,
        userProgress: nextProgress
      });
    },
    [userId]
  );

  const ensureTodayDaily = useCallback((prog) => {
    const today = getLocalDateKey();
    if (prog.dailyActivity?.date === today) {
      return { ...prog.dailyActivity };
    }
    return {
      date: today,
      rescuedToday: 0,
      cookedToday: 0,
      addedToday: 0,
      duplicatesAvoidedToday: 0,
      expiredToday: 0,
      shopCompletedToday: 0
    };
  }, []);

  const addGrocery = useCallback(
    (payload) => {
      if (!userProgress) return;
      const nowIso = new Date().toISOString();
      const newItem = {
        id: makeId('groc'),
        name: payload.name.trim(),
        category: payload.category,
        quantity: Number(payload.quantity),
        unit: payload.unit,
        purchaseDate: payload.purchaseDate,
        expiryDate: payload.expiryDate,
        storageLocation: payload.storageLocation,
        createdAt: nowIso,
        updatedAt: nowIso,
        status: 'active',
        isDemo: false
      };

      const nextGroceries = [newItem, ...groceries];
      const daily = ensureTodayDaily(userProgress);
      daily.addedToday += 1;

      const baseProg = {
        ...userProgress,
        stats: {
          ...userProgress.stats,
          groceriesAdded: (userProgress.stats?.groceriesAdded || 0) + 1
        },
        dailyActivity: daily
      };

      const reward = applyXpAndCoins(baseProg, { xpDelta: 10, coinsDelta: 2 });
      commitState(nextGroceries, shoppingList, reward.progress);
      pushToast({
        type: 'success',
        title: `Added ${newItem.name}!`,
        message: '+10 XP & +2 Coins for keeping your pantry tracked.'
      });
      handleGamificationEvents(reward.events, reward.progress.notificationPrefs);
      return newItem;
    },
    [groceries, shoppingList, userProgress, commitState, ensureTodayDaily, pushToast, handleGamificationEvents]
  );

  const updateGrocery = useCallback(
    (id, updates) => {
      if (!userProgress) return;
      const nowIso = new Date().toISOString();
      const nextGroceries = groceries.map((item) =>
        item.id === id
          ? {
              ...item,
              ...updates,
              name: updates.name !== undefined ? updates.name.trim() : item.name,
              quantity: updates.quantity !== undefined ? Number(updates.quantity) : item.quantity,
              updatedAt: nowIso
            }
          : item
      );
      commitState(nextGroceries, shoppingList, userProgress);
      pushToast({
        type: 'info',
        title: 'Pantry Updated',
        message: 'Item details saved.'
      });
    },
    [groceries, shoppingList, userProgress, commitState, pushToast]
  );

  const deleteGrocery = useCallback(
    (id) => {
      if (!userProgress) return;
      const target = groceries.find((g) => g.id === id);
      if (!target) return;

      const nextGroceries = groceries.filter((g) => g.id !== id);
      const historyEntry = {
        id: makeId('hist'),
        groceryId: target.id,
        groceryName: target.name,
        action: 'deleted',
        date: getLocalDateKey(),
        xpAwarded: 0
      };

      const nextProgress = {
        ...userProgress,
        history: [historyEntry, ...(userProgress.history || [])].slice(0, 80)
      };

      commitState(nextGroceries, shoppingList, nextProgress);
      pushToast({
        type: 'info',
        title: `Removed ${target.name}`,
        message: 'Removed from your pantry.'
      });
    },
    [groceries, shoppingList, userProgress, commitState, pushToast]
  );

  const useGrocery = useCallback(
    (id, amount = 1) => {
      if (!userProgress) return;
      const target = groceries.find((g) => g.id === id);
      if (!target || target.status !== 'active') return;

      const nextQty = Number((target.quantity - amount).toFixed(2));
      const nowIso = new Date().toISOString();
      const todayKey = getLocalDateKey();

      if (nextQty <= 0) {
        const nextGroceries = groceries.map((g) =>
          g.id === id ? { ...g, quantity: 0, status: 'consumed', updatedAt: nowIso } : g
        );
        const daily = ensureTodayDaily(userProgress);
        const metrics = getExpiryMetrics(target.expiryDate, nowTick);
        const wasUrgent = metrics.escapeGroup === 'critical' || metrics.escapeGroup === 'warning';
        if (wasUrgent) {
          daily.rescuedToday += 1;
        }

        const xpAwarded = wasUrgent ? 25 : 15;
        const historyEntry = {
          id: makeId('hist'),
          groceryId: target.id,
          groceryName: target.name,
          action: 'consumed',
          date: todayKey,
          xpAwarded
        };

        const baseProg = {
          ...userProgress,
          dailyActivity: daily,
          history: [historyEntry, ...(userProgress.history || [])].slice(0, 80)
        };

        const reward = applyXpAndCoins(baseProg, {
          xpDelta: xpAwarded,
          coinsDelta: wasUrgent ? 5 : 2,
          monsterDelta: wasUrgent ? -1 : 0
        });

        commitState(nextGroceries, shoppingList, reward.progress);
        pushToast({
          type: 'success',
          title: `${target.name} Used Up!`,
          message: `Moved to consumed history (+${xpAwarded} XP).`
        });
        handleGamificationEvents(reward.events, reward.progress.notificationPrefs);
      } else {
        const nextGroceries = groceries.map((g) =>
          g.id === id ? { ...g, quantity: nextQty, updatedAt: nowIso } : g
        );
        const reward = applyXpAndCoins(userProgress, { xpDelta: 5 });
        commitState(nextGroceries, shoppingList, reward.progress);
        pushToast({
          type: 'info',
          title: `Used 1 ${target.unit} of ${target.name}`,
          message: `${nextQty} ${target.unit} remaining (+5 XP).`
        });
        handleGamificationEvents(reward.events, reward.progress.notificationPrefs);
      }
    },
    [
      groceries,
      shoppingList,
      userProgress,
      nowTick,
      commitState,
      ensureTodayDaily,
      pushToast,
      handleGamificationEvents
    ]
  );

  const rescueGrocery = useCallback(
    (id) => {
      if (!userProgress) return;
      const target = groceries.find((g) => g.id === id && g.status === 'active');
      if (!target) return;

      const metrics = getExpiryMetrics(target.expiryDate, nowTick);
      const { xp, coins } = getRescueXpByUrgency(metrics.escapeGroup, metrics.daysRemaining);
      const nowIso = new Date().toISOString();
      const todayKey = getLocalDateKey();

      const nextGroceries = groceries.map((g) =>
        g.id === id ? { ...g, status: 'rescued', updatedAt: nowIso } : g
      );

      const daily = ensureTodayDaily(userProgress);
      daily.rescuedToday += 1;

      const historyEntry = {
        id: makeId('hist'),
        groceryId: target.id,
        groceryName: target.name,
        action: 'rescued',
        date: todayKey,
        xpAwarded: xp
      };

      const baseProg = {
        ...userProgress,
        stats: {
          ...userProgress.stats,
          itemsRescued: (userProgress.stats?.itemsRescued || 0) + 1
        },
        dailyActivity: daily,
        history: [historyEntry, ...(userProgress.history || [])].slice(0, 80)
      };

      const reward = applyXpAndCoins(baseProg, {
        xpDelta: xp,
        coinsDelta: coins,
        monsterDelta: -1
      });

      commitState(nextGroceries, shoppingList, reward.progress);
      pushToast({
        type: 'success',
        title: `Rescued ${target.name}!`,
        message: `+${xp} XP, +${coins} Coins, and Munchy shrank!`
      });
      handleGamificationEvents(reward.events, reward.progress.notificationPrefs);
    },
    [
      groceries,
      shoppingList,
      userProgress,
      nowTick,
      commitState,
      ensureTodayDaily,
      pushToast,
      handleGamificationEvents
    ]
  );

  const markGroceryExpired = useCallback(
    (id) => {
      if (!userProgress) return;
      const target = groceries.find((g) => g.id === id && g.status === 'active');
      if (!target) return;

      const nowIso = new Date().toISOString();
      const todayKey = getLocalDateKey();

      const nextGroceries = groceries.map((g) =>
        g.id === id ? { ...g, status: 'expired', updatedAt: nowIso } : g
      );

      const daily = ensureTodayDaily(userProgress);
      daily.expiredToday += 1;

      const historyEntry = {
        id: makeId('hist'),
        groceryId: target.id,
        groceryName: target.name,
        action: 'expired',
        date: todayKey,
        xpAwarded: 0
      };

      const nextProgress = {
        ...userProgress,
        zeroWasteStreak: 0,
        monsterLevel: Math.min(4, (userProgress.monsterLevel ?? 1) + 1),
        stats: {
          ...userProgress.stats,
          itemsExpired: (userProgress.stats?.itemsExpired || 0) + 1
        },
        dailyActivity: daily,
        history: [historyEntry, ...(userProgress.history || [])].slice(0, 80)
      };

      commitState(nextGroceries, shoppingList, nextProgress);
      pushToast({
        type: 'warning',
        title: `${target.name} Marked Expired`,
        message: 'Munchy the Waste Monster grew a bit! Rescue other items to shrink him back.'
      });
    },
    [groceries, shoppingList, userProgress, commitState, ensureTodayDaily, pushToast]
  );

  const freezeGrocery = useCallback(
    (id) => {
      if (!userProgress) return;
      const target = groceries.find((g) => g.id === id && g.status === 'active');
      if (!target) return;

      const freezerCount = groceries.filter((g) => g.status === 'active' && g.storageLocation === 'Freezer').length;
      if (target.storageLocation !== 'Freezer' && freezerCount >= 4) {
        pushToast({
          type: 'warning',
          title: 'Freezer Full',
          message: 'Your freezer holds up to 4 items. Use or remove a frozen item first.'
        });
        return;
      }

      const nextExpiry = addDaysToDateKey(target.expiryDate, 30);
      const nextGroceries = groceries.map((g) =>
        g.id === id
          ? {
              ...g,
              storageLocation: 'Freezer',
              expiryDate: nextExpiry,
              updatedAt: new Date().toISOString()
            }
          : g
      );

      const reward = applyXpAndCoins(userProgress, { xpDelta: 15, coinsDelta: 3 });
      commitState(nextGroceries, shoppingList, reward.progress);
      pushToast({
        type: 'success',
        title: `Froze ${target.name}`,
        message: `Extended shelf life by 30 days (+15 XP).`
      });
      handleGamificationEvents(reward.events, reward.progress.notificationPrefs);
    },
    [groceries, shoppingList, userProgress, commitState, pushToast, handleGamificationEvents]
  );

  const claimMissionReward = useCallback(
    (mission) => {
      if (!userProgress || !mission?.completed) return;
      const claimed = userProgress.claimedRewards || [];
      if (claimed.includes(mission.id)) {
        pushToast({
          type: 'info',
          title: 'Already Claimed',
          message: 'You already claimed the reward for this quest today.'
        });
        return;
      }

      const baseProg = {
        ...userProgress,
        claimedRewards: [...claimed, mission.id]
      };
      const reward = applyXpAndCoins(baseProg, {
        xpDelta: mission.reward.xp,
        coinsDelta: mission.reward.coins
      });

      commitState(groceries, shoppingList, reward.progress);
      pushToast({
        type: 'success',
        title: `Quest Complete: ${mission.title}`,
        message: `Claimed +${mission.reward.xp} XP & +${mission.reward.coins} Coins!`
      });
      handleGamificationEvents(reward.events, reward.progress.notificationPrefs);
    },
    [groceries, shoppingList, userProgress, commitState, pushToast, handleGamificationEvents]
  );

  const cookRecipe = useCallback(
    (recipe, deductions = []) => {
      if (!userProgress) return;
      const nowIso = new Date().toISOString();
      const todayKey = getLocalDateKey();
      const newHistory = [];
      let nearExpiryUsed = 0;

      const deductionMap = new Map(deductions.map((d) => [d.groceryId, Number(d.amount) || 0]));

      const nextGroceries = groceries.map((item) => {
        const usedAmount = deductionMap.get(item.id);
        if (!usedAmount || usedAmount <= 0 || item.status !== 'active') return item;

        const metrics = getExpiryMetrics(item.expiryDate, nowTick);
        if (metrics.escapeGroup === 'critical' || metrics.escapeGroup === 'warning' || metrics.escapeGroup === 'expired') {
          nearExpiryUsed += 1;
        }

        const remaining = Number((item.quantity - usedAmount).toFixed(2));
        if (remaining <= 0) {
          newHistory.push({
            id: makeId('hist'),
            groceryId: item.id,
            groceryName: item.name,
            action: 'consumed',
            date: todayKey,
            xpAwarded: 15
          });
          return { ...item, quantity: 0, status: 'consumed', updatedAt: nowIso };
        }
        return { ...item, quantity: remaining, updatedAt: nowIso };
      });

      const xpEarned = 40 + nearExpiryUsed * 10;
      const coinsEarned = 15 + nearExpiryUsed * 3;
      const daily = ensureTodayDaily(userProgress);
      daily.cookedToday += 1;
      if (nearExpiryUsed > 0) {
        daily.rescuedToday += nearExpiryUsed;
      }

      const baseProg = {
        ...userProgress,
        stats: {
          ...userProgress.stats,
          recipesCooked: (userProgress.stats?.recipesCooked || 0) + 1,
          itemsRescued: (userProgress.stats?.itemsRescued || 0) + nearExpiryUsed
        },
        dailyActivity: daily,
        history: [...newHistory, ...(userProgress.history || [])].slice(0, 80)
      };

      const reward = applyXpAndCoins(baseProg, {
        xpDelta: xpEarned,
        coinsDelta: coinsEarned,
        monsterDelta: nearExpiryUsed > 0 ? -1 : 0
      });

      commitState(nextGroceries, shoppingList, reward.progress);
      pushToast({
        type: 'success',
        title: `Cooked ${recipe.name}!`,
        message: `+${xpEarned} XP & +${coinsEarned} Coins earned.`
      });
      handleGamificationEvents(reward.events, reward.progress.notificationPrefs);
    },
    [
      groceries,
      shoppingList,
      userProgress,
      nowTick,
      commitState,
      ensureTodayDaily,
      pushToast,
      handleGamificationEvents
    ]
  );

  const addCustomRecipe = useCallback(
    (recipe) => {
      if (!userProgress) return;
      const nextProgress = {
        ...userProgress,
        customRecipes: [recipe, ...(userProgress.customRecipes || [])]
      };
      commitState(groceries, shoppingList, nextProgress);
    },
    [groceries, shoppingList, userProgress, commitState]
  );

  const findDuplicateInPantry = useCallback(
    (itemName) => {
      const active = groceries.filter((g) => g.status === 'active' && g.quantity > 0);
      return active.find((g) => doesIngredientMatchGrocery(itemName, g.name)) || null;
    },
    [groceries]
  );

  const addShoppingItem = useCallback(
    (payload, { bypassDuplicateCheck = false } = {}) => {
      if (!userProgress) return { added: false };
      const cleanName = payload.name.trim();

      if (!bypassDuplicateCheck) {
        const duplicate = findDuplicateInPantry(cleanName);
        if (duplicate && duplicate.quantity >= 1) {
          return { added: false, duplicateMatch: duplicate };
        }
      }

      const item = {
        id: makeId('shop'),
        name: cleanName,
        quantity: Number(payload.quantity) || 1,
        unit: payload.unit || 'pcs',
        purchased: false,
        createdAt: new Date().toISOString(),
        isDemo: false
      };

      const nextShopping = [item, ...shoppingList];
      commitState(groceries, nextShopping, userProgress);
      pushToast({
        type: 'info',
        title: 'Added to Shopping List',
        message: `${item.name} (${item.quantity} ${item.unit})`
      });
      return { added: true, item };
    },
    [groceries, shoppingList, userProgress, findDuplicateInPantry, commitState, pushToast]
  );

  const recordDuplicateAvoided = useCallback(
    (itemName) => {
      if (!userProgress) return;
      const daily = ensureTodayDaily(userProgress);
      daily.duplicatesAvoidedToday += 1;

      const baseProg = {
        ...userProgress,
        stats: {
          ...userProgress.stats,
          duplicatesAvoided: (userProgress.stats?.duplicatesAvoided || 0) + 1
        },
        dailyActivity: daily
      };

      const reward = applyXpAndCoins(baseProg, { xpDelta: 25, coinsDelta: 15 });
      commitState(groceries, shoppingList, reward.progress);
      pushToast({
        type: 'success',
        title: 'Smart Shopper Bonus!',
        message: `Skipped duplicate ${itemName}! +25 XP & +15 Coins.`
      });
      handleGamificationEvents(reward.events, reward.progress.notificationPrefs);
    },
    [groceries, shoppingList, userProgress, commitState, ensureTodayDaily, pushToast, handleGamificationEvents]
  );

  const toggleShoppingItem = useCallback(
    (id) => {
      if (!userProgress) return;
      let becamePurchased = false;
      const nextShopping = shoppingList.map((item) => {
        if (item.id === id) {
          becamePurchased = !item.purchased;
          return { ...item, purchased: !item.purchased };
        }
        return item;
      });

      const daily = ensureTodayDaily(userProgress);
      if (becamePurchased) {
        daily.shopCompletedToday += 1;
      }

      const nextProgress = { ...userProgress, dailyActivity: daily };
      commitState(groceries, nextShopping, nextProgress);
    },
    [groceries, shoppingList, userProgress, commitState, ensureTodayDaily]
  );

  const removeShoppingItem = useCallback(
    (id) => {
      if (!userProgress) return;
      const nextShopping = shoppingList.filter((item) => item.id !== id);
      commitState(groceries, nextShopping, userProgress);
    },
    [groceries, shoppingList, userProgress, commitState]
  );

  const movePurchasedToPantry = useCallback(() => {
    if (!userProgress) return;
    const purchased = shoppingList.filter((s) => s.purchased);
    if (purchased.length === 0) return;

    const today = getLocalDateKey();
    const defaultExpiry = addDaysToDateKey(today, 7);
    const nowIso = new Date().toISOString();

    const addedGroceries = purchased.map((s) => ({
      id: makeId('groc'),
      name: s.name,
      category: 'Others',
      quantity: Number(s.quantity) || 1,
      unit: s.unit || 'pcs',
      purchaseDate: today,
      expiryDate: defaultExpiry,
      storageLocation: 'Pantry',
      createdAt: nowIso,
      updatedAt: nowIso,
      status: 'active',
      isDemo: false
    }));

    const remainingShop = shoppingList.filter((s) => !s.purchased);
    const nextGroceries = [...addedGroceries, ...groceries];

    const daily = ensureTodayDaily(userProgress);
    daily.addedToday += addedGroceries.length;

    const baseProg = {
      ...userProgress,
      stats: {
        ...userProgress.stats,
        groceriesAdded: (userProgress.stats?.groceriesAdded || 0) + addedGroceries.length
      },
      dailyActivity: daily
    };

    const reward = applyXpAndCoins(baseProg, { xpDelta: addedGroceries.length * 10 });
    commitState(nextGroceries, remainingShop, reward.progress);
    pushToast({
      type: 'success',
      title: `Stocked ${addedGroceries.length} items!`,
      message: `Moved checked shopping items into your pantry (+${addedGroceries.length * 10} XP).`
    });
    handleGamificationEvents(reward.events, reward.progress.notificationPrefs);
  }, [groceries, shoppingList, userProgress, commitState, ensureTodayDaily, pushToast, handleGamificationEvents]);

  const purchaseOrEquipTheme = useCallback(
    (theme) => {
      if (!userProgress) return;
      const owned = userProgress.ownedThemes || ['fresh-meadow'];
      if (owned.includes(theme.id)) {
        commitState(groceries, shoppingList, { ...userProgress, activeTheme: theme.id });
        pushToast({ type: 'info', title: `${theme.name} Equipped!`, message: 'Your kitchen has a fresh new look.' });
        return;
      }

      if ((userProgress.coins || 0) < theme.cost) {
        pushToast({ type: 'warning', title: 'Not Enough Coins', message: `Need ${theme.cost} coins to unlock ${theme.name}.` });
        return;
      }

      const nextProgress = {
        ...userProgress,
        coins: userProgress.coins - theme.cost,
        ownedThemes: [...owned, theme.id],
        activeTheme: theme.id
      };
      commitState(groceries, shoppingList, nextProgress);
      pushToast({ type: 'success', title: `Unlocked ${theme.name}!`, message: 'Theme applied right away.' });
    },
    [groceries, shoppingList, userProgress, commitState, pushToast]
  );

  const purchaseOrEquipFridgeStyle = useCallback(
    (style) => {
      if (!userProgress) return;
      const owned = userProgress.ownedFridgeStyles || ['classic-mint'];
      if (owned.includes(style.id)) {
        commitState(groceries, shoppingList, { ...userProgress, activeFridgeStyle: style.id });
        pushToast({ type: 'info', title: `${style.name} Equipped!`, message: 'Check out your new Virtual Fridge!' });
        return;
      }

      if ((userProgress.coins || 0) < style.cost) {
        pushToast({ type: 'warning', title: 'Not Enough Coins', message: `Need ${style.cost} coins to unlock ${style.name}.` });
        return;
      }

      const nextProgress = {
        ...userProgress,
        coins: userProgress.coins - style.cost,
        ownedFridgeStyles: [...owned, style.id],
        activeFridgeStyle: style.id
      };
      commitState(groceries, shoppingList, nextProgress);
      pushToast({ type: 'success', title: `Unlocked ${style.name}!`, message: 'Virtual Fridge upgraded!' });
    },
    [groceries, shoppingList, userProgress, commitState, pushToast]
  );

  const updateSettings = useCallback(
    (updates) => {
      if (!userProgress) return;
      const nextProgress = {
        ...userProgress,
        ...updates,
        notificationPrefs: {
          ...userProgress.notificationPrefs,
          ...(updates.notificationPrefs || {})
        }
      };
      commitState(groceries, shoppingList, nextProgress);
    },
    [groceries, shoppingList, userProgress, commitState]
  );

  const switchUserProfile = useCallback((targetUserId) => {
    const clean = storageService.setActiveUserId(targetUserId);
    setProfiles(storageService.listProfiles());
    setUserId(clean);
  }, []);

  const clearDemoData = useCallback(async () => {
    const cleaned = await storageService.clearDemoData(userId);
    setGroceries(cleaned.groceries);
    setShoppingList(cleaned.shoppingList);
    setUserProgress(cleaned.userProgress);
    pushToast({ type: 'info', title: 'Demo Data Cleared', message: 'Your own groceries and progress were kept safe.' });
  }, [userId, pushToast]);

  const resetAllData = useCallback(async () => {
    const blank = await storageService.resetAllData(userId);
    setGroceries(blank.groceries);
    setShoppingList(blank.shoppingList);
    setUserProgress(blank.userProgress);
    pushToast({ type: 'info', title: 'Fresh Start', message: 'All pantry items and progress have been reset.' });
  }, [userId, pushToast]);

  const reseedDemoData = useCallback(async () => {
    const seeded = await storageService.reseedDemoData(userId);
    setGroceries(seeded.groceries);
    setShoppingList(seeded.shoppingList);
    setUserProgress(seeded.userProgress);
    pushToast({ type: 'success', title: 'Demo Pantry Loaded', message: 'Sample groceries are ready for questing!' });
  }, [userId, pushToast]);

  const importUserData = useCallback(
    async (rawPayload) => {
      const validated = storageService.validateImportedPayload(rawPayload);
      const synced = syncDailyProgress(validated.userProgress, new Date());
      await storageService.saveState(userId, {
        groceries: validated.groceries,
        shoppingList: validated.shoppingList,
        userProgress: synced.progress
      });
      setGroceries(validated.groceries);
      setShoppingList(validated.shoppingList);
      setUserProgress(synced.progress);
      pushToast({ type: 'success', title: 'Data Imported!', message: 'Your backup has been restored.' });
    },
    [userId, pushToast]
  );

  // Derived real-time views
  const activeGroceries = useMemo(
    () => groceries.filter((g) => g.status === 'active' && g.quantity > 0),
    [groceries]
  );

  const expiryBuckets = useMemo(() => {
    const buckets = { expired: [], critical: [], warning: [], safe: [] };
    for (const item of activeGroceries) {
      const metrics = getExpiryMetrics(item.expiryDate, nowTick);
      buckets[metrics.escapeGroup].push({ item, metrics });
    }
    for (const key of Object.keys(buckets)) {
      buckets[key].sort((a, b) => a.metrics.msRemaining - b.metrics.msRemaining);
    }
    return buckets;
  }, [activeGroceries, nowTick]);

  const missions = useMemo(
    () => generateDailyMissions(groceries, userProgress || {}, nowTick),
    [groceries, userProgress, nowTick]
  );

  const rankedRecipes = useMemo(() => {
    const allRecipes = [...(userProgress?.customRecipes || []), ...SEED_RECIPES];
    return rankRecipesByPantry(allRecipes, groceries, nowTick);
  }, [userProgress?.customRecipes, groceries, nowTick]);

  const levelInfo = useMemo(() => getLevelInfo(userProgress?.xp || 0), [userProgress?.xp]);
  const streakAtRisk = useMemo(
    () => (userProgress ? isStreakAtRisk(userProgress, nowTick) : false),
    [userProgress, nowTick]
  );

  const value = {
    userId,
    profiles,
    loading,
    groceries,
    activeGroceries,
    shoppingList,
    userProgress,
    levelInfo,
    expiryBuckets,
    missions,
    rankedRecipes,
    streakAtRisk,
    nowTick,
    toasts,
    celebration,
    setCelebration,
    pushToast,
    dismissToast,
    addGrocery,
    updateGrocery,
    deleteGrocery,
    useGrocery,
    rescueGrocery,
    freezeGrocery,
    markGroceryExpired,
    claimMissionReward,
    cookRecipe,
    addCustomRecipe,
    findDuplicateInPantry,
    addShoppingItem,
    recordDuplicateAvoided,
    toggleShoppingItem,
    removeShoppingItem,
    movePurchasedToPantry,
    purchaseOrEquipTheme,
    purchaseOrEquipFridgeStyle,
    updateSettings,
    switchUserProfile,
    clearDemoData,
    resetAllData,
    reseedDemoData,
    importUserData
  };

  return <PantryContext.Provider value={value}>{children}</PantryContext.Provider>;
}

export function usePantry() {
  const ctx = useContext(PantryContext);
  if (!ctx) throw new Error('usePantry must be used inside PantryProvider');
  return ctx;
}
