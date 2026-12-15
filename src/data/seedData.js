import { addDaysToDateKey, getLocalDateKey } from '../utils/dateUtils';

export function createDemoSeedData(userId = 'default-chef') {
  const today = getLocalDateKey();
  const nowIso = new Date().toISOString();

  const groceries = [
    {
      id: 'demo-spinach',
      name: 'Baby Spinach',
      category: 'Vegetables',
      quantity: 1,
      unit: 'bunches',
      purchaseDate: addDaysToDateKey(today, -4),
      expiryDate: today,
      storageLocation: 'Fridge',
      createdAt: nowIso,
      updatedAt: nowIso,
      status: 'active',
      isDemo: true
    },
    {
      id: 'demo-milk',
      name: 'Organic Milk',
      category: 'Dairy',
      quantity: 1,
      unit: 'L',
      purchaseDate: addDaysToDateKey(today, -5),
      expiryDate: addDaysToDateKey(today, 1),
      storageLocation: 'Fridge',
      createdAt: nowIso,
      updatedAt: nowIso,
      status: 'active',
      isDemo: true
    },
    {
      id: 'demo-bread',
      name: 'Whole Wheat Bread',
      category: 'Bakery',
      quantity: 2,
      unit: 'packets',
      purchaseDate: addDaysToDateKey(today, -3),
      expiryDate: addDaysToDateKey(today, 2),
      storageLocation: 'Pantry',
      createdAt: nowIso,
      updatedAt: nowIso,
      status: 'active',
      isDemo: true
    },
    {
      id: 'demo-tomatoes',
      name: 'Vine Tomatoes',
      category: 'Vegetables',
      quantity: 4,
      unit: 'pcs',
      purchaseDate: addDaysToDateKey(today, -3),
      expiryDate: addDaysToDateKey(today, 1),
      storageLocation: 'Fridge',
      createdAt: nowIso,
      updatedAt: nowIso,
      status: 'active',
      isDemo: true
    },
    {
      id: 'demo-strawberries',
      name: 'Fresh Strawberries',
      category: 'Fruits',
      quantity: 1,
      unit: 'packets',
      purchaseDate: addDaysToDateKey(today, -4),
      expiryDate: addDaysToDateKey(today, -1),
      storageLocation: 'Fridge',
      createdAt: nowIso,
      updatedAt: nowIso,
      status: 'active',
      isDemo: true
    },
    {
      id: 'demo-eggs',
      name: 'Free-Range Eggs',
      category: 'Dairy',
      quantity: 6,
      unit: 'pcs',
      purchaseDate: addDaysToDateKey(today, -2),
      expiryDate: addDaysToDateKey(today, 4),
      storageLocation: 'Fridge',
      createdAt: nowIso,
      updatedAt: nowIso,
      status: 'active',
      isDemo: true
    },
    {
      id: 'demo-chicken',
      name: 'Chicken Breast',
      category: 'Meat',
      quantity: 2,
      unit: 'packets',
      purchaseDate: addDaysToDateKey(today, -2),
      expiryDate: addDaysToDateKey(today, 14),
      storageLocation: 'Freezer',
      createdAt: nowIso,
      updatedAt: nowIso,
      status: 'active',
      isDemo: true
    },
    {
      id: 'demo-bananas',
      name: 'Ripe Bananas',
      category: 'Fruits',
      quantity: 3,
      unit: 'pcs',
      purchaseDate: addDaysToDateKey(today, -3),
      expiryDate: addDaysToDateKey(today, 3),
      storageLocation: 'Pantry',
      createdAt: nowIso,
      updatedAt: nowIso,
      status: 'active',
      isDemo: true
    },
    {
      id: 'demo-oj',
      name: 'Orange Juice',
      category: 'Beverages',
      quantity: 1,
      unit: 'bottles',
      purchaseDate: addDaysToDateKey(today, -1),
      expiryDate: addDaysToDateKey(today, 9),
      storageLocation: 'Fridge',
      createdAt: nowIso,
      updatedAt: nowIso,
      status: 'active',
      isDemo: true
    },
    {
      id: 'demo-oats',
      name: 'Rolled Oats',
      category: 'Others',
      quantity: 2,
      unit: 'cups',
      purchaseDate: addDaysToDateKey(today, -10),
      expiryDate: addDaysToDateKey(today, 60),
      storageLocation: 'Cabinet',
      createdAt: nowIso,
      updatedAt: nowIso,
      status: 'active',
      isDemo: true
    }
  ];

  const shoppingList = [
    {
      id: 'demo-shop-1',
      name: 'Greek Yogurt',
      quantity: 2,
      unit: 'cups',
      purchased: false,
      createdAt: nowIso,
      isDemo: true
    },
    {
      id: 'demo-shop-2',
      name: 'Bell Pepper',
      quantity: 2,
      unit: 'pcs',
      purchased: false,
      createdAt: nowIso,
      isDemo: true
    },
    {
      id: 'demo-shop-3',
      name: 'Cheddar Cheese',
      quantity: 1,
      unit: 'packets',
      purchased: true,
      createdAt: nowIso,
      isDemo: true
    }
  ];

  const userProgress = {
    userId,
    profileName: userId === 'default-chef' ? 'Chef Alex' : userId,
    xp: 65,
    level: 1,
    coins: 35,
    streak: 2,
    lastActiveDate: today,
    zeroWasteStreak: 2,
    lastZeroWasteCheckDate: today,
    unlockedAchievements: [],
    claimedRewards: [],
    monsterLevel: 1,
    activeTheme: 'fresh-meadow',
    ownedThemes: ['fresh-meadow'],
    activeFridgeStyle: 'classic-mint',
    ownedFridgeStyles: ['classic-mint'],
    notificationPrefs: {
      inAppBanners: true,
      browserNotifications: false
    },
    stats: {
      groceriesAdded: 1,
      itemsRescued: 0,
      recipesCooked: 0,
      duplicatesAvoided: 0,
      itemsExpired: 0
    },
    dailyActivity: {
      date: today,
      rescuedToday: 0,
      cookedToday: 0,
      addedToday: 0,
      duplicatesAvoidedToday: 0,
      expiredToday: 0,
      shopCompletedToday: 0
    },
    history: [
      {
        id: 'demo-hist-1',
        groceryName: 'Fresh Apples',
        action: 'consumed',
        date: addDaysToDateKey(today, -1),
        xpAwarded: 15
      }
    ],
    customRecipes: [],
    hasDemoData: true
  };

  return {
    groceries,
    shoppingList,
    userProgress
  };
}
