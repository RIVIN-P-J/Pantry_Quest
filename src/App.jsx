import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PantryProvider, usePantry } from './context/PantryContext';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import PantryPage from './pages/PantryPage';
import ExpiryEscapePage from './pages/ExpiryEscapePage';
import DailyQuestsPage from './pages/DailyQuestsPage';
import RecipeRescuePage from './pages/RecipeRescuePage';
import ShoppingListPage from './pages/ShoppingListPage';
import AchievementsPage from './pages/AchievementsPage';
import SettingsPage from './pages/SettingsPage';

function AppRoutes() {
  const { loading } = usePantry();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <div className="text-5xl animate-bounce">🥬</div>
        <p className="font-display text-xl font-bold text-leaf-600">Loading Pantry Quest…</p>
      </div>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/pantry" element={<PantryPage />} />
        <Route path="/expiry-escape" element={<ExpiryEscapePage />} />
        <Route path="/quests" element={<DailyQuestsPage />} />
        <Route path="/recipes" element={<RecipeRescuePage />} />
        <Route path="/shopping-list" element={<ShoppingListPage />} />
        <Route path="/achievements" element={<AchievementsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <PantryProvider>
        <AppRoutes />
      </PantryProvider>
    </BrowserRouter>
  );
}
