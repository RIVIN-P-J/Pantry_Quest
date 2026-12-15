export const SEED_RECIPES = [
  {
    id: 'rec-tomato-spinach-curry',
    name: 'Tomato Spinach Curry',
    image: '🍛',
    prepTime: '20 mins',
    source: 'built-in',
    ingredients: [
      { name: 'Tomato', quantity: 2, unit: 'pcs' },
      { name: 'Spinach', quantity: 1, unit: 'bunches' },
      { name: 'Onion', quantity: 1, unit: 'pcs' },
      { name: 'Garlic', quantity: 2, unit: 'pcs', optional: true }
    ],
    instructions: [
      'Dice onions and tomatoes into bite-sized pieces.',
      'Saute onions and garlic in a pan with a splash of oil until golden.',
      'Add chopped tomatoes and warm spices, simmering for 8 minutes.',
      'Fold in fresh spinach until wilted and bright green. Serve warm.'
    ]
  },
  {
    id: 'rec-vegetable-sandwich',
    name: 'Crunchy Vegetable Sandwich',
    image: '🥪',
    prepTime: '10 mins',
    source: 'built-in',
    ingredients: [
      { name: 'Bread', quantity: 1, unit: 'packets' },
      { name: 'Tomato', quantity: 1, unit: 'pcs' },
      { name: 'Spinach', quantity: 1, unit: 'bunches' },
      { name: 'Cheese', quantity: 1, unit: 'pcs', optional: true }
    ],
    instructions: [
      'Slice tomatoes thinly and pat dry.',
      'Layer spinach leaves, tomato slices, and cheese between bread slices.',
      'Season with pepper and herbs, toast lightly if desired, and slice diagonally.'
    ]
  },
  {
    id: 'rec-vegetable-toast',
    name: 'Garlicky Vegetable Toast',
    image: '🍞',
    prepTime: '8 mins',
    source: 'built-in',
    ingredients: [
      { name: 'Bread', quantity: 1, unit: 'packets' },
      { name: 'Tomato', quantity: 1, unit: 'pcs' },
      { name: 'Bell Pepper', quantity: 1, unit: 'pcs' },
      { name: 'Olive Oil', quantity: 1, unit: 'cups', optional: true }
    ],
    instructions: [
      'Toast bread slices until crisp on the edges.',
      'Top with diced tomatoes and bell peppers.',
      'Drizzle lightly with olive oil and a pinch of salt.'
    ]
  },
  {
    id: 'rec-veggie-omelette',
    name: 'Rescue Veggie Omelette',
    image: '🍳',
    prepTime: '12 mins',
    source: 'built-in',
    ingredients: [
      { name: 'Eggs', quantity: 2, unit: 'pcs' },
      { name: 'Spinach', quantity: 1, unit: 'bunches' },
      { name: 'Tomato', quantity: 1, unit: 'pcs' },
      { name: 'Cheese', quantity: 1, unit: 'pcs', optional: true }
    ],
    instructions: [
      'Whisk eggs with a pinch of salt and pepper.',
      'Saute chopped spinach and diced tomatoes in a skillet for 2 minutes.',
      'Pour eggs over veggies, sprinkle cheese, and fold once set.'
    ]
  },
  {
    id: 'rec-fruit-smoothie',
    name: 'Second-Chance Fruit Smoothie',
    image: '🥤',
    prepTime: '5 mins',
    source: 'built-in',
    ingredients: [
      { name: 'Banana', quantity: 1, unit: 'pcs' },
      { name: 'Strawberries', quantity: 1, unit: 'packets' },
      { name: 'Milk', quantity: 1, unit: 'L' },
      { name: 'Greek Yogurt', quantity: 1, unit: 'cups', optional: true }
    ],
    instructions: [
      'Peel and slice ripe bananas and hull strawberries.',
      'Add fruit, milk, and yogurt into a blender.',
      'Blend on high until creamy and frothy. Pour and enjoy immediately.'
    ]
  },
  {
    id: 'rec-bread-pudding',
    name: 'Warm Cinnamon Bread Pudding',
    image: '🍮',
    prepTime: '30 mins',
    source: 'built-in',
    ingredients: [
      { name: 'Bread', quantity: 1, unit: 'packets' },
      { name: 'Milk', quantity: 1, unit: 'L' },
      { name: 'Eggs', quantity: 2, unit: 'pcs' },
      { name: 'Banana', quantity: 1, unit: 'pcs', optional: true }
    ],
    instructions: [
      'Cube day-old bread and place into a baking dish.',
      'Whisk milk, eggs, and mashed banana or cinnamon together.',
      'Pour custard over bread, soak 10 minutes, and bake at 180°C for 20 minutes.'
    ]
  },
  {
    id: 'rec-creamy-spinach-pasta',
    name: 'Creamy Spinach Garlic Pasta',
    image: '🍝',
    prepTime: '18 mins',
    source: 'built-in',
    ingredients: [
      { name: 'Pasta', quantity: 1, unit: 'packets' },
      { name: 'Spinach', quantity: 1, unit: 'bunches' },
      { name: 'Milk', quantity: 1, unit: 'L' },
      { name: 'Cheese', quantity: 1, unit: 'pcs' }
    ],
    instructions: [
      'Boil pasta until al dente and reserve a splash of pasta water.',
      'Simmer milk with grated cheese in a skillet until silky.',
      'Toss in spinach and drained pasta until coated and glossy.'
    ]
  },
  {
    id: 'rec-banana-oat-pancakes',
    name: 'Ripe Banana Oat Pancakes',
    image: '🥞',
    prepTime: '15 mins',
    source: 'built-in',
    ingredients: [
      { name: 'Banana', quantity: 2, unit: 'pcs' },
      { name: 'Eggs', quantity: 2, unit: 'pcs' },
      { name: 'Oats', quantity: 1, unit: 'cups' },
      { name: 'Milk', quantity: 1, unit: 'L', optional: true }
    ],
    instructions: [
      'Mash ripe bananas in a bowl until smooth.',
      'Whisk in eggs and oats (add a splash of milk if thick).',
      'Cook spoonfuls on a warm skillet 2 minutes per side until golden.'
    ]
  },
  {
    id: 'rec-herb-chicken-skillet',
    name: 'Lemon Herb Chicken Skillet',
    image: '🍗',
    prepTime: '25 mins',
    source: 'built-in',
    ingredients: [
      { name: 'Chicken', quantity: 1, unit: 'packets' },
      { name: 'Bell Pepper', quantity: 1, unit: 'pcs' },
      { name: 'Onion', quantity: 1, unit: 'pcs' },
      { name: 'Tomato', quantity: 1, unit: 'pcs', optional: true }
    ],
    instructions: [
      'Season sliced chicken and sear in a hot pan until browned.',
      'Add sliced bell peppers, onions, and tomatoes.',
      'Cover and simmer 10 minutes until chicken is cooked through and juicy.'
    ]
  },
  {
    id: 'rec-yogurt-berry-parfait',
    name: 'Berry Crunch Yogurt Parfait',
    image: '🥣',
    prepTime: '5 mins',
    source: 'built-in',
    ingredients: [
      { name: 'Greek Yogurt', quantity: 1, unit: 'cups' },
      { name: 'Strawberries', quantity: 1, unit: 'packets' },
      { name: 'Oats', quantity: 1, unit: 'cups' },
      { name: 'Banana', quantity: 1, unit: 'pcs', optional: true }
    ],
    instructions: [
      'Layer Greek yogurt in a tall glass or bowl.',
      'Top with sliced strawberries, banana coins, and toasted oats.',
      'Finish with a drizzle of honey if you have some on hand.'
    ]
  },
  {
    id: 'rec-tomato-egg-stirfry',
    name: 'Savory Tomato & Egg Stir-Fry',
    image: '🍅',
    prepTime: '10 mins',
    source: 'built-in',
    ingredients: [
      { name: 'Tomato', quantity: 2, unit: 'pcs' },
      { name: 'Eggs', quantity: 3, unit: 'pcs' },
      { name: 'Onion', quantity: 1, unit: 'pcs', optional: true }
    ],
    instructions: [
      'Soft-scramble whisked eggs in a skillet and set aside.',
      'Saute wedged tomatoes until juicy and saucy.',
      'Return eggs to the pan, fold gently, and serve over rice or toast.'
    ]
  },
  {
    id: 'rec-roasted-veggie-bowl',
    name: 'Crispy Carrot & Pepper Bowl',
    image: '🥕',
    prepTime: '25 mins',
    source: 'built-in',
    ingredients: [
      { name: 'Carrots', quantity: 2, unit: 'pcs' },
      { name: 'Bell Pepper', quantity: 1, unit: 'pcs' },
      { name: 'Onion', quantity: 1, unit: 'pcs' },
      { name: 'Rice', quantity: 1, unit: 'cups', optional: true }
    ],
    instructions: [
      'Chop carrots, peppers, and onions into uniform chunks.',
      'Roast at 200°C for 20 minutes until caramelized at the edges.',
      'Serve warm over steamed rice or greens.'
    ]
  },
  {
    id: 'rec-french-toast',
    name: 'Golden Rescue French Toast',
    image: '🧇',
    prepTime: '12 mins',
    source: 'built-in',
    ingredients: [
      { name: 'Bread', quantity: 1, unit: 'packets' },
      { name: 'Eggs', quantity: 2, unit: 'pcs' },
      { name: 'Milk', quantity: 1, unit: 'L' },
      { name: 'Strawberries', quantity: 1, unit: 'packets', optional: true }
    ],
    instructions: [
      'Whisk eggs and milk in a shallow dish.',
      'Dip bread slices briefly on both sides.',
      'Pan-fry until crisp and golden, then top with fresh berries.'
    ]
  },
  {
    id: 'rec-cheesy-quesadilla',
    name: 'Leftover Veggie Melt',
    image: '🧀',
    prepTime: '10 mins',
    source: 'built-in',
    ingredients: [
      { name: 'Cheese', quantity: 1, unit: 'pcs' },
      { name: 'Bell Pepper', quantity: 1, unit: 'pcs' },
      { name: 'Spinach', quantity: 1, unit: 'bunches' },
      { name: 'Bread', quantity: 1, unit: 'packets' }
    ],
    instructions: [
      'Spread shredded cheese, chopped peppers, and spinach onto bread.',
      'Top with a second slice and press gently in a warm skillet.',
      'Flip once golden and cut into triangles.'
    ]
  },
  {
    id: 'rec-iced-coffee-oat-latte',
    name: 'Chilled Milk Berry Shake',
    image: '🥛',
    prepTime: '4 mins',
    source: 'built-in',
    ingredients: [
      { name: 'Milk', quantity: 1, unit: 'L' },
      { name: 'Strawberries', quantity: 1, unit: 'packets' },
      { name: 'Orange Juice', quantity: 1, unit: 'bottles', optional: true }
    ],
    instructions: [
      'Crush ripe strawberries with a fork.',
      'Shake or blend with cold milk until frothy pink.',
      'Serve chilled over ice for an instant refresher.'
    ]
  },
  {
    id: 'rec-carrot-soup',
    name: 'Velvety Carrot Onion Soup',
    image: '🍲',
    prepTime: '25 mins',
    source: 'built-in',
    ingredients: [
      { name: 'Carrots', quantity: 3, unit: 'pcs' },
      { name: 'Onion', quantity: 1, unit: 'pcs' },
      { name: 'Milk', quantity: 1, unit: 'L', optional: true }
    ],
    instructions: [
      'Saute chopped onion and carrots for 5 minutes.',
      'Add water to cover and simmer 15 minutes until tender.',
      'Blend smooth with a splash of milk for extra creaminess.'
    ]
  },
  {
    id: 'rec-apple-oat-crisp',
    name: 'Skillet Apple Oat Crisp',
    image: '🍎',
    prepTime: '18 mins',
    source: 'built-in',
    ingredients: [
      { name: 'Apples', quantity: 2, unit: 'pcs' },
      { name: 'Oats', quantity: 1, unit: 'cups' },
      { name: 'Greek Yogurt', quantity: 1, unit: 'cups', optional: true }
    ],
    instructions: [
      'Slice apples thinly and cook in a skillet until soft and fragrant.',
      'Toast oats separately until nutty and golden.',
      'Spoon warm apples into a bowl, scatter oats, and finish with yogurt.'
    ]
  }
];
