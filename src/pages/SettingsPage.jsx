import React, { useRef, useState } from 'react';
import {
  Bell,
  Download,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  Users
} from 'lucide-react';
import { usePantry } from '../context/PantryContext';
import { getGeminiApiKey, setGeminiApiKey } from '../services/geminiService';
import { notificationService } from '../services/notificationService';
import { storageService } from '../services/storageService';

export default function SettingsPage() {
  const {
    userId,
    profiles,
    groceries,
    shoppingList,
    userProgress,
    updateSettings,
    switchUserProfile,
    clearDemoData,
    resetAllData,
    reseedDemoData,
    importUserData,
    pushToast
  } = usePantry();

  const [profileName, setProfileName] = useState(userProgress?.profileName || '');
  const [newUserId, setNewUserId] = useState('');
  const [geminiKey, setGeminiKeyState] = useState(() => getGeminiApiKey());
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const fileInputRef = useRef(null);

  if (!userProgress) return null;

  function handleSaveProfile(e) {
    e.preventDefault();
    updateSettings({ profileName: profileName.trim() || 'Chef' });
    pushToast({ type: 'success', title: 'Profile Saved', message: 'Chef name updated!' });
  }

  function handleCreateOrSwitchUser(e) {
    e.preventDefault();
    if (!newUserId.trim()) return;
    switchUserProfile(newUserId.trim());
    setNewUserId('');
    pushToast({
      type: 'info',
      title: 'Switched Kitchen Profile',
      message: 'Loaded independent inventory for this user.'
    });
  }

  async function handleToggleBrowserNotifications(enabled) {
    if (enabled) {
      const perm = await notificationService.requestPermission();
      if (perm !== 'granted') {
        pushToast({
          type: 'warning',
          title: 'Permission Not Granted',
          message: 'Browser notifications require permission in your browser settings.'
        });
        updateSettings({ notificationPrefs: { browserNotifications: false } });
        return;
      }
    }
    updateSettings({ notificationPrefs: { browserNotifications: enabled } });
  }

  function handleSaveGeminiKey(e) {
    e.preventDefault();
    setGeminiApiKey(geminiKey);
    pushToast({
      type: 'success',
      title: 'Gemini API Key Updated',
      message: geminiKey.trim()
        ? 'AI Recipe Rescue is now enabled!'
        : 'Key cleared — using built-in recipe dataset.'
    });
  }

  function handleExportJson() {
    const json = storageService.exportAsJson({ groceries, shoppingList, userProgress });
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pantry-quest-${userId}-backup.json`;
    link.click();
    URL.revokeObjectURL(url);
    pushToast({ type: 'success', title: 'Backup Exported', message: 'Downloaded JSON backup file.' });
  }

  function handleImportFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || ''));
        await importUserData(parsed);
      } catch (err) {
        pushToast({
          type: 'warning',
          title: 'Import Failed',
          message: err.message || 'Could not parse JSON backup.'
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Settings</h1>
        <p className="text-sm opacity-75">
          Manage your chef profile, independent user inventories, notifications, and JSON backups.
        </p>
      </div>

      {/* Profile Name */}
      <form onSubmit={handleSaveProfile} className="pq-card p-5 space-y-3">
        <h2 className="font-display text-lg font-bold">Chef Profile</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label htmlFor="settings-profile-name" className="block text-xs font-bold mb-1">
              Display Name
            </label>
            <input
              id="settings-profile-name"
              type="text"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-cream-200 bg-white text-slate-800 text-base sm:text-sm"
            />
          </div>
          <button
            type="submit"
            className="sm:self-end px-5 py-2.5 rounded-xl bg-leaf-600 hover:bg-leaf-700 text-white text-xs font-bold transition"
          >
            Save Name
          </button>
        </div>
        <p className="text-xs opacity-70">
          Storage Backend: <strong>{storageService.getBackendMode()}</strong> • Active User ID:{' '}
          <code className="px-1.5 py-0.5 rounded pq-muted">{userId}</code>
        </p>
      </form>

      {/* Independent Per-User Profile Switcher */}
      <section className="pq-card p-5 space-y-3">
        <h2 className="font-display text-lg font-bold flex items-center gap-2">
          <Users className="w-5 h-5 text-leaf-600" /> Household / User Accounts
        </h2>
        <p className="text-xs opacity-75">
          Each user account has its own independent pantry, shopping list, XP, and Food Waste Monster.
        </p>

        <div className="flex flex-wrap gap-2">
          {profiles.map((pid) => (
            <button
              key={pid}
              type="button"
              onClick={() => switchUserProfile(pid)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                pid === userId
                  ? 'bg-leaf-600 text-white border-leaf-600'
                  : 'pq-muted border-[var(--pq-border)] hover:border-leaf-400'
              }`}
            >
              {pid}
            </button>
          ))}
        </div>

        <form onSubmit={handleCreateOrSwitchUser} className="flex gap-2 pt-1">
          <label htmlFor="new-user-id" className="sr-only">
            New user account ID
          </label>
          <input
            id="new-user-id"
            type="text"
            value={newUserId}
            onChange={(e) => setNewUserId(e.target.value)}
            placeholder="Create/switch user (e.g., maya, roommate)"
            className="flex-1 min-w-0 px-3.5 py-2 rounded-xl border border-cream-200 bg-white text-slate-800 text-base sm:text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-leaf-600 hover:bg-leaf-700 text-white text-xs font-bold"
          >
            <UserPlus className="w-4 h-4" /> Switch
          </button>
        </form>
      </section>

      {/* Notifications */}
      <section className="pq-card p-5 space-y-3">
        <h2 className="font-display text-lg font-bold flex items-center gap-2">
          <Bell className="w-5 h-5 text-tangerine-500" /> Notifications
        </h2>

        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <div>
            <p className="text-sm font-bold">In-App Banners &amp; Toasts</p>
            <p className="text-xs opacity-70">Show expiry alerts, streak warnings, and quest popups inside the app.</p>
          </div>
          <input
            type="checkbox"
            checked={userProgress.notificationPrefs?.inAppBanners !== false}
            onChange={(e) => updateSettings({ notificationPrefs: { inAppBanners: e.target.checked } })}
            className="w-5 h-5 accent-leaf-600"
          />
        </label>

        <label className="flex items-center justify-between gap-3 cursor-pointer pt-2 border-t border-[var(--pq-border)]">
          <div>
            <p className="text-sm font-bold">Browser Notifications (Optional)</p>
            <p className="text-xs opacity-70">Send desktop alerts when you unlock achievements or level up.</p>
          </div>
          <input
            type="checkbox"
            checked={Boolean(userProgress.notificationPrefs?.browserNotifications)}
            onChange={(e) => handleToggleBrowserNotifications(e.target.checked)}
            className="w-5 h-5 accent-leaf-600"
          />
        </label>
      </section>

      {/* Optional Gemini AI Key */}
      <form onSubmit={handleSaveGeminiKey} className="pq-card p-5 space-y-3">
        <h2 className="font-display text-lg font-bold flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-600" /> Gemini AI Recipes (Optional)
        </h2>
        <p className="text-xs opacity-75">
          Provide a Gemini API key to generate custom rescue recipes, or leave blank to use our built-in 17-recipe dataset.
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <label htmlFor="gemini-key" className="sr-only">
            Gemini API Key
          </label>
          <input
            id="gemini-key"
            type="password"
            value={geminiKey}
            onChange={(e) => setGeminiKeyState(e.target.value)}
            placeholder="Paste VITE_GEMINI_API_KEY (stored locally)"
            className="flex-1 min-w-0 px-3.5 py-2 rounded-xl border border-cream-200 bg-white text-slate-800 text-base sm:text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-leaf-600 hover:bg-leaf-700 text-white text-xs font-bold"
          >
            Save Key
          </button>
        </div>
      </form>

      {/* Data Backup & Demo Controls */}
      <section className="pq-card p-5 space-y-4">
        <h2 className="font-display text-lg font-bold">Data Management &amp; Backups</h2>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-leaf-600 hover:bg-leaf-700 text-white text-xs font-bold"
          >
            <Download className="w-4 h-4" /> Export JSON
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-cream-200 hover:bg-black/5 text-xs font-bold"
          >
            <Upload className="w-4 h-4" /> Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={clearDemoData}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 text-xs font-bold"
          >
            <Trash2 className="w-4 h-4" /> Clear Demo Data
          </button>

          <button
            type="button"
            onClick={reseedDemoData}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-cream-200 hover:bg-black/5 text-xs font-bold"
          >
            <RefreshCw className="w-4 h-4" /> Load Demo Data
          </button>

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold"
          >
            <RotateCcw className="w-4 h-4" /> Reset All Data
          </button>
        </div>
      </section>

      {/* Reset Confirmation Modal */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-confirm-title"
        >
          <div className="pq-card max-w-sm w-full p-5 space-y-4">
            <h3 id="reset-confirm-title" className="font-display text-lg font-bold text-rose-700">
              Reset Everything?
            </h3>
            <p className="text-xs opacity-80">
              This will permanently erase all groceries, shopping items, XP, coins, and achievements for user{' '}
              <strong>{userId}</strong>. Consider exporting a JSON backup first.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded-xl border border-cream-200 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await resetAllData();
                  setConfirmResetOpen(false);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
