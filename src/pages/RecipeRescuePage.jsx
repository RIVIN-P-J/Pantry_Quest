import React, { useMemo, useState } from 'react';
import { ChefHat, Clock, Plus, Sparkles, Wand2, Check, X } from 'lucide-react';
import { usePantry } from '../context/PantryContext';
import { generateAiRescueRecipe, getGeminiApiKey } from '../services/geminiService';
import { playGameSound } from '../utils/soundEffects';

export default function RecipeRescuePage() {
  const {
    activeGroceries,
    rankedRecipes,
    cookRecipe,
    addCustomRecipe,
    addShoppingItem,
    pushToast
  } = usePantry();

  const [expandedId, setExpandedId] = useState(null);
  const [cookingRecipe, setCookingRecipe] = useState(null);
  const [deductions, setDeductions] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [recipeFilter, setRecipeFilter] = useState('all');

  const filteredRecipes = useMemo(() => {
    if (recipeFilter === 'urgent') {
      return rankedRecipes.filter((r) => r.nearExpiryMatchCount > 0);
    }
    if (recipeFilter === 'ready') {
      return rankedRecipes.filter((r) => r.matchedCount >= Math.max(2, Math.ceil(r.ingredients.length / 2)));
    }
    return rankedRecipes;
  }, [rankedRecipes, recipeFilter]);

  const hasGeminiKey = Boolean(getGeminiApiKey());

  function openCookConfirm(recipe) {
    const initial = recipe.ingredientMatches
      .filter((m) => m.matchedGrocery)
      .map((m) => ({
        groceryId: m.matchedGrocery.id,
        name: m.matchedGrocery.name,
        available: m.matchedGrocery.quantity,
        unit: m.matchedGrocery.unit,
        amount: Math.min(m.matchedGrocery.quantity, Number(m.quantity) || 1)
      }));
    setDeductions(initial);
    setCookingRecipe(recipe);
  }

  function handleConfirmCook(e) {
    e.preventDefault();
    if (!cookingRecipe) return;
    playGameSound('rescue', true);
    cookRecipe(cookingRecipe, deductions);
    setCookingRecipe(null);
    setDeductions([]);
  }

  async function handleGenerateAi() {
    setAiLoading(true);
    try {
      const generated = await generateAiRescueRecipe(activeGroceries);
      addCustomRecipe(generated);
      setExpandedId(generated.id);
      pushToast({
        type: 'success',
        title: `AI Recipe Created: ${generated.name}`,
        message: 'Added to the top of your Recipe Rescue list!'
      });
    } catch (err) {
      pushToast({
        type: 'warning',
        title: 'AI Recipe Note',
        message: err.message
      });
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Recipe Rescue</h1>
          <p className="text-sm opacity-75">
            Dishes ranked by how many soonest-expiring ingredients from your pantry they rescue.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateAi}
          disabled={aiLoading}
          className="pq-btn-3d inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-tangerine-500 hover:bg-tangerine-600 border-tangerine-600 disabled:opacity-60 text-white text-sm font-bold shadow-sm"
        >
          <Wand2 className="w-4 h-4" />
          {aiLoading ? 'Generating…' : hasGeminiKey ? 'AI Rescue Recipe' : 'AI Recipe (Needs Key)'}
        </button>
      </div>

      {/* Interactive Recipe Filter Pills */}
      <div
        role="group"
        aria-label="Filter rescue recipes"
        className="grid grid-cols-3 sm:inline-flex gap-1.5 w-full sm:w-auto"
      >
        {[
          { id: 'all', label: `All (${rankedRecipes.length})` },
          { id: 'urgent', label: 'Urgent' },
          { id: 'ready', label: 'Most Ready' }
        ].map((pill) => (
          <button
            key={pill.id}
            type="button"
            onClick={() => {
              playGameSound('pop', true);
              setRecipeFilter(pill.id);
            }}
            className={`pq-btn-3d px-2.5 py-2 rounded-xl text-xs font-bold border text-center truncate ${recipeFilter === pill.id
              ? 'bg-leaf-600 text-white border-leaf-700'
              : 'pq-card border-[var(--pq-border)] opacity-85 hover:opacity-100'
              }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredRecipes.map((recipe, idx) => {
          const isExpanded = expandedId === recipe.id;
          const matchPct = Math.round((recipe.matchedCount / Math.max(1, recipe.ingredients.length)) * 100);
          const isTopPick = idx === 0 && recipe.nearExpiryMatchCount > 0;
          return (
            <article
              key={recipe.id}
              className={`pq-card pq-card-game overflow-hidden flex flex-col justify-between ${isTopPick
                ? 'ring-2 ring-tangerine-400 shadow-pop'
                : recipe.nearExpiryMatchCount >= 2
                  ? 'ring-1 ring-tangerine-300'
                  : ''
                }`}
            >
              {/* Dish Cover Banner */}
              <div
                className={`px-4 py-3 border-b border-[var(--pq-border)] flex items-center justify-between gap-2 ${isTopPick
                  ? 'bg-gradient-to-r from-tangerine-50 via-amber-50 to-leaf-50'
                  : 'bg-gradient-to-r from-leaf-50/70 to-cream-100'
                  }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-white shadow-xs border border-black/5 flex items-center justify-center text-2xl sm:text-3xl shrink-0">
                    {recipe.image || '🍲'}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {isTopPick && (
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-tangerine-500 text-white">
                          ⭐ Top Rescue Pick
                        </span>
                      )}
                      {recipe.source === 'gemini' && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                          Gemini AI
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-base sm:text-lg font-bold leading-snug text-slate-900 truncate mt-0.5">
                      {recipe.name}
                    </h2>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {recipe.prepTime}
                      </span>
                      <span>
                        {recipe.matchedCount}/{recipe.ingredients.length} ready
                      </span>
                    </div>
                  </div>
                </div>

                {recipe.nearExpiryMatchCount > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-tangerine-100 text-tangerine-800 text-[11px] font-extrabold shrink-0">
                    Rescues {recipe.nearExpiryMatchCount}
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div>

                  {/* Rescue Match Progress Bar */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px] font-bold mb-1 opacity-75">
                      <span>Pantry Match</span>
                      <span>{matchPct}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-cream-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-leaf-400 to-tangerine-400 transition-all duration-500"
                        style={{ width: `${matchPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Ingredients list */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {recipe.ingredientMatches.map((ing, idx) => {
                      const has = Boolean(ing.matchedGrocery);
                      const urgent =
                        ing.expiryMetrics?.escapeGroup === 'critical' ||
                        ing.expiryMetrics?.escapeGroup === 'expired';
                      return (
                        <div key={`${ing.name}-${idx}`} className="inline-flex items-center gap-1">
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-xl border ${has
                              ? urgent
                                ? 'bg-rose-50 border-rose-200 text-rose-800'
                                : 'bg-leaf-50 border-leaf-200 text-leaf-800'
                              : 'pq-muted border-[var(--pq-border)] opacity-75'
                              }`}
                          >
                            {has ? <Check className="w-3 h-3" /> : null}
                            <span>{ing.name}</span>
                            {has && ing.expiryMetrics && (
                              <span className="text-[10px] opacity-80">
                                ({ing.expiryMetrics.daysRemaining <= 0 ? 'today!' : `${ing.expiryMetrics.daysRemaining}d`})
                              </span>
                            )}
                          </span>
                          {!has && !ing.optional && (
                            <button
                              type="button"
                              title={`Add ${ing.name} to shopping list`}
                              onClick={() =>
                                addShoppingItem(
                                  { name: ing.name, quantity: ing.quantity || 1, unit: ing.unit || 'pcs' },
                                  { bypassDuplicateCheck: true }
                                )
                              }
                              className="p-1 rounded-lg hover:bg-leaf-50 text-leaf-700"
                              aria-label={`Add ${ing.name} to shopping list`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Instructions toggle */}
                  {isExpanded && (
                    <ol className="mt-4 space-y-1.5 text-xs sm:text-sm list-decimal list-inside p-3 rounded-2xl pq-muted">
                      {recipe.instructions.map((step, i) => (
                        <li key={i} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[var(--pq-border)]">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : recipe.id)}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-cream-200 text-xs font-bold hover:bg-black/5 transition"
                  >
                    {isExpanded ? 'Hide Steps' : 'View Steps'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openCookConfirm(recipe)}
                    className="pq-btn-3d flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-leaf-600 hover:bg-leaf-700 border-leaf-700 text-white text-xs font-bold"
                  >
                    <ChefHat className="w-4 h-4 shrink-0" /> <span>I cooked this (+{40 + recipe.nearExpiryMatchCount * 10} XP)</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Confirm Quantities Modal */}
      {cookingRecipe && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cook-confirm-title"
        >
          <form onSubmit={handleConfirmCook} className="pq-card rounded-b-none rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 pb-7 safe-bottom relative space-y-4">
            <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto -mt-1 mb-1 sm:hidden" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setCookingRecipe(null)}
              aria-label="Close cooking confirmation"
              className="absolute top-3.5 right-3.5 p-1.5 rounded-full hover:bg-black/5"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <h2 id="cook-confirm-title" className="font-display text-xl font-bold">
                Confirm Ingredients Used
              </h2>
              <p className="text-xs opacity-75 mt-0.5">
                Adjust quantities to deduct from your pantry for <strong>{cookingRecipe.name}</strong>.
              </p>
            </div>

            {deductions.length === 0 ? (
              <p className="text-xs p-3 rounded-xl pq-muted">
                No matching pantry quantities were found to deduct, so you&apos;ll still earn cooking XP without changing pantry counts.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-60 overflow-y-auto">
                {deductions.map((row, index) => (
                  <div
                    key={row.groceryId}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl pq-muted"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">{row.name}</p>
                      <p className="text-[11px] opacity-70">
                        In pantry: {row.available} {row.unit}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <label htmlFor={`deduct-${row.groceryId}`} className="sr-only">
                        Amount of {row.name} used
                      </label>
                      <input
                        id={`deduct-${row.groceryId}`}
                        type="number"
                        min="0"
                        max={row.available}
                        step="any"
                        value={row.amount}
                        onChange={(e) => {
                          const val = Math.max(0, Math.min(row.available, Number(e.target.value) || 0));
                          setDeductions((prev) =>
                            prev.map((d, idx) => (idx === index ? { ...d, amount: val } : d))
                          );
                        }}
                        className="w-20 px-2.5 py-1.5 rounded-lg border border-cream-200 bg-white text-slate-800 text-base sm:text-xs font-bold"
                      />
                      <span className="text-xs opacity-75">{row.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCookingRecipe(null)}
                className="px-4 py-2 rounded-xl border border-cream-200 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-leaf-600 hover:bg-leaf-700 text-white text-xs font-bold"
              >
                <Sparkles className="w-4 h-4" /> Complete &amp; Claim XP
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
