import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const VCStartupSearch = () => {
  const [startups, setStartups] = useState([]);
  const [pendingPitches, setPendingPitches] = useState([]);
  const [approvedPitches, setApprovedPitches] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('pending');
  const navigate = useNavigate();

  useEffect(() => {
    fetchPitchRequests();
  }, []);

  const fetchPitchRequests = async () => {
    try {
      // Fetch pending pitches
      const pendingResponse = await api.get('/pitches?type=received&status=pending');
      if (pendingResponse.data.success) {
        setPendingPitches(pendingResponse.data.data);
      }

      // Fetch approved pitches
      const approvedResponse = await api.get('/pitches?type=received&status=approved');
      if (approvedResponse.data.success) {
        setApprovedPitches(approvedResponse.data.data);
      }
    } catch (error) {
      console.error('Fetch pitch requests error:', error);
    }
  };

  const handleSearch = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setActiveTab('search');
    
    try {
      const response = await api.get('/users/search-startups', {
        params: { searchTerm }
      });
      
      if (response.data.success) {
        setStartups(response.data.startups);
      }
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const viewChat = (startupId) => {
    navigate(`/messages/${startupId}`);
  };

  const getPitchStatusColor = (status) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      'under_review': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      'approved': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      'rejected': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      'negotiating': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Search Startups</h3>
        <form onSubmit={handleSearch} className="space-y-4">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search startups by name..."
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors font-medium"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'pending'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          Pending Requests ({pendingPitches.length})
        </button>
        <button
          onClick={() => setActiveTab('approved')}
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'approved'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          Approved Requests ({approvedPitches.length})
        </button>
        <button
          onClick={() => setActiveTab('search')}
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'search'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          Search Results ({startups.length})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'pending' && (
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Pending Pitch Requests
          </h3>
          {pendingPitches.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
              <p className="text-gray-500 dark:text-gray-400">No pending pitch requests</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {pendingPitches.map((pitch) => (
                <div key={pitch._id} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-xl font-bold text-gray-900 dark:text-white">
                        {pitch.startup.username}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{pitch.startup.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                        ${pitch.amountRequested.toLocaleString()}
                      </p>
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-2 ${getPitchStatusColor(pitch.status)}`}>
                        {pitch.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <p className="text-gray-600 dark:text-gray-300 mb-4">{pitch.briefDescription}</p>

                  {pitch.startup.domains && pitch.startup.domains.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Domains:</p>
                      <div className="flex flex-wrap gap-2">
                        {pitch.startup.domains.map((domain, idx) => (
                          <span key={idx} className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm">
                            {domain}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3 mt-4">
                    <a
                      href={pitch.pitchDeckUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                    >
                      📄 View Pitch Deck
                    </a>
                    <button
                      onClick={() => viewChat(pitch.startup._id)}
                      className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                    >
                      💬 Open Chat & Review
                    </button>
                  </div>

                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
                    Received: {new Date(pitch.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Approved Requests Tab */}
      {activeTab === 'approved' && (
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Approved Pitch Requests
          </h3>
          {approvedPitches.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
              <p className="text-gray-500 dark:text-gray-400">No approved pitch requests yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {approvedPitches.map((pitch) => (
                <div key={pitch._id} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border-l-4 border-green-500">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-xl font-bold text-gray-900 dark:text-white">
                        {pitch.startup.companyName || pitch.startup.username}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{pitch.startup.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                        ${(pitch.fundingOffered || pitch.amountRequested).toLocaleString()}
                      </p>
                      <span className="inline-block px-3 py-1 rounded-full text-sm font-medium mt-2 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        ✓ APPROVED
                      </span>
                    </div>
                  </div>

                  <p className="text-gray-600 dark:text-gray-300 mb-4">{pitch.briefDescription}</p>

                  {pitch.vcResponse && (
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mb-4">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Your Response:</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{pitch.vcResponse}</p>
                    </div>
                  )}

                  {pitch.terms && (
                    <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg mb-4">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Terms:</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{pitch.terms}</p>
                    </div>
                  )}

                  {pitch.startup.domains && pitch.startup.domains.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Domains:</p>
                      <div className="flex flex-wrap gap-2">
                        {pitch.startup.domains.map((domain, idx) => (
                          <span key={idx} className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm">
                            {domain}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3 mt-4">
                    <a
                      href={pitch.pitchDeckUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                    >
                      📄 View Pitch Deck
                    </a>
                    <button
                      onClick={() => viewChat(pitch.startup._id)}
                      className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                    >
                      💬 Continue Conversation
                    </button>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Approved: {pitch.approvedAt ? new Date(pitch.approvedAt).toLocaleString() : 'N/A'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Search Results Tab */}
      {activeTab === 'search' && (
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Search Results</h3>
          {startups.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
              <p className="text-gray-500 dark:text-gray-400">
                {loading ? 'Searching...' : 'No startups found'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {startups.map((startup) => (
                <div key={startup._id} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                  <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{startup.username}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{startup.email}</p>
                  {startup.domains && startup.domains.length > 0 && (
                    <div className="mb-4">
                      <div className="flex flex-wrap gap-2">
                        {startup.domains.map((domain, idx) => (
                          <span key={idx} className="px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded text-xs">
                            {domain}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  <button
                    onClick={() => viewChat(startup._id)}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    Contact Startup
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VCStartupSearch;
