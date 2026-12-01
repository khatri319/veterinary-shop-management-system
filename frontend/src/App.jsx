import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import MedicinesPage from './pages/MedicinesPage';
import MedicineDetailPage from './pages/MedicineDetailPage';
import ConsumerCatalogPage from './pages/ConsumerCatalogPage';
import StockPage from './pages/StockPage';
import SalesPage from './pages/SalesPage';
import BillPage from './pages/BillPage';
import UsersPage from './pages/UsersPage';
import ChangePasswordPage from './pages/ChangePasswordPage';

function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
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
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/register-consumer" element={<RegisterPage />} />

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

          <Route path="*" element={<DefaultRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
