import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import axios from '../api/axios';

function LatestFundings() {
  const [fundings, setFundings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalFunded: 0, totalCount: 0 });
  const navigate = useNavigate();
  const { socket } = useSocket();

  const fetchLatestFundings = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/funding/latest');
      
      if (response.data.success) {
        setFundings(response.data.fundings || []);
        setStats({
          totalFunded: response.data.totalFunded || 0,
          totalCount: response.data.totalCount || 0
        });
      }
    } catch (error) {
      console.error('Error fetching latest fundings:', error);
      if (error.response?.status !== 403) {
        // Only log non-auth errors
        console.error('Failed to fetch funding data');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLatestFundings();

    // Listen for real-time funding updates via socket
    if (socket) {
      socket.on('funding_approved', (data) => {
        console.log('New funding approved:', data);
        // Refresh the list when new funding is approved
        fetchLatestFundings();
      });

      socket.on('funding_updated', (data) => {
        console.log('Funding updated:', data);
        fetchLatestFundings();
      });
    }

    return () => {
      if (socket) {
        socket.off('funding_approved');
        socket.off('funding_updated');
      }
    };
  }, [socket]);

  const handleViewProfile = (startupId) => {
    navigate(`/profile/${startupId}`);
  };

  const handleOpenChat = (startupId) => {
    navigate(`/messages?userId=${startupId}`);
  };

  const handleViewAll = () => {
    navigate('/funding-history');
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
            Your Latest 3 Fundings
          </h3>
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-1">
            Your Latest 3 Fundings
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Total Funded: <span className="font-semibold text-blue-600 dark:text-blue-400">{formatCurrency(stats.totalFunded)}</span>
            {' '} • {' '}
            <span className="font-semibold">{stats.totalCount}</span> {stats.totalCount === 1 ? 'investment' : 'investments'}
          </p>
        </div>
        {fundings.length > 0 && (
          <button
            onClick={handleViewAll}
            className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium text-sm flex items-center gap-1"
          >
            View All
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>

      {/* Fundings List */}
      {fundings.length === 0 ? (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No funding approved yet
          </h4>
          <p className="text-gray-600 dark:text-gray-400 max-w-sm mx-auto">
            When you approve funding for startups, they will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {fundings.map((funding) => (
            <div
              key={funding._id}
              className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-200 bg-gradient-to-r from-transparent to-blue-50/20 dark:to-blue-900/10"
            >
              <div className="flex items-start justify-between">
                {/* Left: Startup Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    {funding.startup?.logo ? (
                      <img
                        src={funding.startup.logo}
                        alt={funding.startup.name}
                        className="w-10 h-10 rounded-full object-cover border-2 border-gray-200 dark:border-gray-600"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                        {funding.startup?.name?.charAt(0)?.toUpperCase() || 'S'}
                      </div>
                    )}
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white text-lg">
                        {funding.startup?.name || 'Unknown Startup'}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {funding.startup?.industry || 'Industry not specified'}
                      </p>
                    </div>
                  </div>

                  {/* Funding Details */}
                  <div className="grid grid-cols-2 gap-4 mt-3 ml-13">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Funding Amount</p>
                      <p className="font-bold text-green-600 dark:text-green-400 text-lg">
                        {funding.formattedAmount || formatCurrency(funding.amount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Stage</p>
                      <span className="inline-block px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-sm font-medium">
                        {funding.stage || 'Seed'}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Date Approved</p>
                      <p className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                        {funding.fundingAge || 'Recently'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Status</p>
                      <span className={`inline-block px-2 py-1 rounded text-sm font-medium ${
                        funding.status === 'completed' 
                          ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                          : funding.status === 'disbursed'
                          ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200'
                          : 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                      }`}>
                        {funding.status?.charAt(0).toUpperCase() + funding.status?.slice(1) || 'Approved'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Action Buttons */}
                <div className="flex flex-col gap-2 ml-4">
                  <button
                    onClick={() => handleViewProfile(funding.startup?._id)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors duration-200 flex items-center gap-2 whitespace-nowrap"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    View Profile
                  </button>
                  <button
                    onClick={() => handleOpenChat(funding.startup?._id)}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors duration-200 flex items-center gap-2 whitespace-nowrap"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    Open Chat
                  </button>
                </div>
              </div>

              {/* Optional: Note */}
              {funding.note && (
                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400 italic">
                    Note: {funding.note}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default LatestFundings;
