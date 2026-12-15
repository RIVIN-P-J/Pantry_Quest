import { getExpiryMetrics } from '../utils/dateUtils';

const GEMINI_KEY_STORAGE = 'pantry_quest_v1_gemini_key';

export function getGeminiApiKey() {
  try {
    const envKey = import.meta?.env?.VITE_GEMINI_API_KEY || '';
    if (envKey) return envKey;
    return window.localStorage.getItem(GEMINI_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function setGeminiApiKey(key) {
  try {
    if (!key) {
      window.localStorage.removeItem(GEMINI_KEY_STORAGE);
    } else {
      window.localStorage.setItem(GEMINI_KEY_STORAGE, key.trim());
    }
  } catch {
    // ignore
  }
}

export async function generateAiRescueRecipe(groceries = []) {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('No Gemini API key configured. Add one in Settings or .env to generate AI recipes.');
  }

  const active = groceries
    .filter((g) => g.status === 'active' && g.quantity > 0)
    .map((g) => ({
      name: g.name,
      quantity: g.quantity,
      unit: g.unit,
      metrics: getExpiryMetrics(g.expiryDate)
    }))
    .sort((a, b) => a.metrics.msRemaining - b.metrics.msRemaining)
    .slice(0, 8);

  if (active.length === 0) {
    throw new Error('Add a few groceries to your pantry first so Gemini can craft a rescue recipe!');
  }

  const ingredientSummary = active
    .map((item) => `${item.name} (${item.quantity} ${item.unit}, ${item.metrics.countdownText})`)
    .join('; ');

  const prompt = `Create 1 practical, delicious home-cooked rescue recipe prioritizing the soonest-expiring ingredients from this pantry: ${ingredientSummary}.
Return ONLY valid JSON matching this schema:
{
  "name": "Recipe Title",
  "image": "single food emoji",
  "prepTime": "e.g. 15 mins",
  "ingredients": [{"name": "Ingredient", "quantity": 1, "unit": "pcs"}],
  "instructions": ["Step 1", "Step 2", "Step 3"]
}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json'
        }
      })
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini API request failed (${response.status}). Using built-in rescue recipes instead.`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini returned an empty response.');
  }

  const parsed = JSON.parse(text);
  return {
    id: `gemini-${Date.now()}`,
    name: parsed.name || 'AI Rescue Creation',
    image: parsed.image || '✨',
    prepTime: parsed.prepTime || '15 mins',
    ingredients: Array.isArray(parsed.ingredients) ? parsed.ingredients : [],
    instructions: Array.isArray(parsed.instructions) ? parsed.instructions : [],
    source: 'gemini'
  };
}
