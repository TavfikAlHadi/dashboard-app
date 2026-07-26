import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth';
import { RoleGuard } from './components/RoleGuard';
import { Login } from './pages/Login';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';
import { Dashboard } from './pages/Dashboard';
import { Settings } from './pages/Settings';
import { AdminUsers } from './pages/AdminUsers';
import { MetricsUpload } from './pages/MetricsUpload';
import { AdminThresholds } from './pages/AdminThresholds';
import { AccessDenied } from './pages/AccessDenied';

function LoginRoute() {
  const { session, loading } = useAuth();
  if (loading) return null;
  if (session) return <Navigate to="/dashboard" replace />;
  return <Login />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginRoute />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route
        path="/dashboard"
        element={
          <RoleGuard roles={['admin', 'user', 'viewer']}>
            <Dashboard />
          </RoleGuard>
        }
      />
      <Route
        path="/settings"
        element={
          <RoleGuard roles={['admin', 'user']}>
            <Settings />
          </RoleGuard>
        }
      />
      <Route
        path="/metrics-upload"
        element={
          <RoleGuard roles={['admin', 'user']}>
            <MetricsUpload />
          </RoleGuard>
        }
      />
      <Route
        path="/admin/users"
        element={
          <RoleGuard roles={['admin']}>
            <AdminUsers />
          </RoleGuard>
        }
      />
      <Route
        path="/admin/thresholds"
        element={
          <RoleGuard roles={['admin']}>
            <AdminThresholds />
          </RoleGuard>
        }
      />
      <Route path="/403" element={<AccessDenied />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
