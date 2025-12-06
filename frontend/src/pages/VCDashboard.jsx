import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';
import ProfileSection from '../components/ProfileSection';
import StatCard from '../components/StatCard';
import NotificationDropdown from '../components/NotificationDropdown';
import VCStartupSearch from '../components/VCStartupSearch';
import RecommendedProfiles from '../components/RecommendedProfiles';
import LatestFundings from '../components/LatestFundings';
import UniversalSearch from '../components/UniversalSearch';
import axios from '../api/axios';

function VCDashboard() {
  const { user, logout } = useAuth();
  const [investmentStats, setInvestmentStats] = useState({
    totalInvested: 0,
    activeInvestments: 0,
    portfolioStartups: 0,
    loading: true
  });
  const [recommendedStartups, setRecommendedStartups] = useState([]);
  const [startupPerformance, setStartupPerformance] = useState([]);
  const [showFundingModal, setShowFundingModal] = useState(false);
  const [fundingData, setFundingData] = useState({
    startupId: '',
    amount: '',
    terms: '',
    note: ''
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch investment overview
      const investRes = await axios.get('/investments/overview');
      if (investRes.data.success) {
        setInvestmentStats({
          totalInvested: investRes.data.totalInvested || 0,
          activeInvestments: investRes.data.activeInvestments || 0,
          portfolioStartups: investRes.data.portfolioStartups || 0,
          loading: false
        });
      }
    } catch (error) {
      console.error('Failed to fetch investment data:', error);
      setInvestmentStats(prev => ({ ...prev, loading: false }));
    }

    try {
      // Fetch recommended startups
      const startupRes = await axios.get('/startups/recommended');
      if (startupRes.data.success) {
        setRecommendedStartups(startupRes.data.recommendations || []);
      }
    } catch (error) {
      console.error('Failed to fetch recommended startups:', error);
    }

    try {
      // Fetch startup performance
      const perfRes = await axios.get('/startups/performance');
      if (perfRes.data.success) {
        setStartupPerformance(perfRes.data.performance || []);
      }
    } catch (error) {
      console.error('Failed to fetch startup performance:', error);
    }
  };

  const handleStartupSearch = async (searchData) => {
    try {
      const response = await axios.get('/startups/search', {
        params: searchData
      });
      console.log('Search results:', response.data);
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  const handleSendFunding = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/funding/send-payment', fundingData);
      if (response.data.success) {
        alert('Funding payment sent successfully!');
        setShowFundingModal(false);
        setFundingData({ startupId: '', amount: '', terms: '', note: '' });
        fetchDashboardData(); // Refresh stats
      }
    } catch (error) {
      console.error('Failed to send funding:', error);
      alert('Failed to send funding. Please try again.');
    }
  };

  const formatCurrency = (amount) => {
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(1)}K`;
    return `$${amount}`;
  };

  const getPerformanceColor = (score) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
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
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-8">VC Dashboard</h2>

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

          {/* Investment Stats */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <StatCard
              title="Total Invested"
              value={formatCurrency(investmentStats.totalInvested)}
              icon="💼"
              gradient="bg-gradient-to-br from-[#6366F1] to-[#8B5CF6]"
              loading={investmentStats.loading}
            />
            <StatCard
              title="Active Investments"
              value={investmentStats.activeInvestments}
              icon="📊"
              gradient="bg-gradient-to-br from-[#3B82F6] to-[#06B6D4]"
              loading={investmentStats.loading}
            />
            <StatCard
              title="Portfolio Startups"
              value={investmentStats.portfolioStartups}
              icon="🚀"
              gradient="bg-gradient-to-br from-[#10B981] to-[#059669]"
              loading={investmentStats.loading}
            />
          </div>

          {/* Latest Fundings Approved */}
          <div className="mb-8">
            <LatestFundings />
          </div>

          {/* Universal Search */}
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Search Network</h3>
            <UniversalSearch userRole="vc" />
          </div>

          {/* Search Startups and Pitch Requests */}
          <div className="mb-8">
            <VCStartupSearch />
          </div>

          {/* Recommended Profiles */}
          <div className="mb-8">
            <RecommendedProfiles userRole={user?.role} />
          </div>

          {/* Recommended Startups */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold text-gray-800 dark:text-white">Recommended Startups</h3>
              <button
                onClick={() => setShowFundingModal(true)}
                className="btn-primary px-6"
              >
                Send Funding
              </button>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendedStartups.length > 0 ? (
                recommendedStartups.map((startup, idx) => (
                  <div key={idx} className="card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:scale-105 transition-transform duration-300">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-[#F59E0B] to-[#FBBF24] rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {startup.name?.[0]}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800 dark:text-white">{startup.name}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{startup.industry}</p>
                      </div>
                    </div>
                    <div className="mb-3">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        <strong>Stage:</strong> {startup.stage}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        <strong>Seeking:</strong> {formatCurrency(startup.fundingTarget)}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{startup.description}</p>
                    </div>
                    <button className="btn-secondary w-full text-sm">View Details</button>
                  </div>
                ))
              ) : (
                <div className="col-span-3 text-center py-8 text-gray-500 dark:text-gray-400">
                  No recommended startups available. Complete your profile for better matches.
                </div>
              )}
            </div>
          </div>

          {/* Startup Performance View */}
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Portfolio Performance</h3>
            <div className="grid gap-4">
              {startupPerformance.length > 0 ? (
                startupPerformance.map((startup, idx) => (
                  <div key={idx} className="card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-bold text-lg text-gray-800 dark:text-white">{startup.name}</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{startup.industry}</p>
                      </div>
                      <div className="text-right">
                        <p className={`text-2xl font-bold ${getPerformanceColor(startup.performanceScore)}`}>
                          {startup.performanceScore}/100
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Performance Score</p>
                      </div>
                    </div>
                    <div className="grid md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Revenue Growth</p>
                        <p className="text-lg font-semibold text-gray-800 dark:text-white">{startup.revenueGrowth}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">User Growth</p>
                        <p className="text-lg font-semibold text-gray-800 dark:text-white">{startup.userGrowth}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Burn Rate</p>
                        <p className="text-lg font-semibold text-gray-800 dark:text-white">{formatCurrency(startup.burnRate)}/mo</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Runway</p>
                        <p className="text-lg font-semibold text-gray-800 dark:text-white">{startup.runway} mo</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="btn-secondary flex-1 text-sm">View Full Report</button>
                      <button className="btn-primary flex-1 text-sm">Schedule Meeting</button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No portfolio startups yet. Start investing to track performance.
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Funding Modal */}
      {showFundingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-[20px] p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Send Funding Payment</h3>
            <form onSubmit={handleSendFunding}>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Startup ID
                </label>
                <input
                  type="text"
                  value={fundingData.startupId}
                  onChange={(e) => setFundingData({ ...fundingData, startupId: e.target.value })}
                  placeholder="Enter startup ID"
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Funding Amount ($)
                </label>
                <input
                  type="number"
                  value={fundingData.amount}
                  onChange={(e) => setFundingData({ ...fundingData, amount: e.target.value })}
                  placeholder="500000"
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Terms & Conditions
                </label>
                <textarea
                  value={fundingData.terms}
                  onChange={(e) => setFundingData({ ...fundingData, terms: e.target.value })}
                  placeholder="Investment terms, equity stake, milestones..."
                  required
                  rows="3"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                ></textarea>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Additional Notes (Optional)
                </label>
                <textarea
                  value={fundingData.note}
                  onChange={(e) => setFundingData({ ...fundingData, note: e.target.value })}
                  placeholder="Any additional information..."
                  rows="2"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                ></textarea>
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn-primary flex-1">
                  Send Funding
                </button>
                <button
                  type="button"
                  onClick={() => setShowFundingModal(false)}
                  className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-[10px] hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default VCDashboard;
