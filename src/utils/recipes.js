import { getExpiryMetrics } from './dateUtils';

export function normalizeIngredientName(name = '') {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\b(organic|fresh|free range|free-range|whole|baby|ripe|vine|rolled|cheddar|greek)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function doesIngredientMatchGrocery(ingredientName, groceryName) {
  const ing = normalizeIngredientName(ingredientName);
  const gro = normalizeIngredientName(groceryName);
  if (!ing || !gro) return false;

  const ingSingular = ing.replace(/ies$/, 'y').replace(/es$/, '').replace(/s$/, '');
  const groSingular = gro.replace(/ies$/, 'y').replace(/es$/, '').replace(/s$/, '');

  return (
    gro.includes(ing) ||
    ing.includes(gro) ||
    groSingular.includes(ingSingular) ||
    ingSingular.includes(groSingular)
  );
}

/**
 * Ranks recipes by how many near-expiry ingredients they use, prioritizing soonest-expiring items.
 */
export function rankRecipesByPantry(recipes = [], groceries = [], now = new Date()) {
  const activeGroceries = groceries
    .filter((g) => g.status === 'active' && g.quantity > 0)
    .map((g) => ({
      grocery: g,
      metrics: getExpiryMetrics(g.expiryDate, now)
    }));

  return recipes
    .map((recipe) => {
      let score = 0;
      let nearExpiryMatchCount = 0;
      let matchedCount = 0;
      const ingredientMatches = recipe.ingredients.map((ing) => {
        const candidates = activeGroceries
          .filter((entry) => doesIngredientMatchGrocery(ing.name, entry.grocery.name))
          .sort((a, b) => a.metrics.msRemaining - b.metrics.msRemaining);

        const bestMatch = candidates[0] || null;
        if (bestMatch) {
          matchedCount += 1;
          const group = bestMatch.metrics.escapeGroup;
          if (group === 'expired') {
            score += 14;
            nearExpiryMatchCount += 1;
          } else if (group === 'critical') {
            score += 12;
            nearExpiryMatchCount += 1;
          } else if (group === 'warning') {
            score += 7;
            nearExpiryMatchCount += 1;
          } else {
            score += 2;
          }
        }

        return {
          ...ing,
          matchedGrocery: bestMatch ? bestMatch.grocery : null,
          expiryMetrics: bestMatch ? bestMatch.metrics : null
        };
      });

      const totalIngredients = recipe.ingredients.length || 1;
      const matchRatio = matchedCount / totalIngredients;
      score += Math.round(matchRatio * 5);

      return {
        ...recipe,
        ingredientMatches,
        matchedCount,
        nearExpiryMatchCount,
        matchRatio,
        rescueScore: score
      };
    })
    .sort((a, b) => {
      if (b.nearExpiryMatchCount !== a.nearExpiryMatchCount) {
        return b.nearExpiryMatchCount - a.nearExpiryMatchCount;
      }
      if (b.rescueScore !== a.rescueScore) {
        return b.rescueScore - a.rescueScore;
      }
      return b.matchedCount - a.matchedCount;
    });
}
