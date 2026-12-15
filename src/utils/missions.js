import { getExpiryMetrics, getLocalDateKey } from './dateUtils';

function hashDateSeed(dateKey) {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Generates dynamic daily missions from the user's actual pantry inventory and date.
 * Mission IDs include today's local date so claimedRewards prevent duplicate claims.
 */
export function generateDailyMissions(groceries = [], userProgress = {}, now = new Date()) {
  const todayKey = getLocalDateKey(now);
  const active = groceries.filter((g) => g.status === 'active');
  const claimed = new Set(userProgress.claimedRewards || []);
  const daily = userProgress.dailyActivity?.date === todayKey
    ? userProgress.dailyActivity
    : {
        rescuedToday: 0,
        cookedToday: 0,
        addedToday: 0,
        duplicatesAvoidedToday: 0,
        expiredToday: 0,
        shopCompletedToday: 0
      };

  const withMetrics = active
    .map((item) => ({ item, metrics: getExpiryMetrics(item.expiryDate, now) }))
    .sort((a, b) => a.metrics.msRemaining - b.metrics.msRemaining);

  const urgentItems = withMetrics.filter(
    (entry) => entry.metrics.escapeGroup === 'critical' || entry.metrics.escapeGroup === 'expired'
  );
  const warningItems = withMetrics.filter((entry) => entry.metrics.escapeGroup === 'warning');
  const nearExpiryPool = [...urgentItems, ...warningItems];

  const missions = [];
  const seed = hashDateSeed(todayKey);

  // 1. Dynamic item-specific rescue quest if near-expiry items exist
  if (nearExpiryPool.length > 0) {
    const primary = nearExpiryPool[seed % nearExpiryPool.length] || nearExpiryPool[0];
    const itemName = primary.item.name;
    const isMilkLike = itemName.toLowerCase().includes('milk');
    const title = isMilkLike ? 'Milk Mission' : `Save the ${itemName}`;
    const isCompletedInHistory = (userProgress.history || []).some(
      (h) =>
        h.date === todayKey &&
        h.groceryId === primary.item.id &&
        (h.action === 'rescued' || h.action === 'consumed')
    );

    missions.push({
      id: `quest-${todayKey}-save-${primary.item.id}`,
      type: 'item-rescue',
      title,
      description: `Use or rescue ${itemName} (${primary.metrics.countdownText}) before it spoils.`,
      difficulty: primary.metrics.escapeGroup === 'critical' ? 'hard' : 'medium',
      reward: { xp: primary.metrics.escapeGroup === 'critical' ? 60 : 40, coins: 20 },
      deadline: 'Today 11:59 PM',
      progress: isCompletedInHistory ? 1 : 0,
      target: 1,
      completed: isCompletedInHistory || claimed.has(`quest-${todayKey}-save-${primary.item.id}`),
      claimed: claimed.has(`quest-${todayKey}-save-${primary.item.id}`),
      linkedGroceryIds: [primary.item.id]
    });
  } else {
    missions.push({
      id: `quest-${todayKey}-pantry-stock`,
      type: 'pantry-explorer',
      title: 'Pantry Explorer',
      description: 'Add 2 fresh groceries with expiry dates to keep your virtual fridge stocked.',
      difficulty: 'easy',
      reward: { xp: 30, coins: 15 },
      deadline: 'Today 11:59 PM',
      progress: Math.min(2, daily.addedToday || 0),
      target: 2,
      completed: (daily.addedToday || 0) >= 2,
      claimed: claimed.has(`quest-${todayKey}-pantry-stock`),
      linkedGroceryIds: []
    });
  }

  // 2. Ingredient Rescue / Recipe Explorer quest (rotates by date)
  const nearExpiryCount = nearExpiryPool.length;
  if (nearExpiryCount >= 2 || seed % 2 === 0) {
    const id = `quest-${todayKey}-ingredient-rescue`;
    missions.push({
      id,
      type: 'ingredient-rescue',
      title: 'Ingredient Rescue',
      description: 'Cook a Recipe Rescue dish using near-expiry ingredients from your kitchen.',
      difficulty: 'medium',
      reward: { xp: 55, coins: 25 },
      deadline: 'Today 11:59 PM',
      progress: Math.min(1, daily.cookedToday || 0),
      target: 1,
      completed: (daily.cookedToday || 0) >= 1,
      claimed: claimed.has(id),
      linkedGroceryIds: nearExpiryPool.slice(0, 3).map((e) => e.item.id)
    });
  } else {
    const id = `quest-${todayKey}-recipe-explorer`;
    missions.push({
      id,
      type: 'recipe-explorer',
      title: 'Recipe Explorer',
      description: 'Try any meal from Recipe Rescue and mark "I cooked this".',
      difficulty: 'easy',
      reward: { xp: 45, coins: 20 },
      deadline: 'Today 11:59 PM',
      progress: Math.min(1, daily.cookedToday || 0),
      target: 1,
      completed: (daily.cookedToday || 0) >= 1,
      claimed: claimed.has(id),
      linkedGroceryIds: []
    });
  }

  // 3. Rotating daily challenge (Smart Shopper / Pantry Explorer / Double Rescue)
  const rotatingChoices = [
    {
      id: `quest-${todayKey}-smart-shopper`,
      type: 'smart-shopper',
      title: 'Smart Shopper',
      description: 'Check your pantry before shopping — avoid a duplicate item or complete 1 shopping task.',
      difficulty: 'easy',
      reward: { xp: 35, coins: 15 },
      deadline: 'Today 11:59 PM',
      progress: Math.min(1, (daily.duplicatesAvoidedToday || 0) + (daily.shopCompletedToday || 0)),
      target: 1,
      linkedGroceryIds: []
    },
    {
      id: `quest-${todayKey}-double-rescue`,
      type: 'rescue-spree',
      title: 'Rescue Ranger',
      description: 'Rescue or consume 2 groceries today to shrink the Food Waste Monster.',
      difficulty: 'medium',
      reward: { xp: 50, coins: 25 },
      deadline: 'Today 11:59 PM',
      progress: Math.min(2, daily.rescuedToday || 0),
      target: 2,
      linkedGroceryIds: urgentItems.slice(0, 2).map((e) => e.item.id)
    },
    {
      id: `quest-${todayKey}-pantry-organizer`,
      type: 'pantry-explorer',
      title: 'Pantry Scout',
      description: 'Add 1 new grocery item or rescue 1 expiring item today.',
      difficulty: 'easy',
      reward: { xp: 30, coins: 15 },
      deadline: 'Today 11:59 PM',
      progress: Math.min(1, (daily.addedToday || 0) + (daily.rescuedToday || 0)),
      target: 1,
      linkedGroceryIds: []
    }
  ];

  const pickedRotating = rotatingChoices[seed % rotatingChoices.length];
  missions.push({
    ...pickedRotating,
    completed: pickedRotating.progress >= pickedRotating.target,
    claimed: claimed.has(pickedRotating.id)
  });

  // 4. Zero Waste Day quest
  const zeroWasteId = `quest-${todayKey}-zero-waste-day`;
  const zeroWasteReady = (daily.expiredToday || 0) === 0 && ((daily.rescuedToday || 0) > 0 || (daily.cookedToday || 0) > 0);
  missions.push({
    id: zeroWasteId,
    type: 'zero-waste',
    title: 'Zero Waste Day',
    description: 'Rescue or cook at least 1 ingredient today with zero wasted food.',
    difficulty: 'medium',
    reward: { xp: 50, coins: 25 },
    deadline: 'Today 11:59 PM',
    progress: zeroWasteReady ? 1 : 0,
    target: 1,
    completed: zeroWasteReady,
    claimed: claimed.has(zeroWasteId),
    linkedGroceryIds: []
  });

  // Include any already-claimed item-specific rescue mission from today even if the item was already removed from active pantry
  for (const rewardId of claimed) {
    if (rewardId.startsWith(`quest-${todayKey}-save-`) && !missions.some((m) => m.id === rewardId)) {
      const historyHit = (userProgress.history || []).find((h) => rewardId.endsWith(h.groceryId || ''));
      if (historyHit) {
        missions.unshift({
          id: rewardId,
          type: 'item-rescue',
          title: `Save the ${historyHit.groceryName}`,
          description: `You rescued ${historyHit.groceryName} right on time!`,
          difficulty: 'medium',
          reward: { xp: 50, coins: 20 },
          deadline: 'Today 11:59 PM',
          progress: 1,
          target: 1,
          completed: true,
          claimed: true,
          linkedGroceryIds: [historyHit.groceryId].filter(Boolean)
        });
      }
    }
  }

  // Keep unique by ID and cap at 4-5 quests
  const unique = [];
  const seen = new Set();
  for (const m of missions) {
    if (!seen.has(m.id)) {
      seen.add(m.id);
      unique.push(m);
    }
  }
  return unique.slice(0, 4);
}
