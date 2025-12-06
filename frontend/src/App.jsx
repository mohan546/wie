import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SocketProvider } from './context/SocketContext';
import ProtectedRoute from './components/ProtectedRoute';
import ToastNotification from './components/ToastNotification';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import Dashboard from './pages/Dashboard';
import ExpertDashboard from './pages/ExpertDashboard';
import StartupDashboard from './pages/StartupDashboard';
import VCDashboard from './pages/VCDashboard';
import VCProfile from './pages/VCProfile';
import ComponentShowcase from './pages/ComponentShowcase';
import Home from './pages/Home';
import About from './pages/About';
import ProfileEdit from './pages/ProfileEdit';
import OfferWork from './pages/OfferWork';
import Messages from './pages/Messages';
import VideoGDRoom from './pages/VideoGDRoom';

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <SocketProvider>
            <ToastNotification />
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/components" element={<ComponentShowcase />} />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/expert-dashboard"
                  element={
                    <ProtectedRoute>
                      <ExpertDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/startup-dashboard"
                  element={
                    <ProtectedRoute>
                      <StartupDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/vc-dashboard"
                  element={
                    <ProtectedRoute>
                      <VCDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/vc-profile/:id"
                  element={
                    <ProtectedRoute>
                      <VCProfile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile/edit"
                  element={
                    <ProtectedRoute>
                      <ProfileEdit />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/offer-work"
                  element={
                    <ProtectedRoute>
                      <OfferWork />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/messages"
                  element={
                    <ProtectedRoute>
                      <Messages />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/messages/:userId"
                  element={
                    <ProtectedRoute>
                      <Messages />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/gd/:id/video"
                  element={
                    <ProtectedRoute>
                      <VideoGDRoom />
                    </ProtectedRoute>
                  }
                />
                <Route path="/demo/home" element={<Home />} />
                <Route path="/demo/about" element={<About />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </SocketProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
