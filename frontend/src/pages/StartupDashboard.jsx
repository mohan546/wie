import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';
import ProfileSection from '../components/ProfileSection';
// StatCard removed from startup dashboard as per request
import NotificationDropdown from '../components/NotificationDropdown';
// StartupSearch removed per request
import AllVCs from '../components/AllVCs';
import axios from '../api/axios';
import toast from '../utils/toast';

function StartupDashboard() {
  const { user, logout } = useAuth();
  const [fundingStats, setFundingStats] = useState({
    totalFundRaised: 0,
    rounds: 0,
    investors: 0,
    loading: true
  });
  const [recommendedVCs, setRecommendedVCs] = useState([]);
  const [searchedExperts, setSearchedExperts] = useState([]);
  const [recommendedExperts, setRecommendedExperts] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [lastSearch, setLastSearch] = useState({});
  const [hasSearched, setHasSearched] = useState(false);
  const [showPitchModal, setShowPitchModal] = useState(false);
  const [showVCsSection, setShowVCsSection] = useState(false);
  const [pitchData, setPitchData] = useState({
    pitchDeckURL: '',
    amountRequested: '',
    briefDescription: ''
  });

  // GD Room state
  const [gdRooms, setGdRooms] = useState([]);
  const [showCreateGDModal, setShowCreateGDModal] = useState(false);
  const [newGDRoom, setNewGDRoom] = useState({
    topic: '',
    description: '',
    maxParticipants: 10,
    scheduledTime: ''
  });

  const handleExpertSearch = useCallback(async (searchData) => {
    setIsSearching(true);
    setHasSearched(true);
    try {
      const response = await axios.get('/users/search-experts', {
        params: searchData
      });
      console.log('Search results:', response.data);
      if (response.data.success) {
        const experts = response.data.experts || [];
        setSearchedExperts(experts);
        setLastSearch(searchData || {});

        // Calculate and set recommended experts based on match
        const recommended = calculateRecommendedExperts(experts);
        setRecommendedExperts(recommended);
      }
    } catch (error) {
      console.error('Search failed:', error);
      setSearchedExperts([]);
      setRecommendedExperts([]);
    } finally {
      setIsSearching(false);
    }
  }, [user]);

  // Calculate match percentage between startup and expert
  const calculateMatchScore = useCallback((expert) => {
    if (!user) return 0;

    let score = 0;
    let totalFactors = 0;

    // Derive required skills from last search (if provided)
    const requiredSkills = Array.isArray(lastSearch?.skills)
      ? lastSearch.skills
      : lastSearch?.skills
        ? [lastSearch.skills]
        : [];

    // Check domain match
    if (user.domains && user.domains.length > 0 && expert.domains && expert.domains.length > 0) {
      const domainMatches = user.domains.filter(d => expert.domains.includes(d)).length;
      const domainScore = (domainMatches / Math.max(user.domains.length, expert.domains.length)) * 100;
      score += domainScore;
      totalFactors++;
    }

    // Check industry match
    if (user.industryRelated && expert.industryType) {
      if (user.industryRelated === expert.industryType) {
        score += 100;
        totalFactors++;
      }
    }

    // Skills match: if user searched with specific skills, prioritize overlaps
    if (expert.skills && expert.skills.length > 0) {
      if (requiredSkills.length > 0) {
        const overlap = expert.skills.filter(s => requiredSkills.includes(s)).length;
        if (overlap > 0) {
          const skillMatchScore = (overlap / requiredSkills.length) * 100;
          score += skillMatchScore; // full weight when explicit skills provided
          totalFactors++;
        } else {
          // If no overlap and skills were explicitly requested, penalize slightly
          score += 0;
          totalFactors++;
        }
      } else {
        // No explicit skills requested: give small bonus for diverse skillset
        const diversityScore = Math.min((expert.skills.length / 5) * 100, 100);
        score += diversityScore * 0.5;
        totalFactors += 0.5;
      }
    }

    // Check expertise level preference
    if (expert.expertiseLevel) {
      if (expert.expertiseLevel === 'expert' || expert.expertiseLevel === 'professional') {
        score += 100;
        totalFactors++;
      } else if (expert.expertiseLevel === 'student') {
        score += 50;
        totalFactors++;
      }
    }

    return totalFactors > 0 ? Math.round(score / totalFactors) : 0;
  }, [user, lastSearch]);

  // Get recommended experts (all near matches)
  const calculateRecommendedExperts = useCallback((experts) => {
    const requiredSkills = Array.isArray(lastSearch?.skills)
      ? lastSearch.skills
      : lastSearch?.skills
        ? [lastSearch.skills]
        : [];

    const expertsWithScores = experts.map(expert => ({
      ...expert,
      matchScore: calculateMatchScore(expert)
    }));

    // If skills were specified in search, only include experts with at least one matching skill
    const filteredBySkills = requiredSkills.length > 0
      ? expertsWithScores.filter(expert => Array.isArray(expert.skills) && expert.skills.some(s => requiredSkills.includes(s)))
      : expertsWithScores;

    // Dynamic threshold: lower when explicit skills are provided ("nearly matches")
    const threshold = requiredSkills.length > 0 ? 30 : 40;

    // Sort by match score and return all matches above threshold
    return filteredBySkills
      .filter(expert => expert.matchScore >= threshold)
      .sort((a, b) => b.matchScore - a.matchScore)
      ;
  }, [calculateMatchScore, lastSearch]);

  useEffect(() => {
    fetchDashboardData();
    // Don't auto-search on load - wait for user action
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch funding overview
      const fundingRes = await axios.get('/funding/my-funding');
      if (fundingRes.data.success) {
        setFundingStats({
          totalFundRaised: fundingRes.data.totalFundRaised || 0,
          rounds: fundingRes.data.rounds || 0,
          investors: fundingRes.data.investors || 0,
          loading: false
        });
      }
    } catch (error) {
      console.error('Failed to fetch funding data:', error);
      setFundingStats(prev => ({ ...prev, loading: false }));
    }

    try {
      // Fetch recommended VCs
      const vcRes = await axios.get('/vc/recommended');
      if (vcRes.data.success) {
        setRecommendedVCs(vcRes.data.recommendations || []);
      }
    } catch (error) {
      console.error('Failed to fetch recommended VCs:', error);
    }

    try {
      // Fetch GD rooms hosted by this startup or open rooms
      const gdRes = await axios.get('/gd/open-rooms');
      if (gdRes.data.success) {
        setGdRooms(gdRes.data.rooms || []);
      }
    } catch (error) {
      console.error('Failed to fetch GD rooms:', error);
    }
  };

  // Create a new GD room
  const handleCreateGDRoom = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/gd/create', newGDRoom);
      if (response.data.success) {
        toast.success('Group Discussion created successfully! 🎉');
        setShowCreateGDModal(false);
        setNewGDRoom({ topic: '', description: '', maxParticipants: 10, scheduledTime: '' });
        // Refresh GD rooms
        const gdRes = await axios.get('/gd/open-rooms');
        if (gdRes.data.success) {
          setGdRooms(gdRes.data.rooms || []);
        }
      }
    } catch (error) {
      console.error('Failed to create GD room:', error);
      toast.error('Failed to create Group Discussion. Please try again.');
    }
  };

  // Delete a GD room
  const handleDeleteGDRoom = async (roomId) => {
    if (!window.confirm('Are you sure you want to delete this discussion? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await axios.delete(`/gd/${roomId}`);
      if (response.data.success) {
        toast.success('Group Discussion deleted successfully!');
        setGdRooms(gdRooms.filter(room => room._id !== roomId));
      }
    } catch (error) {
      console.error('Failed to delete GD room:', error);
      toast.error(error.response?.data?.message || 'Failed to delete Group Discussion.');
    }
  };

  const handleSendPitch = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/vc/send-pitch', pitchData);
      if (response.data.success) {
        toast.success('Pitch sent successfully! 🚀');
        setShowPitchModal(false);
        setPitchData({ pitchDeckURL: '', amountRequested: '', briefDescription: '' });
      }
    } catch (error) {
      console.error('Failed to send pitch:', error);
      toast.error('Failed to send pitch. Please try again.');
    }
  };

  const formatCurrency = (amount) => {
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(1)}K`;
    return `$${amount}`;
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
              <Link to="/offer-work" className="text-gray-700 dark:text-gray-300 hover:text-[#6366F1] dark:hover:text-[#8B5CF6] font-medium transition-colors">Offer Work</Link>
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
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-8">Startup Dashboard</h2>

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

          {/* Funding stats removed from Startup dashboard */}

          {/* Search for VCs Button */}
          <div className="mb-8">
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-gray-800 dark:to-gray-800 rounded-xl p-8 border border-indigo-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                    Find Venture Capitalists
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Discover and connect with investors for your startup
                  </p>
                </div>
                <button
                  onClick={() => setShowVCsSection(!showVCsSection)}
                  className="px-8 py-4 bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white rounded-lg font-semibold text-lg hover:from-[#4F46E5] hover:to-[#7C3AED] transition-all shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center gap-3"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  {showVCsSection ? 'Hide VCs' : 'Search for VCs'}
                </button>
              </div>
            </div>
          </div>

          {/* Search Job Seekers removed */}

          {/* Explore Venture Capitalists */}
          {showVCsSection && (
            <div className="mb-8">
              <AllVCs />
            </div>
          )}

          {/* Recommended Experts - Skills/Domain Based Matches */}
          {!isSearching && hasSearched && recommendedExperts.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
                    🎯 Recommended Experts ({recommendedExperts.length})
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {Array.isArray(lastSearch?.skills) || lastSearch?.skills ? 'Based on your searched skills' : 'Based on your domains and industry'}
                  </p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recommendedExperts.map((expert) => {
                  const matchScore = expert.matchScore || 0;
                  const getMatchColor = (score) => {
                    if (score >= 80) return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30';
                    if (score >= 60) return 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30';
                    return 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30';
                  };

                  return (
                    <div key={expert._id} className="card bg-gradient-to-br from-white to-blue-50 dark:from-gray-800 dark:to-gray-800/50 border-2 border-[#6366F1] dark:border-[#8B5CF6] hover:scale-105 transition-transform duration-300 relative">
                      {/* Match Score Badge */}
                      <div className="absolute top-3 right-3">
                        <div className={`px-3 py-1 rounded-full text-xs font-bold ${getMatchColor(matchScore)}`}>
                          {matchScore}% Match
                        </div>
                      </div>

                      {/* Expert Header */}
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-14 h-14 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                          {expert.username?.[0]?.toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-800 dark:text-white text-lg">{expert.username}</h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{expert.email}</p>
                        </div>
                      </div>

                      {/* Expert Details */}
                      <div className="space-y-3 mb-4">
                        {expert.industryType && (
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Industry</p>
                            <p className="text-sm font-semibold text-gray-800 dark:text-white">{expert.industryType}</p>
                          </div>
                        )}

                        {expert.expertiseLevel && (
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Expertise Level</p>
                            <span className="inline-block px-3 py-1 bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white text-xs rounded-full font-semibold capitalize">
                              {expert.expertiseLevel}
                            </span>
                          </div>
                        )}

                        {expert.domains && expert.domains.length > 0 && (
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Matching Domains</p>
                            <div className="flex flex-wrap gap-1">
                              {expert.domains.slice(0, 3).map((domain, idx) => {
                                const isMatch = user?.domains?.includes(domain);
                                return (
                                  <span key={idx} className={`px-2 py-1 text-xs rounded-md font-semibold ${isMatch
                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 ring-2 ring-green-500'
                                    : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                                    }`}>
                                    {domain} {isMatch && '✓'}
                                  </span>
                                );
                              })}
                              {expert.domains.length > 3 && (
                                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs rounded-md">
                                  +{expert.domains.length - 3}
                                </span>
                              )}
                            </div>
                          </div>
                        )}

                        {expert.skills && expert.skills.length > 0 && (
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Top Skills</p>
                            <div className="flex flex-wrap gap-1">
                              {expert.skills.slice(0, 4).map((skill, idx) => (
                                <span key={idx} className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs rounded-md">
                                  {skill}
                                </span>
                              ))}
                              {expert.skills.length > 4 && (
                                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs rounded-md">
                                  +{expert.skills.length - 4}
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2">
                        <button className="btn-primary flex-1 text-sm py-2">
                          View Profile
                        </button>
                        <button className="btn-secondary flex-1 text-sm py-2">
                          Contact
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Search Results - Expert Profiles */}
          {isSearching && (
            <div className="mb-8 text-center py-8">
              <div className="w-16 h-16 border-4 border-[#6366F1] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600 dark:text-gray-400">Searching for experts...</p>
            </div>
          )}

          {!isSearching && hasSearched && searchedExperts.length > 0 && (
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                Search Results ({searchedExperts.length} {searchedExperts.length === 1 ? 'expert' : 'experts'} found)
              </h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {searchedExperts.map((expert) => (
                  <div key={expert._id} className="card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:scale-105 transition-transform duration-300">
                    {/* Expert Header */}
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-full flex items-center justify-center text-white font-bold text-xl">
                        {expert.username?.[0]?.toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-800 dark:text-white text-lg">{expert.username}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{expert.email}</p>
                      </div>
                    </div>

                    {/* Expert Details */}
                    <div className="space-y-3 mb-4">
                      {expert.industryType && (
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Industry</p>
                          <p className="text-sm font-semibold text-gray-800 dark:text-white">{expert.industryType}</p>
                        </div>
                      )}

                      {expert.expertiseLevel && (
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Expertise Level</p>
                          <span className="inline-block px-3 py-1 bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white text-xs rounded-full font-semibold capitalize">
                            {expert.expertiseLevel}
                          </span>
                        </div>
                      )}

                      {expert.domains && expert.domains.length > 0 && (
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Domains</p>
                          <div className="flex flex-wrap gap-1">
                            {expert.domains.slice(0, 3).map((domain, idx) => (
                              <span key={idx} className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs rounded-md">
                                {domain}
                              </span>
                            ))}
                            {expert.domains.length > 3 && (
                              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs rounded-md">
                                +{expert.domains.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {expert.skills && expert.skills.length > 0 && (
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Skills</p>
                          <div className="flex flex-wrap gap-1">
                            {expert.skills.slice(0, 4).map((skill, idx) => (
                              <span key={idx} className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs rounded-md">
                                {skill}
                              </span>
                            ))}
                            {expert.skills.length > 4 && (
                              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs rounded-md">
                                +{expert.skills.length - 4} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {expert.tools && expert.tools.length > 0 && (
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Tools</p>
                          <div className="flex flex-wrap gap-1">
                            {expert.tools.slice(0, 3).map((tool, idx) => (
                              <span key={idx} className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs rounded-md">
                                {tool}
                              </span>
                            ))}
                            {expert.tools.length > 3 && (
                              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs rounded-md">
                                +{expert.tools.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <button className="btn-primary flex-1 text-sm py-2">
                        View Profile
                      </button>
                      <button className="btn-secondary flex-1 text-sm py-2">
                        Contact
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isSearching && hasSearched && searchedExperts.length === 0 && (
            <div className="mb-8 text-center py-8 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-gray-600 dark:text-gray-400 text-lg font-semibold mb-2">No experts found</p>
              <p className="text-gray-500 dark:text-gray-500 text-sm">Try searching with different filters or keywords</p>
            </div>
          )}

          {/* Recommended VCs */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold text-gray-800 dark:text-white">Recommended Venture Capitalists</h3>
              <button
                onClick={() => setShowPitchModal(true)}
                className="btn-primary px-6"
              >
                Send Pitch
              </button>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendedVCs.length > 0 ? (
                recommendedVCs.map((vc, idx) => (
                  <div key={idx} className="card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:scale-105 transition-transform duration-300">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {vc.name?.[0]}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800 dark:text-white">{vc.name}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{vc.firm}</p>
                      </div>
                    </div>
                    <div className="mb-3">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        <strong>Focus:</strong> {vc.sectors?.join(', ')}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        <strong>Experience:</strong> {vc.investmentExperience} years
                      </p>
                    </div>
                    <button className="btn-secondary w-full text-sm">View Profile</button>
                  </div>
                ))
              ) : (
                <div className="col-span-3 text-center py-8 text-gray-500 dark:text-gray-400">
                  No recommended VCs available. Complete your profile for better matches.
                </div>
              )}
            </div>
          </div>

          {/* Host Group Discussions */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold text-gray-800 dark:text-white">📹 Group Video Discussions</h3>
              <button
                onClick={() => setShowCreateGDModal(true)}
                className="btn-primary px-6 flex items-center gap-2"
              >
                <span className="text-lg">+</span> Host New Discussion
              </button>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {gdRooms.length > 0 ? (
                gdRooms.map((room) => (
                  <div key={room._id} className="card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:scale-105 transition-transform duration-300">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-[#F59E0B] to-[#FBBF24] rounded-full flex items-center justify-center text-white font-bold">
                        {room.participants?.length || 0}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800 dark:text-white">{room.topic}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {room.host?.username === user?.username ? '👑 You are hosting' : `Host: ${room.host?.username || 'Unknown'}`}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">{room.description}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                      📅 {room.scheduledTime ? new Date(room.scheduledTime).toLocaleString() : 'Open'}
                    </p>
                    <div className="flex gap-2">
                      <Link to={`/gd/${room._id}/video`} className="btn-accent flex-1 text-sm text-center flex items-center justify-center gap-1">
                        📹 Join Video
                      </Link>
                      {room.host?._id === user?.id && (
                        <button
                          onClick={() => handleDeleteGDRoom(room._id)}
                          className="px-3 py-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors text-sm"
                          title="Delete Discussion"
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-3 text-center py-8 text-gray-500 dark:text-gray-400">
                  <p className="mb-4">No group discussions yet. Be the first to host one!</p>
                  <button
                    onClick={() => setShowCreateGDModal(true)}
                    className="btn-primary"
                  >
                    + Create Discussion
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Pitch Modal */}
      {showPitchModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-[20px] p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Send Pitch to VC</h3>
            <form onSubmit={handleSendPitch}>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Pitch Deck URL
                </label>
                <input
                  type="url"
                  value={pitchData.pitchDeckURL}
                  onChange={(e) => setPitchData({ ...pitchData, pitchDeckURL: e.target.value })}
                  placeholder="https://..."
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Amount Requested ($)
                </label>
                <input
                  type="number"
                  value={pitchData.amountRequested}
                  onChange={(e) => setPitchData({ ...pitchData, amountRequested: e.target.value })}
                  placeholder="500000"
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Brief Description
                </label>
                <textarea
                  value={pitchData.briefDescription}
                  onChange={(e) => setPitchData({ ...pitchData, briefDescription: e.target.value })}
                  placeholder="Describe your startup and funding needs..."
                  required
                  rows="4"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                ></textarea>
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn-primary flex-1">
                  Send Pitch
                </button>
                <button
                  type="button"
                  onClick={() => setShowPitchModal(false)}
                  className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-[10px] hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create GD Room Modal */}
      {showCreateGDModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-[20px] p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">📹 Host Group Discussion</h3>
            <form onSubmit={handleCreateGDRoom}>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Discussion Topic *
                </label>
                <input
                  type="text"
                  value={newGDRoom.topic}
                  onChange={(e) => setNewGDRoom({ ...newGDRoom, topic: e.target.value })}
                  placeholder="e.g., AI in Healthcare - Future Trends"
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Description *
                </label>
                <textarea
                  value={newGDRoom.description}
                  onChange={(e) => setNewGDRoom({ ...newGDRoom, description: e.target.value })}
                  placeholder="What will be discussed in this session?"
                  required
                  rows="3"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                ></textarea>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Max Participants
                  </label>
                  <input
                    type="number"
                    value={newGDRoom.maxParticipants}
                    onChange={(e) => setNewGDRoom({ ...newGDRoom, maxParticipants: parseInt(e.target.value) || 10 })}
                    min="2"
                    max="50"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Scheduled Time *
                  </label>
                  <input
                    type="datetime-local"
                    value={newGDRoom.scheduledTime}
                    onChange={(e) => setNewGDRoom({ ...newGDRoom, scheduledTime: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn-primary flex-1">
                  Create Discussion
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateGDModal(false)}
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

export default StartupDashboard;
