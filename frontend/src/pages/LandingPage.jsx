import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import ThemeToggle from '../components/ThemeToggle';
import axios from '../api/axios';

function LandingPage() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    projectsLaunched: 0,
    fundingRaised: 0,
    recentSignups: 0,
    loading: true
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/stats');
      if (response.data.success) {
        setStats({
          totalUsers: response.data.stats.totalUsers,
          projectsLaunched: response.data.stats.projectsLaunched,
          fundingRaised: response.data.stats.fundingRaised,
          recentSignups: response.data.stats.recentSignups,
          loading: false
        });
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      setStats(prev => ({ ...prev, loading: false }));
    }
  };

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return `$${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F4F7FA] to-white dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-md backdrop-blur-sm bg-opacity-95 dark:bg-opacity-95 transition-colors duration-300">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-lg flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">C</span>
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] bg-clip-text text-transparent">CollabSphere</h1>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-16">
        <div className="max-w-6xl mx-auto">
          {/* About Us Card */}
          <div className="card mb-12 text-center max-w-4xl mx-auto bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 transition-colors duration-300">
            <h2 className="text-4xl font-bold bg-gradient-to-r from-[#6366F1] via-[#8B5CF6] to-[#06B6D4] bg-clip-text text-transparent mb-6">
              About CollabSphere
            </h2>
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed mb-8">
              CollabSphere is a revolutionary platform that connects industry experts, students, 
              freelancers, startups, organizations, and venture capitalists in one collaborative ecosystem. 
              We facilitate meaningful connections, knowledge sharing, and investment opportunities 
              to drive innovation and growth.
            </p>
            <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-2 hover:scale-110 transition-transform duration-300">
                <span className="text-3xl animate-bounce">🤝</span>
                <span className="font-medium">Collaborative Network</span>
              </div>
              <div className="flex items-center gap-2 hover:scale-110 transition-transform duration-300">
                <span className="text-3xl animate-bounce" style={{animationDelay: '0.1s'}}>💡</span>
                <span className="font-medium">Innovation Hub</span>
              </div>
              <div className="flex items-center gap-2 hover:scale-110 transition-transform duration-300">
                <span className="text-3xl animate-bounce" style={{animationDelay: '0.2s'}}>🚀</span>
                <span className="font-medium">Growth Accelerator</span>
              </div>
            </div>
          </div>

          {/* Real-Time Stats Section */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="card text-center bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white border-none hover:scale-105 transition-transform duration-300 shadow-xl">
              {stats.loading ? (
                <div className="animate-pulse">
                  <div className="h-10 bg-white/20 rounded mb-2"></div>
                  <div className="h-4 bg-white/20 rounded w-24 mx-auto"></div>
                </div>
              ) : (
                <>
                  <div className="text-4xl font-bold mb-2">
                    {stats.totalUsers > 0 ? formatNumber(stats.totalUsers) : '0'}
                    {stats.totalUsers > 0 && '+'}
                  </div>
                  <div className="text-sm opacity-90">Active Users</div>
                  {stats.recentSignups > 0 && (
                    <div className="text-xs mt-2 opacity-75">
                      +{stats.recentSignups} this week
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="card text-center bg-gradient-to-br from-[#3B82F6] to-[#06B6D4] text-white border-none hover:scale-105 transition-transform duration-300 shadow-xl">
              {stats.loading ? (
                <div className="animate-pulse">
                  <div className="h-10 bg-white/20 rounded mb-2"></div>
                  <div className="h-4 bg-white/20 rounded w-24 mx-auto"></div>
                </div>
              ) : (
                <>
                  <div className="text-4xl font-bold mb-2">
                    {stats.projectsLaunched > 0 ? stats.projectsLaunched : '0'}
                    {stats.projectsLaunched > 0 && '+'}
                  </div>
                  <div className="text-sm opacity-90">Projects Launched</div>
                </>
              )}
            </div>
            <div className="card text-center bg-gradient-to-br from-[#F59E0B] to-[#FBBF24] text-white border-none hover:scale-105 transition-transform duration-300 shadow-xl">
              {stats.loading ? (
                <div className="animate-pulse">
                  <div className="h-10 bg-black/20 rounded mb-2"></div>
                  <div className="h-4 bg-black/20 rounded w-24 mx-auto"></div>
                </div>
              ) : (
                <>
                  <div className="text-4xl font-bold mb-2">
                    {stats.fundingRaised > 0 ? formatNumber(stats.fundingRaised) : '$0'}
                    {stats.fundingRaised > 0 && '+'}
                  </div>
                  <div className="text-sm opacity-90">Funding Raised</div>
                </>
              )}
            </div>
          </div>

          {/* Login and Signup Cards */}
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Login Card */}
            <div className="card hover:shadow-2xl hover:scale-105 transition-all duration-300 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg hover:rotate-12 transition-transform duration-300">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Login</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Already have an account? Sign in to continue your journey.
                </p>
              </div>
              <Link to="/login">
                <button className="btn-primary w-full hover:scale-105 transition-transform duration-300">
                  Login to Your Account
                </button>
              </Link>
            </div>

            {/* Signup Card */}
            <div className="card hover:shadow-2xl hover:scale-105 transition-all duration-300 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-[#F59E0B] to-[#FBBF24] rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg hover:rotate-12 transition-transform duration-300">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Sign Up</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  New to CollabSphere? Create an account to get started.
                </p>
              </div>
              <Link to="/signup">
                <button className="btn-accent w-full hover:scale-105 transition-transform duration-300">
                  Create New Account
                </button>
              </Link>
            </div>
          </div>

          {/* Features Section */}
          <div className="mt-16 grid md:grid-cols-3 gap-6">
            <div className="text-center p-6 card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:scale-105 transition-transform duration-300">
              <div className="text-5xl mb-4 hover:scale-125 transition-transform duration-300">👨‍💼</div>
              <h4 className="font-semibold text-gray-800 dark:text-white mb-2">For Professionals</h4>
              <p className="text-gray-600 dark:text-gray-400 text-sm">Connect with opportunities and showcase your expertise</p>
            </div>
            <div className="text-center p-6 card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:scale-105 transition-transform duration-300">
              <div className="text-5xl mb-4 hover:scale-125 transition-transform duration-300">🏢</div>
              <h4 className="font-semibold text-gray-800 dark:text-white mb-2">For Organizations</h4>
              <p className="text-gray-600 dark:text-gray-400 text-sm">Find talent and collaborate on innovative projects</p>
            </div>
            <div className="text-center p-6 card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:scale-105 transition-transform duration-300">
              <div className="text-5xl mb-4 hover:scale-125 transition-transform duration-300">💼</div>
              <h4 className="font-semibold text-gray-800 dark:text-white mb-2">For Investors</h4>
              <p className="text-gray-600 dark:text-gray-400 text-sm">Discover promising startups and investment opportunities</p>
            </div>
          </div>

          {/* CTA Section */}
          <div className="mt-16 card text-center bg-gradient-to-r from-[#6366F1] via-[#8B5CF6] to-[#06B6D4] text-white border-none max-w-3xl mx-auto shadow-2xl">
            <h3 className="text-3xl font-bold mb-4">Ready to Transform Your Network?</h3>
            <p className="text-lg mb-6 opacity-90">Join thousands of professionals, startups, and investors already collaborating on CollabSphere.</p>
            <Link to="/signup">
              <button className="bg-white text-[#6366F1] px-8 py-3 rounded-[14px] font-semibold hover:scale-105 transition-transform duration-300 shadow-lg">
                Get Started Today
              </button>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 mt-16 py-10 border-t border-gray-200 dark:border-gray-700 transition-colors duration-300">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <h5 className="font-bold text-gray-800 dark:text-white mb-3">Platform</h5>
              <ul className="space-y-2 text-gray-600 dark:text-gray-400 text-sm">
                <li><Link to="/login" className="hover:text-[#6366F1] dark:hover:text-[#8B5CF6] transition-colors">Login</Link></li>
                <li><Link to="/signup" className="hover:text-[#6366F1] dark:hover:text-[#8B5CF6] transition-colors">Sign Up</Link></li>
                <li><Link to="/components" className="hover:text-[#6366F1] dark:hover:text-[#8B5CF6] transition-colors">Components</Link></li>
              </ul>
            </div>
            <div>
              <h5 className="font-bold text-gray-800 dark:text-white mb-3">Resources</h5>
              <ul className="space-y-2 text-gray-600 dark:text-gray-400 text-sm">
                <li><a href="#" className="hover:text-[#6366F1] dark:hover:text-[#8B5CF6] transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-[#6366F1] dark:hover:text-[#8B5CF6] transition-colors">API Reference</a></li>
                <li><a href="#" className="hover:text-[#6366F1] dark:hover:text-[#8B5CF6] transition-colors">Support</a></li>
              </ul>
            </div>
            <div>
              <h5 className="font-bold text-gray-800 dark:text-white mb-3">Company</h5>
              <ul className="space-y-2 text-gray-600 dark:text-gray-400 text-sm">
                <li><a href="#" className="hover:text-[#6366F1] dark:hover:text-[#8B5CF6] transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-[#6366F1] dark:hover:text-[#8B5CF6] transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-[#6366F1] dark:hover:text-[#8B5CF6] transition-colors">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="text-center pt-8 border-t border-gray-200 dark:border-gray-700">
            <p className="text-gray-600 dark:text-gray-400">&copy; 2025 CollabSphere. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
