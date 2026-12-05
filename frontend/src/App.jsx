import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ShopSettingsProvider } from './context/ShopSettingsContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import MedicinesPage from './pages/MedicinesPage';
import MedicineDetailPage from './pages/MedicineDetailPage';
import ConsumerCatalogPage from './pages/ConsumerCatalogPage';
import StockPage from './pages/StockPage';
import SalesPage from './pages/SalesPage';
import BillPage from './pages/BillPage';
import DailySalesPage from './pages/DailySalesPage';
import UsersPage from './pages/UsersPage';
import ChangePasswordPage from './pages/ChangePasswordPage';
import ShopSettingsPage from './pages/ShopSettingsPage';
import LedgerStatementPage from './pages/LedgerStatementPage';

function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6"><ErrorBoundary>{children}</ErrorBoundary></main>
      <Footer />
    </div>
  );
}

function PublicShell({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

function DefaultRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'consumer' ? '/catalog' : '/'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <ShopSettingsProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<PublicShell><LoginPage /></PublicShell>} />
            <Route path="/register" element={<PublicShell><RegisterPage /></PublicShell>} />
            <Route path="/register-consumer" element={<PublicShell><RegisterPage /></PublicShell>} />

          <Route
            path="/"
            element={
              <ProtectedRoute allowedRoles={['shop_owner', 'shop_staff']}>
                <AppShell>
                  <DashboardPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/catalog"
            element={
              <ProtectedRoute allowedRoles={['consumer', 'shop_owner', 'shop_staff']}>
                <AppShell>
                  <ConsumerCatalogPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/medicines"
            element={
              <ProtectedRoute allowedRoles={['shop_owner', 'shop_staff']}>
                <AppShell>
                  <MedicinesPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/medicines/:id"
            element={
              <ProtectedRoute allowedRoles={['consumer', 'shop_owner', 'shop_staff']}>
                <AppShell>
                  <MedicineDetailPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/stock"
            element={
              <ProtectedRoute allowedRoles={['shop_owner', 'shop_staff']}>
                <AppShell>
                  <StockPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/sales"
            element={
              <ProtectedRoute allowedRoles={['shop_owner', 'shop_staff']}>
                <AppShell>
                  <SalesPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/sales/daily"
            element={
              <ProtectedRoute allowedRoles={['shop_owner', 'shop_staff']}>
                <AppShell>
                  <DailySalesPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/sales/:id/bill"
            element={
              <ProtectedRoute allowedRoles={['shop_owner', 'shop_staff']}>
                <AppShell>
                  <BillPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/change-password"
            element={
              <ProtectedRoute allowedRoles={['consumer', 'shop_owner', 'shop_staff']}>
                <AppShell>
                  <ChangePasswordPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute allowedRoles={['shop_owner']}>
                <AppShell>
                  <UsersPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute allowedRoles={['shop_owner']}>
                <AppShell>
                  <ShopSettingsPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/ledger"
            element={
              <ProtectedRoute allowedRoles={['shop_owner']}>
                <AppShell>
                  <LedgerStatementPage />
                </AppShell>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<DefaultRedirect />} />
        </Routes>
        </BrowserRouter>
      </ShopSettingsProvider>
    </AuthProvider>
  );
}
