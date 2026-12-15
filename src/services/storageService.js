import { createDemoSeedData } from '../data/seedData';
import { getLocalDateKey } from '../utils/dateUtils';

const PREFIX = 'pantry_quest_v1';
const ACTIVE_USER_KEY = `${PREFIX}_active_user`;
const PROFILES_KEY = `${PREFIX}_profiles`;

function safeGetEnv(key) {
  try {
    return import.meta?.env?.[key] || '';
  } catch {
    return '';
  }
}

export function isFirebaseConfigured() {
  return Boolean(safeGetEnv('VITE_FIREBASE_API_KEY') && safeGetEnv('VITE_FIREBASE_PROJECT_ID'));
}

let firebaseClientsPromise = null;

async function getFirebaseClients() {
  if (!isFirebaseConfigured()) return null;
  if (!firebaseClientsPromise) {
    firebaseClientsPromise = (async () => {
      try {
        const [{ initializeApp, getApps }, { getAuth, signInAnonymously }, { getFirestore }] = await Promise.all([
          import('firebase/app'),
          import('firebase/auth'),
          import('firebase/firestore')
        ]);

        const config = {
          apiKey: safeGetEnv('VITE_FIREBASE_API_KEY'),
          authDomain: safeGetEnv('VITE_FIREBASE_AUTH_DOMAIN'),
          projectId: safeGetEnv('VITE_FIREBASE_PROJECT_ID'),
          storageBucket: safeGetEnv('VITE_FIREBASE_STORAGE_BUCKET'),
          messagingSenderId: safeGetEnv('VITE_FIREBASE_MESSAGING_SENDER_ID'),
          appId: safeGetEnv('VITE_FIREBASE_APP_ID')
        };

        const app = getApps().length ? getApps()[0] : initializeApp(config);
        const auth = getAuth(app);
        const db = getFirestore(app);
        if (!auth.currentUser) {
          await signInAnonymously(auth).catch(() => null);
        }
        return { auth, db };
      } catch {
        return null;
      }
    })();
  }
  return firebaseClientsPromise;
}

function userKey(userId, suffix) {
  return `${PREFIX}_user_${userId}_${suffix}`;
}

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export const storageService = {
  getBackendMode() {
    return isFirebaseConfigured() ? 'firebase+localStorage' : 'localStorage';
  },

  getActiveUserId() {
    const stored = window.localStorage.getItem(ACTIVE_USER_KEY);
    if (stored) return stored;
    window.localStorage.setItem(ACTIVE_USER_KEY, 'default-chef');
    return 'default-chef';
  },

  setActiveUserId(userId) {
    const clean = (userId || 'default-chef').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-') || 'default-chef';
    window.localStorage.setItem(ACTIVE_USER_KEY, clean);
    const profiles = this.listProfiles();
    if (!profiles.includes(clean)) {
      writeJson(PROFILES_KEY, [...profiles, clean]);
    }
    return clean;
  },

  listProfiles() {
    const list = readJson(PROFILES_KEY, ['default-chef']);
    if (!Array.isArray(list) || list.length === 0) return ['default-chef'];
    return list;
  },

  async loadState(userId = this.getActiveUserId()) {
    const seededFlag = window.localStorage.getItem(userKey(userId, 'initialized'));

    if (!seededFlag) {
      // Check Firestore first if configured
      const clients = await getFirebaseClients();
      if (clients?.db) {
        try {
          const { doc, getDoc } = await import('firebase/firestore');
          const snap = await getDoc(doc(clients.db, 'users', userId, 'pantryQuest', 'state'));
          if (snap.exists()) {
            const remote = snap.data();
            this.persistLocal(userId, remote);
            return remote;
          }
        } catch {
          // Fall back to local seed
        }
      }

      const seed = createDemoSeedData(userId);
      this.persistLocal(userId, seed);
      return seed;
    }

    const groceries = readJson(userKey(userId, 'groceries'), []);
    const shoppingList = readJson(userKey(userId, 'shopping'), []);
    const userProgress = readJson(userKey(userId, 'progress'), createDemoSeedData(userId).userProgress);

    return { groceries, shoppingList, userProgress };
  },

  persistLocal(userId, { groceries, shoppingList, userProgress }) {
    window.localStorage.setItem(userKey(userId, 'initialized'), 'true');
    if (groceries !== undefined) writeJson(userKey(userId, 'groceries'), groceries);
    if (shoppingList !== undefined) writeJson(userKey(userId, 'shopping'), shoppingList);
    if (userProgress !== undefined) writeJson(userKey(userId, 'progress'), userProgress);
  },

  async saveState(userId, state) {
    this.persistLocal(userId, state);

    const clients = await getFirebaseClients();
    if (clients?.db) {
      try {
        const { doc, setDoc } = await import('firebase/firestore');
        await setDoc(doc(clients.db, 'users', userId, 'pantryQuest', 'state'), state, { merge: true });
      } catch {
        // Keep localStorage authoritative when offline
      }
    }
  },

  async clearDemoData(userId) {
    const current = await this.loadState(userId);
    const groceries = current.groceries.filter((g) => !g.isDemo);
    const shoppingList = current.shoppingList.filter((s) => !s.isDemo);
    const userProgress = {
      ...current.userProgress,
      hasDemoData: false,
      history: (current.userProgress.history || []).filter((h) => !String(h.id).startsWith('demo-'))
    };
    const next = { groceries, shoppingList, userProgress };
    await this.saveState(userId, next);
    return next;
  },

  async resetAllData(userId) {
    const today = getLocalDateKey();
    const blank = {
      groceries: [],
      shoppingList: [],
      userProgress: {
        userId,
        profileName: userId === 'default-chef' ? 'Chef' : userId,
        xp: 0,
        level: 1,
        coins: 0,
        streak: 1,
        lastActiveDate: today,
        zeroWasteStreak: 0,
        lastZeroWasteCheckDate: today,
        unlockedAchievements: [],
        claimedRewards: [],
        monsterLevel: 0,
        activeTheme: 'fresh-meadow',
        ownedThemes: ['fresh-meadow'],
        activeFridgeStyle: 'classic-mint',
        ownedFridgeStyles: ['classic-mint'],
        notificationPrefs: {
          inAppBanners: true,
          browserNotifications: false
        },
        stats: {
          groceriesAdded: 0,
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
        history: [],
        customRecipes: [],
        hasDemoData: false
      }
    };
    await this.saveState(userId, blank);
    return blank;
  },

  async reseedDemoData(userId) {
    const seed = createDemoSeedData(userId);
    await this.saveState(userId, seed);
    return seed;
  },

  exportAsJson(state) {
    return JSON.stringify(
      {
        app: 'Pantry Quest',
        version: 1,
        exportedAt: new Date().toISOString(),
        ...state
      },
      null,
      2
    );
  },

  validateImportedPayload(raw) {
    if (!raw || typeof raw !== 'object') {
      throw new Error('Invalid JSON structure.');
    }
    if (!Array.isArray(raw.groceries) || !Array.isArray(raw.shoppingList) || !raw.userProgress) {
      throw new Error('Backup file must include groceries, shoppingList, and userProgress.');
    }
    return {
      groceries: raw.groceries,
      shoppingList: raw.shoppingList,
      userProgress: raw.userProgress
    };
  }
};
