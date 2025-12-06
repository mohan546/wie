import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from '../utils/toast';

const StartupSearch = () => {
  const [searchType, setSearchType] = useState('experts'); // 'experts' or 'vcs'
  const [results, setResults] = useState([]);
  const [recommendedVCs, setRecommendedVCs] = useState([]);
  const [pendingPitches, setPendingPitches] = useState([]);
  const [approvedPitches, setApprovedPitches] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPitchModal, setShowPitchModal] = useState(false);
  const [selectedVC, setSelectedVC] = useState(null);
  const [activeTab, setActiveTab] = useState('search');
  const [pitchData, setPitchData] = useState({
    pitchDeckUrl: '',
    amountRequested: '',
    briefDescription: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchRecommendedVCs();
    fetchPitchRequests();
  }, []);

  const fetchRecommendedVCs = async () => {
    try {
      const response = await api.get('/users/recommended-vcs');
      if (response.data.success) {
        setRecommendedVCs(response.data.vcs);
      }
    } catch (error) {
      console.error('Fetch recommended VCs error:', error);
    }
  };

  const fetchPitchRequests = async () => {
    try {
      // Fetch pending pitches
      const pendingResponse = await api.get('/pitches?type=sent&status=pending');
      if (pendingResponse.data.success) {
        setPendingPitches(pendingResponse.data.data);
      }

      // Fetch approved pitches
      const approvedResponse = await api.get('/pitches?type=sent&status=approved');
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
    
    try {
      const endpoint = searchType === 'experts' ? '/users/search-experts' : '/users/search-vcs';
      const response = await api.get(endpoint, {
        params: { searchTerm }
      });
      
      if (response.data.success) {
        setResults(response.data[searchType] || []);
      }
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const openPitchModal = (vc) => {
    setSelectedVC(vc);
    setShowPitchModal(true);
  };

  const sendPitchRequest = async (e) => {
    e.preventDefault();
    
    try {
      const response = await api.post('/pitches', {
        vcId: selectedVC._id,
        ...pitchData
      });

      if (response.data.success) {
        toast.success('Pitch request sent successfully! 🚀');
        setShowPitchModal(false);
        setPitchData({ pitchDeckUrl: '', amountRequested: '', briefDescription: '' });
        // Refresh pitch requests
        fetchPitchRequests();
      }
    } catch (error) {
      console.error('Send pitch error:', error);
      toast.error(error.response?.data?.message || 'Failed to send pitch request');
    }
  };

  const contactUser = (userId) => {
    navigate(`/messages/${userId}`);
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setActiveTab('search')}
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'search'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          Search & Recommended
        </button>
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'pending'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          Pending Pitches ({pendingPitches.length})
        </button>
        <button
          onClick={() => setActiveTab('approved')}
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'approved'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          Approved Pitches ({approvedPitches.length})
        </button>
      </div>

      {/* Search Tab */}
      {activeTab === 'search' && (
        <>
      {/* Search Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Search</h3>
        <div className="flex gap-4 mb-4">
          <button
            onClick={() => setSearchType('experts')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              searchType === 'experts'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white'
            }`}
          >
            Experts
          </button>
          <button
            onClick={() => setSearchType('vcs')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              searchType === 'vcs'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white'
            }`}
          >
            VCs
          </button>
        </div>
        <form onSubmit={handleSearch} className="space-y-4">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={`Search ${searchType}...`}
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

      {/* Recommended VCs */}
      {searchType === 'vcs' && recommendedVCs.length > 0 && (
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Recommended VCs for Your Startup
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendedVCs.map((vc) => (
              <div key={vc._id} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="text-lg font-bold text-gray-900 dark:text-white">{vc.username}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{vc.email}</p>
                  </div>
                  <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded-full text-xs">
                    Recommended
                  </span>
                </div>
                {vc.investmentSectors && vc.investmentSectors.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Investment Sectors:</p>
                    <div className="flex flex-wrap gap-2">
                      {vc.investmentSectors.map((sector, idx) => (
                        <span key={idx} className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs">
                          {sector}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => openPitchModal(vc)}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                  >
                    📊 Send Pitch
                  </button>
                  <button
                    onClick={() => contactUser(vc._id)}
                    className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm"
                  >
                    💬
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search Results */}
      {results.length > 0 && (
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Search Results ({results.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {results.map((user) => (
              <div key={user._id} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{user.username}</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{user.email}</p>
                {user.skills && user.skills.length > 0 && (
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-2">
                      {user.skills.slice(0, 5).map((skill, idx) => (
                        <span key={idx} className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex gap-2">
                  {searchType === 'vcs' && (
                    <button
                      onClick={() => openPitchModal(user)}
                      className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                    >
                      Send Pitch
                    </button>
                  )}
                  <button
                    onClick={() => contactUser(user._id)}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    Contact
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
        </>
      )}

      {/* Pending Pitches Tab */}
      {activeTab === 'pending' && (
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Pending Pitch Requests
          </h3>
          {pendingPitches.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
              <p className="text-gray-500 dark:text-gray-400">No pending pitch requests</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                Search for VCs and send pitch requests to get started
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {pendingPitches.map((pitch) => (
                <div key={pitch._id} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border-l-4 border-yellow-500">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-xl font-bold text-gray-900 dark:text-white">
                        {pitch.vc.username}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{pitch.vc.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                        ${pitch.amountRequested.toLocaleString()}
                      </p>
                      <span className="inline-block px-3 py-1 rounded-full text-sm font-medium mt-2 bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                        ⏳ PENDING
                      </span>
                    </div>
                  </div>

                  <p className="text-gray-600 dark:text-gray-300 mb-4">{pitch.briefDescription}</p>

                  <div className="flex gap-3 mt-4">
                    <a
                      href={pitch.pitchDeckUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                    >
                      📄 View Your Pitch Deck
                    </a>
                    <button
                      onClick={() => contactUser(pitch.vc._id)}
                      className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm"
                    >
                      💬 Message VC
                    </button>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Sent: {new Date(pitch.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Approved Pitches Tab */}
      {activeTab === 'approved' && (
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Approved Pitch Requests 🎉
          </h3>
          {approvedPitches.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
              <p className="text-gray-500 dark:text-gray-400">No approved pitch requests yet</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                Your approved pitches will appear here
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {approvedPitches.map((pitch) => (
                <div key={pitch._id} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border-l-4 border-green-500">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-xl font-bold text-gray-900 dark:text-white">
                        {pitch.vc.username}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{pitch.vc.email}</p>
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
                    <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg mb-4">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">VC Response:</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{pitch.vcResponse}</p>
                    </div>
                  )}

                  {pitch.terms && (
                    <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg mb-4">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Funding Terms:</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{pitch.terms}</p>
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
                      onClick={() => contactUser(pitch.vc._id)}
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

      {/* Pitch Modal */}
      {showPitchModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full p-6">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Send Pitch to {selectedVC?.username}
            </h3>
            <form onSubmit={sendPitchRequest} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Pitch Deck URL *
                </label>
                <input
                  type="url"
                  required
                  value={pitchData.pitchDeckUrl}
                  onChange={(e) => setPitchData({...pitchData, pitchDeckUrl: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="https://..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Amount Requested ($) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={pitchData.amountRequested}
                  onChange={(e) => setPitchData({...pitchData, amountRequested: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="1000000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Brief Description *
                </label>
                <textarea
                  required
                  rows={4}
                  maxLength={1000}
                  value={pitchData.briefDescription}
                  onChange={(e) => setPitchData({...pitchData, briefDescription: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Describe your pitch..."
                />
              </div>
              <div className="flex gap-4">
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Send Pitch Request
                </button>
                <button
                  type="button"
                  onClick={() => setShowPitchModal(false)}
                  className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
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
};

export default StartupSearch;
