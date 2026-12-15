export const CATEGORIES = [
  'Fruits',
  'Vegetables',
  'Dairy',
  'Meat',
  'Bakery',
  'Beverages',
  'Others'
];

export const STORAGE_LOCATIONS = ['Fridge', 'Freezer', 'Pantry', 'Cabinet'];

export const UNITS = [
  'pcs',
  'packets',
  'g',
  'kg',
  'ml',
  'L',
  'bunches',
  'loaves',
  'bottles',
  'cans',
  'cups'
];

export const LEVELS = [
  { level: 1, title: 'Pantry Beginner', minXp: 0 },
  { level: 2, title: 'Grocery Explorer', minXp: 100 },
  { level: 3, title: 'Food Rescuer', minXp: 250 },
  { level: 4, title: 'Kitchen Hero', minXp: 500 },
  { level: 5, title: 'Zero Waste Champion', minXp: 850 },
  { level: 6, title: 'Pantry Master', minXp: 1300 }
];

export const ACHIEVEMENTS = [
  {
    id: 'first-grocery-added',
    title: 'First Grocery Added',
    description: 'Stocked your virtual pantry with your very first item.',
    icon: '🥗',
    xpReward: 25,
    coinReward: 10
  },
  {
    id: 'first-food-rescued',
    title: 'First Food Rescued',
    description: 'Rescued an ingredient before it went to waste.',
    icon: '🦸',
    xpReward: 40,
    coinReward: 20
  },
  {
    id: 'five-day-streak',
    title: 'Five-Day Streak',
    description: 'Checked in and managed your kitchen for 5 consecutive days.',
    icon: '🔥',
    xpReward: 75,
    coinReward: 35
  },
  {
    id: 'zero-waste-champion',
    title: 'Zero Waste Champion',
    description: 'Achieved a 5-day zero-waste streak and shrank the Waste Monster.',
    icon: '🌱',
    xpReward: 120,
    coinReward: 60
  },
  {
    id: 'recipe-explorer',
    title: 'Recipe Explorer',
    description: 'Cooked a rescue meal from Recipe Rescue.',
    icon: '👩‍🍳',
    xpReward: 50,
    coinReward: 25
  },
  {
    id: 'smart-shopper',
    title: 'Smart Shopper',
    description: 'Avoided an unnecessary duplicate grocery purchase.',
    icon: '🛒',
    xpReward: 45,
    coinReward: 25
  },
  {
    id: 'pantry-master',
    title: 'Pantry Master',
    description: 'Reached Level 6 (Pantry Master) by mastering food rescue.',
    icon: '👑',
    xpReward: 150,
    coinReward: 100
  },
  {
    id: 'fridge-guardian',
    title: 'Fridge Guardian',
    description: 'Rescued 5 or more ingredients from the brink of expiry.',
    icon: '🛡️',
    xpReward: 80,
    coinReward: 40
  }
];

export const THEMES = [
  {
    id: 'fresh-meadow',
    name: 'Fresh Meadow',
    description: 'Crisp leaf green & warm cream kitchen vibes.',
    cost: 0,
    swatches: ['#2E7D32', '#FFFDF7', '#F57C20']
  },
  {
    id: 'citrus-sunrise',
    name: 'Citrus Sunrise',
    description: 'Sunny tangerine accents with fresh herb highlights.',
    cost: 40,
    swatches: ['#E66A12', '#FFFAF2', '#16A34A']
  },
  {
    id: 'berry-blossom',
    name: 'Berry Blossom',
    description: 'Playful orchard berry & soft cream palette.',
    cost: 55,
    swatches: ['#B83280', '#FFF9FB', '#F57C20']
  },
  {
    id: 'midnight-kitchen',
    name: 'Midnight Kitchen',
    description: 'Cozy late-night dark slate with glowing mint.',
    cost: 75,
    swatches: ['#4ADE80', '#0F1C18', '#FB923C']
  }
];

export const FRIDGE_STYLES = [
  {
    id: 'classic-mint',
    name: 'Classic Mint',
    description: 'Bright enamel shelves with cool mint trim.',
    cost: 0,
    frameClass: 'bg-gradient-to-b from-leaf-50 to-white border-leaf-200',
    shelfClass: 'bg-leaf-100/70 border-leaf-200'
  },
  {
    id: 'retro-cream',
    name: 'Retro Diner Cream',
    description: 'Vintage rounded cream fridge with tangerine accents.',
    cost: 35,
    frameClass: 'bg-gradient-to-b from-cream-100 to-tangerine-50 border-tangerine-200',
    shelfClass: 'bg-white/80 border-tangerine-200'
  },
  {
    id: 'cyber-frost',
    name: 'Arctic Frost',
    description: 'Icy glacier blue shelves for ultra-fresh storage.',
    cost: 50,
    frameClass: 'bg-gradient-to-b from-sky-50 to-cyan-50 border-sky-200',
    shelfClass: 'bg-white/85 border-sky-200'
  },
  {
    id: 'cozy-wood',
    name: 'Artisan Pantry Oak',
    description: 'Warm bakery-inspired wooden shelf aesthetic.',
    cost: 65,
    frameClass: 'bg-gradient-to-b from-amber-50 to-orange-50 border-amber-200',
    shelfClass: 'bg-amber-100/60 border-amber-300'
  }
];

export const CATEGORY_EMOJI = {
  Fruits: '🍓',
  Vegetables: '🥬',
  Dairy: '🥛',
  Meat: '🍗',
  Bakery: '🥖',
  Beverages: '🧃',
  Others: '🥫'
};

export const ITEM_EMOJI_MAP = [
  ['spinach', '🥬'],
  ['lettuce', '🥗'],
  ['kale', '🥬'],
  ['tomato', '🍅'],
  ['milk', '🥛'],
  ['cheese', '🧀'],
  ['yogurt', '🥣'],
  ['butter', '🧈'],
  ['egg', '🥚'],
  ['bread', '🍞'],
  ['baguette', '🥖'],
  ['croissant', '🥐'],
  ['banana', '🍌'],
  ['apple', '🍎'],
  ['berry', '🍓'],
  ['strawberr', '🍓'],
  ['blueberr', '🫐'],
  ['orange', '🍊'],
  ['lemon', '🍋'],
  ['avocado', '🥑'],
  ['carrot', '🥕'],
  ['potato', '🥔'],
  ['onion', '🧅'],
  ['garlic', '🧄'],
  ['pepper', '🫑'],
  ['broccoli', '🥦'],
  ['mushroom', '🍄'],
  ['chicken', '🍗'],
  ['beef', '🥩'],
  ['fish', '🐟'],
  ['salmon', '🐟'],
  ['tofu', '🧈'],
  ['juice', '🧃'],
  ['coffee', '☕'],
  ['tea', '🍵'],
  ['rice', '🍚'],
  ['pasta', '🍝'],
  ['oat', '🌾'],
  ['bean', '🫘']
];

export function getFoodEmoji(name = '', category = 'Others') {
  const lower = name.toLowerCase();
  for (const [key, emoji] of ITEM_EMOJI_MAP) {
    if (lower.includes(key)) return emoji;
  }
  return CATEGORY_EMOJI[category] || '🍽️';
}

export const SAMPLE_BARCODES = {
  '012345678905': {
    name: 'Organic Whole Milk',
    category: 'Dairy',
    quantity: 1,
    unit: 'L',
    storageLocation: 'Fridge',
    shelfLifeDays: 5
  },
  '890123456789': {
    name: 'Baby Spinach',
    category: 'Vegetables',
    quantity: 1,
    unit: 'packets',
    storageLocation: 'Fridge',
    shelfLifeDays: 3
  },
  '400123456789': {
    name: 'Sourdough Bread',
    category: 'Bakery',
    quantity: 1,
    unit: 'loaves',
    storageLocation: 'Pantry',
    shelfLifeDays: 4
  },
  '500987654321': {
    name: 'Greek Yogurt',
    category: 'Dairy',
    quantity: 2,
    unit: 'cups',
    storageLocation: 'Fridge',
    shelfLifeDays: 6
  }
};
