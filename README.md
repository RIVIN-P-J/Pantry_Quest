# Pantry Quest

> **Every Ingredient Deserves a Second Chance.**

Pantry Quest is a gamified grocery and food-waste prevention web app built with React, Vite, Tailwind CSS, React Router, Lucide Icons, and Framer Motion. Track expiry dates, complete inventory-driven daily quests, cook near-expiry rescue recipes, avoid duplicate shopping trips, and keep **Munchy the Food Waste Monster** tiny and sleepy!

## Quick Start

```bash
npm install
npm run dev
```

Run tests or production build:

```bash
npm test
npm run build
```

## How Persistence Works (localStorage Fallback + Optional Firebase)

Pantry Quest uses a swappable persistence interface in `src/services/storageService.js`:

1. **Default `localStorage` Mode (Zero Config):**
   - Works out of the box with no environment variables required.
   - Each user account has its own namespaced storage keys (`pantry_quest_v1_user_<userId>_*`), supporting independent household/user inventories.
   - First run seeds realistic demo groceries so every screen has rich content immediately, and Settings includes a **Clear Demo Data** option.
2. **Optional Firebase Auth + Firestore Mode:**
   - Copy `.env.example` to `.env` and populate `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, and `VITE_FIREBASE_APP_ID`.
   - When configured, `storageService` lazily initializes Firebase Anonymous Auth + Firestore (`users/{userId}/pantryQuest/state`) while keeping `localStorage` synced as an offline fallback.

## Optional Gemini AI Recipes

- By default, **Recipe Rescue** uses a built-in 17-recipe dataset ranked by how many soonest-expiring pantry ingredients each dish rescues.
- To enable on-demand AI-generated rescue recipes, add `VITE_GEMINI_API_KEY` in `.env` or paste a key inside **Settings -> Gemini AI Recipes**.

## Optional Barcode Scanning

- The Add Grocery modal supports live camera barcode scanning via the browser's `BarcodeDetector` API, plus manual barcode entry and demo barcode shortcuts, falling back cleanly to manual form entry when unsupported.
