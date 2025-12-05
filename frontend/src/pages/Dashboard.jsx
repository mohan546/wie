import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import ExpertDashboard from './ExpertDashboard';
import StartupDashboard from './StartupDashboard';
import VCDashboard from './VCDashboard';

function Dashboard() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gradient-to-br dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#6366F1] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Route to role-specific dashboard
  switch (user.role) {
    case 'expert':
      return <ExpertDashboard />;
    case 'startup':
      return <StartupDashboard />;
    case 'vc':
      return <VCDashboard />;
    default:
      return <Navigate to="/login" replace />;
  }
}

export default Dashboard;
