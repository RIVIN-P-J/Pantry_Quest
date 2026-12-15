import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckSquare,
  Plus,
  ShoppingBag,
  Sparkles,
  Square,
  Trash2
} from 'lucide-react';
import { usePantry } from '../context/PantryContext';
import { UNITS } from '../data/constants';

export default function ShoppingListPage() {
  const {
    shoppingList,
    addShoppingItem,
    recordDuplicateAvoided,
    toggleShoppingItem,
    removeShoppingItem,
    movePurchasedToPantry
  } = usePantry();

  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [unit, setUnit] = useState('pcs');
  const [formError, setFormError] = useState('');
  const [duplicatePrompt, setDuplicatePrompt] = useState(null);

  function handleAdd(e) {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Please enter an item name.');
      return;
    }
    const qtyNum = Number(quantity);
    if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
      setFormError('Quantity must be greater than 0.');
      return;
    }
    setFormError('');

    const res = addShoppingItem({ name: name.trim(), quantity: qtyNum, unit });
    if (res.duplicateMatch) {
      setDuplicatePrompt({
        pendingItem: { name: name.trim(), quantity: qtyNum, unit },
        match: res.duplicateMatch
      });
      return;
    }
    setName('');
    setQuantity(1);
  }

  function handleProceedDuplicate() {
    if (!duplicatePrompt) return;
    addShoppingItem(duplicatePrompt.pendingItem, { bypassDuplicateCheck: true });
    setDuplicatePrompt(null);
    setName('');
    setQuantity(1);
  }

  function handleCancelDuplicate() {
    if (!duplicatePrompt) return;
    recordDuplicateAvoided(duplicatePrompt.pendingItem.name);
    setDuplicatePrompt(null);
    setName('');
    setQuantity(1);
  }

  const purchasedCount = shoppingList.filter((s) => s.purchased).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Smart Shopping List</h1>
          <p className="text-sm opacity-75">
            Automatically warns you before buying something you already have in your pantry!
          </p>
        </div>

        {purchasedCount > 0 && (
          <button
            type="button"
            onClick={movePurchasedToPantry}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-leaf-600 hover:bg-leaf-700 text-white text-xs sm:text-sm font-bold shadow-sm transition"
          >
            <ShoppingBag className="w-4 h-4" /> Stock {purchasedCount} Checked into Pantry
          </button>
        )}
      </div>

      {/* Add Form */}
      <form onSubmit={handleAdd} noValidate className="pq-card p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-6">
            <label htmlFor="shop-name" className="block text-xs font-bold mb-1">
              Item to Buy *
            </label>
            <input
              id="shop-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Bread, Milk, Bell Pepper"
              className="w-full px-3.5 py-2.5 rounded-xl border border-cream-200 bg-white text-slate-800 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="shop-qty" className="block text-xs font-bold mb-1">
              Qty *
            </label>
            <input
              id="shop-qty"
              type="number"
              min="0.1"
              step="any"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-cream-200 bg-white text-slate-800 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="shop-unit" className="block text-xs font-bold mb-1">
              Unit
            </label>
            <select
              id="shop-unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-cream-200 bg-white text-slate-800 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
            >
              {UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-leaf-600 hover:bg-leaf-700 text-white text-sm font-bold transition"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
        </div>

        {formError && <p className="text-xs text-rose-600">{formError}</p>}
      </form>

      {/* Duplicate Purchase Warning Banner */}
      {duplicatePrompt && (
        <div
          role="alert"
          className="rounded-2xl border-2 border-tangerine-400 bg-tangerine-50 p-4 sm:p-5 space-y-3 shadow-pop"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-tangerine-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Wait! You already have {duplicatePrompt.match.quantity} {duplicatePrompt.match.unit} of{' '}
                {duplicatePrompt.match.name}. Do you really need another one?
              </h2>
              <p className="text-xs text-slate-700 mt-1">
                Location: {duplicatePrompt.match.storageLocation} • Expires {duplicatePrompt.match.expiryDate}.
                Canceling an unnecessary purchase earns <strong>+25 XP &amp; +15 Coins</strong>!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCancelDuplicate}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-leaf-600 hover:bg-leaf-700 text-white text-xs font-bold transition"
            >
              <Sparkles className="w-4 h-4" /> Cancel Purchase (+25 XP, +15 Coins)
            </button>
            <button
              type="button"
              onClick={handleProceedDuplicate}
              className="px-4 py-2 rounded-xl border border-tangerine-300 bg-white text-slate-800 hover:bg-tangerine-100 text-xs font-bold transition"
            >
              Proceed Anyway
            </button>
          </div>
        </div>
      )}

      {/* Shopping Items */}
      <div className="pq-card p-5">
        {shoppingList.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-4xl mb-2">🛒</p>
            <h2 className="font-display text-lg font-bold">Your shopping list is clear</h2>
            <p className="text-xs opacity-75 mt-1">
              Add groceries you need or send missing recipe ingredients directly here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--pq-border)]">
            {shoppingList.map((item) => (
              <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toggleShoppingItem(item.id)}
                  className="flex items-center gap-3 text-left flex-1 min-w-0"
                >
                  {item.purchased ? (
                    <CheckSquare className="w-5 h-5 text-leaf-600 shrink-0" />
                  ) : (
                    <Square className="w-5 h-5 opacity-45 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-bold truncate ${
                        item.purchased ? 'line-through opacity-55' : ''
                      }`}
                    >
                      {item.name}
                    </p>
                    <p className="text-xs opacity-70">
                      {item.quantity} {item.unit}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => removeShoppingItem(item.id)}
                  aria-label={`Remove ${item.name}`}
                  className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
