import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AccessDeniedPage from './pages/AccessDeniedPage';
import UserDashboardPage from './pages/UserDashboardPage';
import ActivitiesPage from './pages/ActivitiesPage';
import GoalsPage from './pages/GoalsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import EmissionFactorsPage from './pages/EmissionFactorsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import RecommendationsPage from './pages/RecommendationsPage';
import LeaderboardPage from './pages/LeaderboardPage';
import BadgesPage from './pages/BadgesPage';
import ActivityHistoryPage from './pages/ActivityHistoryPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/landing" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/access-denied" element={<AccessDeniedPage />} />
          <Route element={<Layout />}>
            <Route path="/user/dashboard" element={<ProtectedRoute role="ROLE_USER"><UserDashboardPage /></ProtectedRoute>} />
            <Route path="/user/activities" element={<ProtectedRoute role="ROLE_USER"><ActivitiesPage /></ProtectedRoute>} />
            <Route path="/user/analytics" element={<ProtectedRoute role="ROLE_USER"><AnalyticsPage /></ProtectedRoute>} />
            <Route path="/user/goals" element={<ProtectedRoute role="ROLE_USER"><GoalsPage /></ProtectedRoute>} />
            <Route path="/user/recommendations" element={<ProtectedRoute role="ROLE_USER"><RecommendationsPage /></ProtectedRoute>} />
            <Route path="/user/leaderboard" element={<ProtectedRoute role="ROLE_USER"><LeaderboardPage /></ProtectedRoute>} />
            <Route path="/user/badges" element={<ProtectedRoute role="ROLE_USER"><BadgesPage /></ProtectedRoute>} />
            <Route path="/user/history" element={<ProtectedRoute role="ROLE_USER"><ActivityHistoryPage /></ProtectedRoute>} />
            <Route path="/user/profile" element={<ProtectedRoute role="ROLE_USER"><ProfilePage /></ProtectedRoute>} />
            <Route path="/user/settings" element={<ProtectedRoute role="ROLE_USER"><SettingsPage /></ProtectedRoute>} />
            <Route path="/admin/dashboard" element={<ProtectedRoute role="ROLE_ADMIN"><AdminDashboardPage /></ProtectedRoute>} />
            <Route path="/admin/factors" element={<ProtectedRoute role="ROLE_ADMIN"><EmissionFactorsPage /></ProtectedRoute>} />
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
