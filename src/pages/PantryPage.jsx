import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  MinusCircle,
  Filter,
  ArrowUpDown
} from 'lucide-react';
import { usePantry } from '../context/PantryContext';
import { CATEGORIES, CATEGORY_EMOJI, STORAGE_LOCATIONS, getFoodEmoji } from '../data/constants';
import { getExpiryMetrics } from '../utils/dateUtils';
import GroceryFormModal from '../components/GroceryFormModal';

const STATUS_PILL = {
  green: { label: 'Safe', cls: 'bg-leaf-100 text-leaf-800 border-leaf-200' },
  yellow: { label: 'Approaching', cls: 'bg-amber-100 text-amber-800 border-amber-200' },
  red: { label: 'Urgent', cls: 'bg-rose-100 text-rose-800 border-rose-200' }
};

export default function PantryPage() {
  const { activeGroceries, nowTick, addGrocery, updateGrocery, deleteGrocery, useGrocery } = usePantry();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [sortBy, setSortBy] = useState('expiry-asc');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeGroceries
      .filter((item) => {
        if (q && !item.name.toLowerCase().includes(q)) return false;
        if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
        if (locationFilter !== 'All' && item.storageLocation !== locationFilter) return false;
        return true;
      })
      .map((item) => ({
        item,
        metrics: getExpiryMetrics(item.expiryDate, nowTick)
      }))
      .sort((a, b) => {
        if (sortBy === 'expiry-asc') return a.metrics.msRemaining - b.metrics.msRemaining;
        if (sortBy === 'expiry-desc') return b.metrics.msRemaining - a.metrics.msRemaining;
        if (sortBy === 'name-asc') return a.item.name.localeCompare(b.item.name);
        return b.item.name.localeCompare(a.item.name);
      });
  }, [activeGroceries, search, categoryFilter, locationFilter, sortBy, nowTick]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">My Pantry</h1>
          <p className="text-sm opacity-75">
            Track everything in your fridge, freezer, and cupboards. Use items before Munchy nibbles them!
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
          className="pq-btn-3d inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-leaf-600 hover:bg-leaf-700 border-leaf-700 text-white font-bold text-sm shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Grocery
        </button>
      </div>

      {/* Filters & Search */}
      <div className="pq-card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <label htmlFor="pantry-search" className="sr-only">
            Search groceries
          </label>
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" />
          <input
            id="pantry-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ingredients…"
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-cream-200 bg-white text-slate-800 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 opacity-50 shrink-0" />
          <label htmlFor="filter-category" className="sr-only">
            Filter by category
          </label>
          <select
            id="filter-category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-cream-200 bg-white text-slate-800 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-location" className="sr-only">
            Filter by storage location
          </label>
          <select
            id="filter-location"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-cream-200 bg-white text-slate-800 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
          >
            <option value="All">All Locations</option>
            {STORAGE_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 opacity-50 shrink-0" />
          <label htmlFor="sort-pantry" className="sr-only">
            Sort groceries
          </label>
          <select
            id="sort-pantry"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-cream-200 bg-white text-slate-800 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
          >
            <option value="expiry-asc">Expiry: Soonest First</option>
            <option value="expiry-desc">Expiry: Latest First</option>
            <option value="name-asc">Name: A to Z</option>
            <option value="name-desc">Name: Z to A</option>
          </select>
        </div>
      </div>

      {/* Visual Category Quick-Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setCategoryFilter('All')}
          className={`pq-btn-3d px-3 py-1.5 rounded-full text-xs font-bold border shrink-0 ${
            categoryFilter === 'All'
              ? 'bg-leaf-600 text-white border-leaf-700'
              : 'pq-card border-[var(--pq-border)] opacity-85 hover:opacity-100'
          }`}
        >
          🍽️ All ({activeGroceries.length})
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`pq-btn-3d px-3 py-1.5 rounded-full text-xs font-bold border shrink-0 ${
              categoryFilter === cat
                ? 'bg-leaf-600 text-white border-leaf-700'
                : 'pq-card border-[var(--pq-border)] opacity-85 hover:opacity-100'
            }`}
          >
            {CATEGORY_EMOJI[cat]} {cat}
          </button>
        ))}
      </div>

      {/* Pantry Grid */}
      {filtered.length === 0 ? (
        <div className="pq-card p-10 text-center">
          <div className="text-5xl mb-3">🧺</div>
          <h2 className="font-display text-xl font-bold">Your pantry view is empty</h2>
          <p className="text-sm opacity-75 mt-1 max-w-md mx-auto">
            {activeGroceries.length === 0
              ? 'Add your first grocery item to start earning XP and keeping food fresh!'
              : 'No items match your current search or filter settings.'}
          </p>
          <button
            type="button"
            onClick={() => {
              if (activeGroceries.length === 0) {
                setEditingItem(null);
                setModalOpen(true);
              } else {
                setSearch('');
                setCategoryFilter('All');
                setLocationFilter('All');
              }
            }}
            className="mt-4 px-5 py-2.5 rounded-xl bg-leaf-600 hover:bg-leaf-700 text-white text-sm font-bold transition"
          >
            {activeGroceries.length === 0 ? 'Add First Grocery' : 'Clear Filters'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(({ item, metrics }) => {
            const pill = STATUS_PILL[metrics.pantryStatus];
            return (
              <div key={item.id} className="pq-card p-4 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-2xl pq-muted flex items-center justify-center text-2xl shrink-0">
                      {getFoodEmoji(item.name, item.category)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-base truncate">{item.name}</h3>
                      <p className="text-xs opacity-75">
                        {item.category} • {item.storageLocation}
                      </p>
                    </div>
                  </div>
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border shrink-0 ${pill.cls}`}>
                    {pill.label}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs p-2.5 rounded-xl pq-muted">
                  <div>
                    <span className="opacity-65 block">Quantity</span>
                    <span className="font-bold text-sm">
                      {item.quantity} {item.unit}
                    </span>
                  </div>
                  <div>
                    <span className="opacity-65 block">Countdown</span>
                    <span
                      className={`font-bold text-sm ${
                        metrics.pantryStatus === 'red'
                          ? 'text-rose-600'
                          : metrics.pantryStatus === 'yellow'
                          ? 'text-amber-700'
                          : 'text-leaf-700'
                      }`}
                    >
                      {metrics.countdownText}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => useGrocery(item.id, 1)}
                    className="pq-btn-3d flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-leaf-600 hover:bg-leaf-700 border-leaf-700 text-white text-xs font-bold"
                  >
                    <MinusCircle className="w-4 h-4" /> Use 1
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(item);
                      setModalOpen(true);
                    }}
                    aria-label={`Edit ${item.name}`}
                    className="p-2 rounded-xl border border-cream-200 hover:bg-black/5 transition"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteGrocery(item.id)}
                    aria-label={`Delete ${item.name}`}
                    className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <GroceryFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
        }}
        initialItem={editingItem}
        onSave={(form) => {
          if (editingItem) {
            updateGrocery(editingItem.id, form);
          } else {
            addGrocery(form);
          }
        }}
      />
    </div>
  );
}
