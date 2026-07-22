import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { ThemeProvider } from './hooks/useTheme';
import { OrgProvider } from './hooks/useOrg';
import { RoleProvider } from './hooks/useRole';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Courses from './pages/Courses';
import Attendance from './pages/Attendance';
import Payments from './pages/Payments';
import PaymentAnalytics from './pages/PaymentAnalytics';
import Schedule from './pages/Schedule';
import Settings from './pages/Settings';
import Leads from './pages/Leads';
import SmsNotifications from './pages/SmsNotifications';
import Teachers from './pages/Teachers';
import Certificates from './pages/Certificates';
import Roles from './pages/Roles';
import SaaSAdmin from './pages/SaaSAdmin';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
      </div>
    );
  }
  if (!session) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();
  if (loading) return null;
  if (session) return <Navigate to="/app" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public landing page */}
      <Route path="/" element={<Landing />} />

      {/* Auth routes */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      <Route
        path="/super-admin"
        element={<SaaSAdmin />}
      />

      {/* Protected CRM routes */}
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <OrgProvider>
              <Layout />
            </OrgProvider>
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="students" element={<Students />} />
        <Route path="teachers" element={<Teachers />} />
        <Route path="leads" element={<Leads />} />
        <Route path="courses" element={<Courses />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="payments" element={<Payments />} />
        <Route path="analytics" element={<PaymentAnalytics />} />
        <Route path="certificates" element={<Certificates />} />
        <Route path="roles" element={<Roles />} />
        <Route path="sms" element={<SmsNotifications />} />
        <Route path="schedule" element={<Schedule />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Redirect old root to app */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
          <RoleProvider>
            <AppRoutes />
          </RoleProvider>
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
