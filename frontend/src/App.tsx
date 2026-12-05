import { Navigate, Route, Routes } from 'react-router-dom';
import { Preloader } from './components/Preloader';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SiteProvider } from './context/SiteContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

function ProtectedAdminRoute({ children }: { children: React.ReactNode }) {
  const { admin, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-[#171514] text-[#F8F5F0] flex items-center justify-center text-xs uppercase tracking-[0.25em]">
        Verifying Studio Session...
      </div>
    );
  }
  if (!admin) return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
}

export function App() {
  return (
    <AuthProvider>
      <SiteProvider>
        <Preloader />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedAdminRoute>
                <AdminDashboardPage />
              </ProtectedAdminRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </SiteProvider>
    </AuthProvider>
  );
}

export default App;
