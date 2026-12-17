import { lazy, Suspense } from 'react';
import { useAuth } from '../context/AuthContext';

const StudentDashboard = lazy(() => import('./StudentDashboard'));
const RecruiterDashboard = lazy(() => import('./RecruiterDashboard'));
const AdminDashboard = lazy(() => import('./AdminDashboard'));

function DashboardLoader() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
    </div>
  );
}

export default function DashboardView() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <Suspense fallback={<DashboardLoader />}>
      {user.role === 'Student' && <StudentDashboard />}
      {user.role === 'TPO' && <RecruiterDashboard />}
      {user.role === 'Admin' && <AdminDashboard />}
    </Suspense>
  );
}
