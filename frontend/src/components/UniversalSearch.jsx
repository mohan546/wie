import React, { useState, useEffect } from 'react';
import { Search, Filter, User, Briefcase, TrendingUp, X, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const UniversalSearch = ({ userRole }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('all');
  const [sortBy, setSortBy] = useState('relevance');
  const [results, setResults] = useState({ experts: [], startups: [], vcs: [] });
  const [loading, setLoading] = useState(false);
  const [totalResults, setTotalResults] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  // Set default search type based on user role
  useEffect(() => {
    if (userRole === 'vc') {
      setSearchType('startups');
    } else if (userRole === 'startup') {
      setSearchType('vcs');
    } else if (userRole === 'expert') {
      setSearchType('all');
    }
  }, [userRole]);

  // Manual search on button click or Enter key
  const handleSearchClick = () => {
    if (searchQuery.trim().length > 0) {
      handleSearch();
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearchClick();
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/search/universal', {
        params: { query: searchQuery, type: searchType, sortBy },
        headers: { Authorization: `Bearer ${token}` }
      });

      setResults({
        experts: response.data.experts || [],
        startups: response.data.startups || [],
        vcs: response.data.vcs || []
      });
      setTotalResults(response.data.totalResults || 0);
    } catch (error) {
      console.error('Search error:', error);
      setResults({ experts: [], startups: [], vcs: [] });
      setTotalResults(0);
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setResults({ experts: [], startups: [], vcs: [] });
    setTotalResults(0);
  };

  const handleViewProfile = (user) => {
    if (user.role === 'expert') {
      navigate(`/expert-profile/${user._id}`);
    } else if (user.role === 'startup') {
      navigate(`/startup-profile/${user._id}`);
    } else if (user.role === 'vc') {
      navigate(`/vc-profile/${user._id}`);
    }
  };

  const handleChat = (userId) => {
    navigate(`/messages?userId=${userId}`);
  };

  // Expert Card Component
  const ExpertCard = ({ expert }) => (
    <div className="bg-white rounded-lg shadow-md border border-indigo-100 p-4 hover:shadow-lg transition-all hover:border-indigo-300">
      <div className="flex items-start gap-4">
        <img
          src={expert.profilePicture || 'https://via.placeholder.com/60'}
          alt={expert.name}
          className="w-16 h-16 rounded-full object-cover border-2 border-indigo-100"
        />
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">{expert.name}</h3>
            <User className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-sm text-gray-600">@{expert.username}</p>
          {expert.jobTitle && (
            <p className="text-sm text-gray-700 mt-1">{expert.jobTitle}</p>
          )}
          {expert.location && (
            <p className="text-xs text-gray-500 mt-1">📍 {expert.location}</p>
          )}
          
          {expert.skills && expert.skills.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {expert.skills.slice(0, 3).map((skill, idx) => (
                <span key={idx} className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-full">
                  {skill}
                </span>
              ))}
              {expert.skills.length > 3 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                  +{expert.skills.length - 3}
                </span>
              )}
            </div>
          )}
          
          {expert.about && (
            <p className="text-sm text-gray-600 mt-2 line-clamp-2">{expert.about}</p>
          )}
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <button
          onClick={() => handleViewProfile(expert)}
          className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          View Profile
        </button>
        <button
          onClick={() => handleChat(expert._id)}
          className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          Chat
        </button>
      </div>
    </div>
  );

  // Startup Card Component
  const StartupCard = ({ startup }) => (
    <div className="bg-white rounded-lg shadow-md border border-indigo-100 p-4 hover:shadow-lg transition-all hover:border-indigo-300">
      <div className="flex items-start gap-4">
        <img
          src={startup.logo || 'https://via.placeholder.com/60'}
          alt={startup.name}
          className="w-16 h-16 rounded-lg object-cover border-2 border-indigo-100"
        />
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">{startup.name}</h3>
            <Briefcase className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-sm text-gray-600">@{startup.username}</p>
          {startup.industry && (
            <p className="text-sm text-indigo-600 font-medium mt-1">{startup.industry}</p>
          )}
          {startup.location && (
            <p className="text-xs text-gray-500 mt-1">📍 {startup.location}</p>
          )}
          
          {startup.domain && startup.domain.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {startup.domain.slice(0, 3).map((dom, idx) => (
                <span key={idx} className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-full">
                  {dom}
                </span>
              ))}
              {startup.domain.length > 3 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                  +{startup.domain.length - 3}
                </span>
              )}
            </div>
          )}
          
          {startup.description && (
            <p className="text-sm text-gray-600 mt-2 line-clamp-2">{startup.description}</p>
          )}
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <button
          onClick={() => handleViewProfile(startup)}
          className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          View Profile
        </button>
        <button
          onClick={() => handleChat(startup._id)}
          className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          Chat
        </button>
      </div>
    </div>
  );

  // VC Card Component
  const VCCard = ({ vc }) => (
    <div className="bg-white rounded-lg shadow-md border border-indigo-100 p-4 hover:shadow-lg transition-all hover:border-indigo-300">
      <div className="flex items-start gap-4">
        <img
          src={vc.logo || 'https://via.placeholder.com/60'}
          alt={vc.name}
          className="w-16 h-16 rounded-lg object-cover border-2 border-indigo-100"
        />
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">{vc.name}</h3>
            <TrendingUp className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-sm text-gray-600">@{vc.username}</p>
          {vc.experience && (
            <p className="text-sm text-gray-700 mt-1">{vc.experience}</p>
          )}
          {vc.location && (
            <p className="text-xs text-gray-500 mt-1">📍 {vc.location}</p>
          )}
          
          {vc.investmentSectors && vc.investmentSectors.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {vc.investmentSectors.slice(0, 3).map((sector, idx) => (
                <span key={idx} className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-full">
                  {sector}
                </span>
              ))}
              {vc.investmentSectors.length > 3 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                  +{vc.investmentSectors.length - 3}
                </span>
              )}
            </div>
          )}
          
          {vc.fundingRange && (
            <p className="text-sm text-indigo-600 font-medium mt-2">💰 {vc.fundingRange}</p>
          )}
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <button
          onClick={() => handleViewProfile(vc)}
          className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          View Profile
        </button>
        <button
          onClick={() => handleChat(vc._id)}
          className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          Chat
        </button>
      </div>
    </div>
  );

  return (
    <div className="w-full">
      {/* Search Bar */}
      <div className="bg-black rounded-lg shadow-md border border-gray-700 p-4">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-300" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Search by name, skills, domains, industries, interests..."
              className="w-full pl-10 pr-10 py-3 border border-gray-600 rounded-lg focus:ring-2 focus:ring-white/30 focus:border-transparent bg-transparent text-white placeholder-gray-400"
            />
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
          <button
            onClick={handleSearchClick}
            disabled={!searchQuery.trim()}
            className="px-6 py-3 bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white rounded-lg font-medium hover:from-[#4F46E5] hover:to-[#7C3AED] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Search className="w-5 h-5" />
            Search
          </button>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`p-3 rounded-lg border transition-colors ${
              showFilters
                ? 'bg-indigo-50 border-indigo-500 text-indigo-600'
                : 'border-gray-600 text-white hover:bg-gray-800'
            }`}
          >
            <Filter className="w-5 h-5" />
          </button>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-gray-700">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Search By</label>
              <select
                value={searchType}
                onChange={(e) => setSearchType(e.target.value)}
                className="px-4 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-white/30 focus:border-transparent bg-transparent text-white"
              >
                {userRole === 'vc' ? (
                  <>
                    <option value="startups">Startups</option>
                    <option value="all">All</option>
                    <option value="experts">Experts</option>
                  </>
                ) : userRole === 'startup' ? (
                  <>
                    <option value="vcs">Venture Capitalists</option>
                    <option value="all">All</option>
                    <option value="experts">Experts</option>
                  </>
                ) : (
                  <>
                    <option value="all">All</option>
                    <option value="experts">Experts</option>
                    <option value="startups">Startups</option>
                    <option value="vcs">Venture Capitalists</option>
                  </>
                )}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-white/30 focus:border-transparent bg-transparent text-white"
              >
                <option value="relevance">Relevance</option>
                <option value="latest">Latest</option>
                <option value="name">Name</option>
              </select>
            </div>
          </div>
        )}

        {/* Results Count */}
        {searchQuery && (
          <div className="mt-3 text-sm text-gray-300">
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Searching...
              </span>
            ) : (
              <span>
                Found {totalResults} result{totalResults !== 1 ? 's' : ''} for "{searchQuery}"
              </span>
            )}
          </div>
        )}
      </div>

      {/* Search Results */}
      {searchQuery && !loading && (
        <div className="mt-6 space-y-6">
          {/* Experts Section */}
          {(searchType === 'all' || searchType === 'experts') && results.experts.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-indigo-500" />
                Experts ({results.experts.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.experts.map((expert) => (
                  <ExpertCard key={expert._id} expert={expert} />
                ))}
              </div>
            </div>
          )}

          {/* Startups Section */}
          {(searchType === 'all' || searchType === 'startups') && results.startups.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-indigo-500" />
                Startups ({results.startups.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.startups.map((startup) => (
                  <StartupCard key={startup._id} startup={startup} />
                ))}
              </div>
            </div>
          )}

          {/* VCs Section */}
          {(searchType === 'all' || searchType === 'vcs') && results.vcs.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-500" />
                Venture Capitalists ({results.vcs.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.vcs.map((vc) => (
                  <VCCard key={vc._id} vc={vc} />
                ))}
              </div>
            </div>
          )}

          {/* No Results */}
          {totalResults === 0 && (
            <div className="text-center py-12">
              <Search className="w-16 h-16 text-indigo-200 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-800 mb-2">No results found</h3>
              <p className="text-gray-600">
                Try adjusting your search query or filters
              </p>
            </div>
          )}
        </div>
      )}

      {/* Initial State */}
      {!searchQuery && (
        <div className="text-center py-12 mt-6">
          <Search className="w-16 h-16 text-indigo-200 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-800 mb-2">
            Start searching
          </h3>
          <p className="text-gray-600 mb-4">
            Search for {userRole === 'startup' ? 'venture capitalists, experts' : userRole === 'vc' ? 'startups, experts' : 'experts, startups, or venture capitalists'} by name, skills, domains, or industries
          </p>
          {userRole === 'startup' && (
            <div className="mt-4 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-200 dark:border-indigo-800 inline-block">
              <p className="text-sm text-indigo-700 dark:text-indigo-300">
                💡 <strong>Tip:</strong> You can also browse all VCs in the section below
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UniversalSearch;
