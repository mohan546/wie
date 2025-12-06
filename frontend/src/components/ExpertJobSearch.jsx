import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useSocket } from '../context/SocketContext';

const ExpertJobSearch = () => {
  const [jobs, setJobs] = useState([]);
  const [allJobs, setAllJobs] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [newWorkIds, setNewWorkIds] = useState(new Set());
  const navigate = useNavigate();
  const { socket } = useSocket();

  useEffect(() => {
    fetchAllJobs();
    fetchRecommendedJobs();
    
    // Listen for new work posted via custom event
    const handleWorkPosted = (event) => {
      const payload = event.detail;
      console.log('🆕 Work posted event received:', payload);
      
      // Mark this work as new
      setNewWorkIds(prev => new Set([...prev, payload.workId]));
      
      // Refresh all jobs list
      fetchAllJobs();
      fetchRecommendedJobs();
      
      // Show toast notification
      showToast(payload.message || `New work: ${payload.title}`);
    };
    
    window.addEventListener('workPosted', handleWorkPosted);
    
    return () => {
      window.removeEventListener('workPosted', handleWorkPosted);
    };
  }, []);
  
  const showToast = (message) => {
    // Create toast element
    const toast = document.createElement('div');
    toast.className = 'fixed top-20 right-6 z-50 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-4 rounded-lg shadow-2xl flex items-center gap-3 animate-slide-in';
    toast.innerHTML = `
      <div class="w-3 h-3 bg-white rounded-full animate-pulse"></div>
      <span class="font-medium">${message}</span>
    `;
    document.body.appendChild(toast);
    
    // Remove after 5 seconds
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(400px)';
      setTimeout(() => toast.remove(), 300);
    }, 5000);
  };

  const fetchAllJobs = async () => {
    try {
      const response = await api.get('/work/tasks/open');
      if (response.data.success) {
        setAllJobs(response.data.data || []);
      }
    } catch (error) {
      console.error('Fetch all jobs error:', error);
    }
  };

  const fetchRecommendedJobs = async () => {
    try {
      const response = await api.get('/users/recommended-jobs');
      if (response.data.success) {
        setRecommendedJobs(response.data.jobs);
      }
    } catch (error) {
      console.error('Fetch recommended jobs error:', error);
    }
  };

  const searchJobs = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setActiveTab('search');
    
    try {
      const response = await api.get('/work/tasks/open');
      if (response.data.success) {
        let filteredJobs = response.data.data;
        
        // Filter by search term
        if (searchTerm) {
          filteredJobs = filteredJobs.filter(job =>
            job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            job.description.toLowerCase().includes(searchTerm.toLowerCase())
          );
        }
        
        setJobs(filteredJobs);
      }
    } catch (error) {
      console.error('Search jobs error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptWork = async (workId) => {
    try {
      const response = await api.post(`/work/tasks/${workId}/accept`);
      if (response.data.success) {
        alert('Work accepted successfully! Check "My Work" to view it.');
        fetchAllJobs();
        fetchRecommendedJobs();
        if (activeTab === 'search') {
          searchJobs();
        }
      }
    } catch (error) {
      console.error('Accept work error:', error);
      alert(error.response?.data?.message || 'Failed to accept work');
    }
  };

  const viewStartup = (startupId) => {
    navigate(`/messages/${startupId}`);
  };

  const renderJobCard = (job) => {
    const isNew = newWorkIds.has(job._id);
    const isRecentlyPosted = job.createdAt && (Date.now() - new Date(job.createdAt).getTime()) < 24 * 60 * 60 * 1000; // Within 24 hours
    const showNewBadge = isNew || isRecentlyPosted;
    
    return (
      <div key={job._id} className={`bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 hover:shadow-xl transition-all duration-300 ${
        showNewBadge ? 'border-2 border-indigo-500 ring-2 ring-indigo-200 dark:ring-indigo-800' : ''
      }`}>
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">{job.title}</h3>
              {showNewBadge && (
                <span className="px-3 py-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold rounded-full uppercase tracking-wide shadow-lg animate-pulse">
                  🆕 NEW
                </span>
              )}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Posted by: {job.createdBy?.username || 'Unknown'}
            </p>
          </div>
          <div className="text-right">
            {job.budget && (
              <p className="text-lg font-semibold text-green-600 dark:text-green-400">
                ${job.budget.toLocaleString()}
              </p>
            )}
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Due: {new Date(job.dueDate).toLocaleDateString()}
            </p>
          </div>
        </div>

      <p className="text-gray-600 dark:text-gray-300 mb-4">{job.description}</p>

      {job.skillsRequired && job.skillsRequired.length > 0 && (
        <div className="mb-4">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Skills Required:</p>
          <div className="flex flex-wrap gap-2">
            {job.skillsRequired.map((skill, idx) => (
              <span key={idx} className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3 mt-4">
        <button
          onClick={() => handleAcceptWork(job._id)}
          className="flex-1 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 font-medium shadow-md hover:shadow-lg"
        >
          Accept Work
        </button>
        <button
          onClick={() => viewStartup(job.createdBy._id)}
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          Contact Startup
        </button>
      </div>
    </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="bg-black rounded-lg shadow-lg p-6 border border-gray-700">
        <h3 className="text-2xl font-bold text-white mb-4">Search Jobs</h3>
        <form onSubmit={searchJobs} className="space-y-4">
          <div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by title or description..."
              className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-white/30 bg-transparent text-white placeholder-gray-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full px-6 py-3 bg-white text-black rounded-lg hover:opacity-95 disabled:bg-gray-400 transition-colors font-medium"
          >
            {loading ? 'Searching...' : 'Search Jobs'}
          </button>
        </form>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'all'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          All Jobs ({allJobs.length})
        </button>
        <button
          onClick={() => setActiveTab('recommended')}
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'recommended'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          Recommended ({recommendedJobs.length})
        </button>
        <button
          onClick={() => setActiveTab('search')}
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'search'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          Search Results ({jobs.length})
        </button>
      </div>

      {/* Job Listings */}
      {activeTab === 'all' && (
        <div>
          <div className="mb-4">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              All Available Jobs
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              All work opportunities posted by startups
            </p>
          </div>
          {allJobs.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
              <p className="text-gray-500 dark:text-gray-400">
                No jobs available at the moment. Check back later!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {allJobs.map(renderJobCard)}
            </div>
          )}
        </div>
      )}

      {activeTab === 'recommended' && (
        <div>
          <div className="mb-4">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              Recommended Jobs Based on Your Skills
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Jobs that match your expertise and interests
            </p>
          </div>
          {recommendedJobs.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
              <p className="text-gray-500 dark:text-gray-400">
                No recommended jobs at the moment. Update your skills in your profile for better matches.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {recommendedJobs.map(renderJobCard)}
            </div>
          )}
        </div>
      )}

      {activeTab === 'search' && (
        <div>
          <div className="mb-4">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Search Results</h3>
          </div>
          {jobs.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
              <p className="text-gray-500 dark:text-gray-400">
                {loading ? 'Searching...' : 'No jobs found. Try different search criteria.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {jobs.map(renderJobCard)}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ExpertJobSearch;
