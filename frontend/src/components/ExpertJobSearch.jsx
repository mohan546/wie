import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const ExpertJobSearch = () => {
  const [jobs, setJobs] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('recommended');
  const navigate = useNavigate();

  useEffect(() => {
    fetchRecommendedJobs();
  }, []);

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
        
        // Filter by skills
        if (selectedSkills.length > 0) {
          filteredJobs = filteredJobs.filter(job =>
            job.skillsRequired && job.skillsRequired.some(skill =>
              selectedSkills.includes(skill)
            )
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
    if (!window.confirm('Accept this work task?')) return;

    try {
      const response = await api.post(`/work/tasks/${workId}/accept`);
      if (response.data.success) {
        alert('Work accepted successfully! Check "My Work" to view it.');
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

  const renderJobCard = (job) => (
    <div key={job._id} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">{job.title}</h3>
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
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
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

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Search Jobs</h3>
        <form onSubmit={searchJobs} className="space-y-4">
          <div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by title or description..."
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors font-medium"
          >
            {loading ? 'Searching...' : 'Search Jobs'}
          </button>
        </form>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700">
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
