import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';
import ProfileSection from '../components/ProfileSection';
import StatCard from '../components/StatCard';
import WorkTasks from '../components/WorkTasks';
import NotificationDropdown from '../components/NotificationDropdown';
import ExpertJobSearch from '../components/ExpertJobSearch';
import RecommendedProfiles from '../components/RecommendedProfiles';
import UniversalSearch from '../components/UniversalSearch';
import axios from '../api/axios';

function ExpertDashboard() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    loading: true
  });
  const [recommendedWork, setRecommendedWork] = useState([]);
  const [gdRooms, setGdRooms] = useState([]);
  const [internships, setInternships] = useState([]);
  const [showWorkTasks, setShowWorkTasks] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch projects data
      const projectsRes = await axios.get('/projects/my-projects');
      if (projectsRes.data.success) {
        setStats({
          totalProjects: projectsRes.data.total || 0,
          activeProjects: projectsRes.data.active || 0,
          completedProjects: projectsRes.data.completed || 0,
          loading: false
        });
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      setStats(prev => ({ ...prev, loading: false }));
    }

    try {
      // Fetch recommended work
      const workRes = await axios.get('/work/recommended');
      if (workRes.data.success) {
        setRecommendedWork(workRes.data.recommendations || []);
      }
    } catch (error) {
      console.error('Failed to fetch recommended work:', error);
    }

    try {
      // Fetch GD rooms
      const gdRes = await axios.get('/gd/open-rooms');
      if (gdRes.data.success) {
        setGdRooms(gdRes.data.rooms || []);
      }
    } catch (error) {
      console.error('Failed to fetch GD rooms:', error);
    }

    // Fetch internships for students
    if (user?.expertiseLevel === 'Beginner' || user?.expertiseLevel === 'Intermediate') {
      try {
        const internshipRes = await axios.get('/internships/student-recommended');
        if (internshipRes.data.success) {
          setInternships(internshipRes.data.internships || []);
        }
      } catch (error) {
        console.error('Failed to fetch internships:', error);
      }
    }
  };

  const handleWorkSearch = async (searchData) => {
    try {
      const response = await axios.get('/work/search', {
        params: searchData
      });
      if (response.data.success) {
        setRecommendedWork(response.data.results || []);
      }
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gradient-to-br dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-md border-b border-gray-200 dark:border-gray-700 transition-colors duration-300">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-lg flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">C</span>
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] bg-clip-text text-transparent">CollabSphere</h1>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <Link to="/dashboard" className="text-gray-700 dark:text-gray-300 hover:text-[#6366F1] dark:hover:text-[#8B5CF6] font-medium transition-colors">Dashboard</Link>
              <Link to="/messages" className="text-gray-700 dark:text-gray-300 hover:text-[#6366F1] dark:hover:text-[#8B5CF6] font-medium transition-colors">Messages</Link>
              <Link to="/notifications" className="text-gray-700 dark:text-gray-300 hover:text-[#6366F1] dark:hover:text-[#8B5CF6] font-medium transition-colors">Notifications</Link>
              <Link to="/settings" className="text-gray-700 dark:text-gray-300 hover:text-[#6366F1] dark:hover:text-[#8B5CF6] font-medium transition-colors">Settings</Link>
            </nav>
            <div className="flex items-center gap-4">
              <NotificationDropdown />
              <ThemeToggle />
              <button onClick={logout} className="btn-primary text-sm py-2 px-4">
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-8">Expert Dashboard</h2>

          {/* Profile Section */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <ProfileSection />
              <Link to="/profile/edit">
                <button className="btn-secondary">
                  ✏️ Edit Profile
                </button>
              </Link>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <StatCard
              title="Total Projects"
              value={stats.totalProjects}
              icon="📊"
              gradient="bg-gradient-to-br from-[#6366F1] to-[#8B5CF6]"
              loading={stats.loading}
            />
            <StatCard
              title="Active Projects"
              value={stats.activeProjects}
              icon="⚡"
              gradient="bg-gradient-to-br from-[#3B82F6] to-[#06B6D4]"
              loading={stats.loading}
            />
            <StatCard
              title="Completed Projects"
              value={stats.completedProjects}
              icon="✓"
              gradient="bg-gradient-to-br from-[#10B981] to-[#059669]"
              loading={stats.loading}
            />
          </div>

          {/* Universal Search */}
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Search Network</h3>
            <UniversalSearch userRole="expert" />
          </div>

          {/* Job Search and Recommendations */}
          <div className="mb-8">
            <ExpertJobSearch />
          </div>

          {/* Recommended Profiles */}
          <div className="mb-8">
            <RecommendedProfiles userRole={user?.role} />
          </div>

          {/* Recommended Work */}
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Recommended Work</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {recommendedWork.length > 0 ? (
                recommendedWork.map((work, idx) => (
                  <div key={idx} className="card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:scale-105 transition-transform duration-300">
                    <h4 className="text-lg font-bold text-gray-800 dark:text-white mb-2">{work.title}</h4>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">{work.description}</p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {work.skills?.map((skill, i) => (
                        <span key={i} className="px-2 py-1 bg-[#6366F1] text-white text-xs rounded-full">{skill}</span>
                      ))}
                    </div>
                    <button className="btn-primary w-full text-sm">Apply Now</button>
                  </div>
                ))
              ) : (
                <div className="col-span-2 text-center py-8 text-gray-500 dark:text-gray-400">
                  No recommended work available. Update your profile for better matches.
                </div>
              )}
            </div>
          </div>

          {/* Open GD Rooms */}
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Open Group Discussions</h3>
            <div className="grid md:grid-cols-3 gap-4">
              {gdRooms.length > 0 ? (
                gdRooms.map((room, idx) => (
                  <div key={idx} className="card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:scale-105 transition-transform duration-300">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-[#F59E0B] to-[#FBBF24] rounded-full flex items-center justify-center text-white font-bold">
                        {room.participants || 0}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800 dark:text-white">{room.topic}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{room.category}</p>
                      </div>
                    </div>
                    <button className="btn-secondary w-full text-sm">Join Discussion</button>
                  </div>
                ))
              ) : (
                <div className="col-span-3 text-center py-8 text-gray-500 dark:text-gray-400">
                  No active group discussions available.
                </div>
              )}
            </div>
          </div>

          {/* Internship Offers (for students) */}
          {internships.length > 0 && (
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Internship Opportunities</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {internships.map((internship, idx) => (
                  <div key={idx} className="card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:scale-105 transition-transform duration-300">
                    <h4 className="text-lg font-bold text-gray-800 dark:text-white mb-2">{internship.title}</h4>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">{internship.company}</p>
                    <p className="text-gray-500 dark:text-gray-500 text-sm mb-3">{internship.duration} | {internship.location}</p>
                    <button className="btn-accent w-full text-sm">Apply</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Volunteer Collaboration */}
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Volunteer Projects</h3>
            <div className="card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-center py-8">
              <p className="text-gray-500 dark:text-gray-400">
                Skill-based volunteer projects coming soon. Check back later!
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default ExpertDashboard;
