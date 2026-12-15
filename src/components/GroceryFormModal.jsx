import React, { useEffect, useState } from 'react';
import { X, ScanBarcode } from 'lucide-react';
import { CATEGORIES, STORAGE_LOCATIONS, UNITS } from '../data/constants';
import { addDaysToDateKey, getLocalDateKey } from '../utils/dateUtils';
import BarcodeScannerModal from './BarcodeScannerModal';

export default function GroceryFormModal({ open, onClose, onSave, initialItem = null }) {
  const today = getLocalDateKey();
  const [form, setForm] = useState({
    name: '',
    category: 'Vegetables',
    quantity: 1,
    unit: 'pcs',
    purchaseDate: today,
    expiryDate: addDaysToDateKey(today, 5),
    storageLocation: 'Fridge'
  });
  const [errors, setErrors] = useState({});
  const [scannerOpen, setScannerOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialItem) {
      setForm({
        name: initialItem.name || '',
        category: initialItem.category || 'Vegetables',
        quantity: initialItem.quantity ?? 1,
        unit: initialItem.unit || 'pcs',
        purchaseDate: initialItem.purchaseDate || today,
        expiryDate: initialItem.expiryDate || addDaysToDateKey(today, 5),
        storageLocation: initialItem.storageLocation || 'Fridge'
      });
    } else {
      setForm({
        name: '',
        category: 'Vegetables',
        quantity: 1,
        unit: 'pcs',
        purchaseDate: today,
        expiryDate: addDaysToDateKey(today, 5),
        storageLocation: 'Fridge'
      });
    }
    setErrors({});
  }, [open, initialItem, today]);

  if (!open) return null;

  function validate() {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Item name is required.';
    if (!form.category) nextErrors.category = 'Category is required.';
    if (!form.storageLocation) nextErrors.storageLocation = 'Storage location is required.';
    const qty = Number(form.quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      nextErrors.quantity = 'Quantity must be greater than 0.';
    }
    if (!form.unit) nextErrors.unit = 'Unit is required.';
    if (!form.purchaseDate) nextErrors.purchaseDate = 'Purchase date is required.';
    if (!form.expiryDate) nextErrors.expiryDate = 'Expiry date is required.';
    if (form.purchaseDate && form.expiryDate && form.expiryDate <= form.purchaseDate) {
      nextErrors.expiryDate = 'Expiry date must be after the purchase date.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSave(form);
    onClose();
  }

  return (
    <>
      <div
        className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="grocery-modal-title"
      >
        <div className="pq-card rounded-b-none rounded-t-3xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-6 pb-7 safe-bottom max-h-[92vh] overflow-y-auto relative">
          <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto mb-3 sm:hidden" aria-hidden="true" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close grocery form"
            className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-black/5"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center justify-between pr-8 mb-4">
            <div>
              <h2 id="grocery-modal-title" className="font-display text-xl font-bold">
                {initialItem ? 'Edit Grocery Item' : 'Add Grocery to Pantry'}
              </h2>
              <p className="text-xs opacity-75">Every ingredient tracked earns +10 XP!</p>
            </div>
            {!initialItem && (
              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-leaf-50 hover:bg-leaf-100 text-leaf-700 text-xs font-bold border border-leaf-200 transition"
              >
                <ScanBarcode className="w-4 h-4" /> Scan
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="grocery-name" className="block text-xs font-bold mb-1">
                Item Name *
              </label>
              <input
                id="grocery-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Baby Spinach, Whole Milk, Sourdough Bread"
                className="w-full px-3.5 py-2.5 rounded-xl border border-cream-200 bg-white text-slate-800 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
              />
              {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="grocery-category" className="block text-xs font-bold mb-1">
                  Category *
                </label>
                <select
                  id="grocery-category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-cream-200 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="grocery-location" className="block text-xs font-bold mb-1">
                  Storage Location *
                </label>
                <select
                  id="grocery-location"
                  value={form.storageLocation}
                  onChange={(e) => setForm({ ...form, storageLocation: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-cream-200 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
                >
                  {STORAGE_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="grocery-quantity" className="block text-xs font-bold mb-1">
                  Quantity *
                </label>
                <input
                  id="grocery-quantity"
                  type="number"
                  min="0.1"
                  step="any"
                  required
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-200 bg-white text-slate-800 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
                />
                {errors.quantity && <p className="text-xs text-rose-600 mt-1">{errors.quantity}</p>}
              </div>

              <div>
                <label htmlFor="grocery-unit" className="block text-xs font-bold mb-1">
                  Unit *
                </label>
                <select
                  id="grocery-unit"
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-cream-200 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="grocery-purchase" className="block text-xs font-bold mb-1">
                  Purchase Date *
                </label>
                <input
                  id="grocery-purchase"
                  type="date"
                  required
                  value={form.purchaseDate}
                  onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-200 bg-white text-slate-800 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
                />
                {errors.purchaseDate && <p className="text-xs text-rose-600 mt-1">{errors.purchaseDate}</p>}
              </div>

              <div>
                <label htmlFor="grocery-expiry" className="block text-xs font-bold mb-1">
                  Expiry Date *
                </label>
                <input
                  id="grocery-expiry"
                  type="date"
                  required
                  value={form.expiryDate}
                  onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-200 bg-white text-slate-800 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
                />
                {errors.expiryDate && <p className="text-xs text-rose-600 mt-1">{errors.expiryDate}</p>}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-cream-200 text-sm font-semibold hover:bg-black/5 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-leaf-600 hover:bg-leaf-700 text-white text-sm font-bold shadow-sm transition"
              >
                {initialItem ? 'Save Changes' : 'Add to Pantry'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <BarcodeScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={(detected) => {
          setForm((prev) => ({
            ...prev,
            name: detected.name || prev.name,
            category: detected.category || prev.category,
            quantity: detected.quantity ?? prev.quantity,
            unit: detected.unit || prev.unit,
            storageLocation: detected.storageLocation || prev.storageLocation,
            purchaseDate: today,
            expiryDate: addDaysToDateKey(today, detected.shelfLifeDays || 5)
          }));
        }}
      />
    </>
  );
}
