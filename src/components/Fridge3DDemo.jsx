import React, { useCallback, useState } from 'react';
import PantryFridge3D from './PantryFridge3D';

function hoursFromNowIso(hours) {
  return new Date(Date.now() + hours * 3600000).toISOString();
}

function createInitialSampleItems() {
  return [
    {
      id: 'item-spinach',
      name: 'Spinach',
      icon: 'ti ti-leaf',
      location: 'fridge',
      expiresAt: hoursFromNowIso(18),
      initialLifeHours: 96,
      quantity: 1,
      unit: 'bunch'
    },
    {
      id: 'item-milk',
      name: 'Milk',
      icon: 'ti ti-milk',
      location: 'fridge',
      expiresAt: hoursFromNowIso(30),
      initialLifeHours: 144,
      quantity: 1,
      unit: 'L'
    },
    {
      id: 'item-eggs',
      name: 'Eggs',
      icon: 'ti ti-egg',
      location: 'fridge',
      expiresAt: hoursFromNowIso(200),
      initialLifeHours: 336,
      quantity: 6,
      unit: 'pcs'
    },
    {
      id: 'item-strawberries',
      name: 'Strawberries',
      icon: 'ti ti-cherry',
      location: 'fridge',
      expiresAt: hoursFromNowIso(40),
      initialLifeHours: 96,
      quantity: 1,
      unit: 'pack'
    },
    {
      id: 'item-cheese',
      name: 'Cheese',
      icon: 'ti ti-cheese',
      location: 'fridge',
      expiresAt: hoursFromNowIso(150),
      initialLifeHours: 240,
      quantity: 1,
      unit: 'block'
    },
    {
      id: 'item-bread',
      name: 'Bread',
      icon: 'ti ti-bread',
      location: 'fridge',
      expiresAt: hoursFromNowIso(70),
      initialLifeHours: 120,
      quantity: 2,
      unit: 'loaves'
    },
    {
      id: 'item-tomatoes',
      name: 'Tomatoes',
      icon: 'ti ti-apple',
      location: 'fridge',
      expiresAt: hoursFromNowIso(110),
      initialLifeHours: 168,
      quantity: 3,
      unit: 'pcs'
    },
    {
      id: 'item-onions',
      name: 'Onions',
      icon: 'ti ti-salad',
      location: 'fridge',
      expiresAt: hoursFromNowIso(280),
      initialLifeHours: 480,
      quantity: 4,
      unit: 'pcs'
    },
    {
      id: 'item-lettuce',
      name: 'Lettuce',
      icon: 'ti ti-plant',
      location: 'fridge',
      expiresAt: hoursFromNowIso(90),
      initialLifeHours: 144,
      quantity: 1,
      unit: 'head'
    },
    {
      id: 'item-ice-cream',
      name: 'Ice Cream',
      icon: 'ti ti-ice-cream',
      location: 'freezer',
      expiresAt: hoursFromNowIso(1400),
      initialLifeHours: 2160,
      quantity: 1,
      unit: 'tub'
    },
    {
      id: 'item-frozen-peas',
      name: 'Frozen Peas',
      icon: 'ti ti-snowflake',
      location: 'freezer',
      expiresAt: hoursFromNowIso(2400),
      initialLifeHours: 3600,
      quantity: 2,
      unit: 'bags'
    }
  ];
}

export default function Fridge3DDemo() {
  const [items, setItems] = useState(createInitialSampleItems);

  const handleRescue = useCallback((id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleUse = useCallback((id) => {
    setItems((prev) =>
      prev.flatMap((item) => {
        if (item.id !== id) return [item];
        const nextQty = item.quantity - 1;
        return nextQty <= 0 ? [] : [{ ...item, quantity: nextQty }];
      })
    );
  }, []);

  const handleFreeze = useCallback((id) => {
    setItems((prev) => {
      const freezerCount = prev.filter((i) => i.location === 'freezer').length;
      return prev.map((item) => {
        if (item.id !== id) return item;
        if (item.location !== 'freezer' && freezerCount >= 4) return item;
        const baseMs = Math.max(Date.now(), new Date(item.expiresAt).getTime());
        const extendedIso = new Date(baseMs + 720 * 3600000).toISOString();
        return {
          ...item,
          location: 'freezer',
          expiresAt: extendedIso,
          initialLifeHours: (item.initialLifeHours || 24) + 720
        };
      });
    });
  }, []);

  const handleDiscard = useCallback((id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs opacity-75">
          Interactive 11-item sample fridge (Spinach, Milk, Eggs, Strawberries, Cheese, Bread, Tomatoes, Onions, Lettuce, Ice Cream, Frozen Peas).
        </p>
        <button
          type="button"
          onClick={() => setItems(createInitialSampleItems())}
          className="px-3 py-1.5 rounded-xl border border-[var(--pq-border)] text-xs font-bold hover:bg-black/5 shrink-0"
        >
          Reset Demo Items
        </button>
      </div>

      <PantryFridge3D
        items={items}
        onRescue={handleRescue}
        onUse={handleUse}
        onFreeze={handleFreeze}
        onDiscard={handleDiscard}
      />
    </div>
  );
}
