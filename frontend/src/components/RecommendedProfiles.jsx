import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const RecommendedProfiles = ({ userRole }) => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchRecommendations();
  }, [userRole]);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      let endpoint = '';

      // Determine endpoint based on user role
      if (userRole === 'expert' || userRole === 'student' || userRole === 'freelancer') {
        endpoint = '/recommendations/startups';
      } else if (userRole === 'startup') {
        // Fetch both experts and VCs for startups
        const [expertsRes, vcsRes] = await Promise.all([
          api.get('/recommendations/experts'),
          api.get('/recommendations/vcs')
        ]);

        const combinedRecommendations = [
          ...(expertsRes.data.data || []).map(r => ({ ...r, type: 'expert' })),
          ...(vcsRes.data.data || []).map(r => ({ ...r, type: 'vc' }))
        ].sort((a, b) => b.matchScore - a.matchScore).slice(0, 10);

        setRecommendations(combinedRecommendations);
        setLoading(false);
        return;
      } else if (userRole === 'vc') {
        endpoint = '/recommendations/startups';
      }

      const response = await api.get(endpoint);
      if (response.data.success) {
        setRecommendations(response.data.data);
      }
    } catch (error) {
      console.error('Fetch recommendations error:', error);
    } finally {
      setLoading(false);
    }
  };

  const contactUser = (userId) => {
    navigate(`/messages/${userId}`);
  };

  const viewProfile = (userId) => {
    // Navigate to profile page (implement when available)
    console.log('View profile:', userId);
  };

  const getMatchColor = (score) => {
    if (score >= 0.8) return 'text-green-600 dark:text-green-400';
    if (score >= 0.6) return 'text-blue-600 dark:text-blue-400';
    return 'text-yellow-600 dark:text-yellow-400';
  };

  const getMatchBadgeColor = (score) => {
    if (score >= 0.8) return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
    if (score >= 0.6) return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
    return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
  };

  const getProfileTypeIcon = (profile, type) => {
    if (type === 'vc' || profile.profile?.role === 'vc') return '💼';
    if (type === 'expert' || ['expert', 'student', 'freelancer'].includes(profile.profile?.role)) return '👨‍💻';
    return '🏢';
  };

  const renderSkillsOrDomains = (profile) => {
    const items = profile.profile?.skills || profile.profile?.domains || profile.profile?.investmentSectors || [];
    if (items.length === 0) return null;

    return (
      <div className="flex flex-wrap gap-2 mt-3">
        {items.slice(0, 5).map((item, idx) => (
          <span
            key={idx}
            className="px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded text-xs"
          >
            {item}
          </span>
        ))}
        {items.length > 5 && (
          <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded text-xs">
            +{items.length - 5} more
          </span>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mx-auto"></div>
        </div>
        <p className="text-gray-500 dark:text-gray-400 mt-4">Loading recommendations...</p>
      </div>
    );
  }

  if (recommendations.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center">
        <p className="text-gray-500 dark:text-gray-400">
          No recommendations available yet. Complete your profile to get better matches!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
          ✨ Recommended Profiles for You
        </h3>
        <button
          onClick={fetchRecommendations}
          className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
        >
          🔄 Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {recommendations.map((rec, index) => (
          <div
            key={rec.profile._id || index}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-5 hover:shadow-xl transition-shadow border-l-4 border-blue-500"
          >
            {/* Header with match score */}
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{getProfileTypeIcon(rec, rec.type)}</span>
                <div>
                  <h4 className="text-lg font-bold text-gray-900 dark:text-white">
                    {rec.profile.companyName || rec.profile.username}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {rec.profile.email}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className={`text-2xl font-bold ${getMatchColor(rec.matchScore)}`}>
                  {Math.round(rec.matchScore * 100)}%
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${getMatchBadgeColor(rec.matchScore)}`}>
                  Match
                </span>
              </div>
            </div>

            {/* Reason */}
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 min-h-[40px]">
              {rec.reason}
            </p>

            {/* Skills/Domains */}
            {renderSkillsOrDomains(rec)}

            {/* Additional info */}
            {rec.openWorkCount > 0 && (
              <div className="mt-3 text-xs text-green-600 dark:text-green-400 font-medium">
                🎯 {rec.openWorkCount} open position{rec.openWorkCount > 1 ? 's' : ''}
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => contactUser(rec.profile._id)}
                className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                💬 Message
              </button>
              <button
                onClick={() => viewProfile(rec.profile._id)}
                className="px-3 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm"
              >
                👁️
              </button>
            </div>

            {/* Role-specific actions */}
            {userRole === 'startup' && rec.type === 'vc' && (
              <button
                onClick={() => navigate('/startup-dashboard')}
                className="w-full mt-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
              >
                📊 Send Pitch
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Summary stats */}
      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 mt-6">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-700 dark:text-gray-300">
            💡 Showing top {recommendations.length} matches based on your profile
          </span>
          <span className="text-blue-600 dark:text-blue-400 font-medium">
            Avg Match: {Math.round((recommendations.reduce((sum, r) => sum + r.matchScore, 0) / recommendations.length) * 100)}%
          </span>
        </div>
      </div>
    </div>
  );
};

export default RecommendedProfiles;
