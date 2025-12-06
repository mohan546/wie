import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from '../utils/toast';
import confirm from '../utils/confirm';

const WorkTasks = ({ userRole }) => {
  const [openWorks, setOpenWorks] = useState([]);
  const [assignedWorks, setAssignedWorks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('open');
  const [submissionData, setSubmissionData] = useState({});
  const [uploadingFile, setUploadingFile] = useState(false);

  useEffect(() => {
    fetchWorks();
  }, []);

  const fetchWorks = async () => {
    setLoading(true);
    try {
      const [openResponse, assignedResponse] = await Promise.all([
        api.get('/work/tasks/open'),
        api.get('/work/tasks/assigned')
      ]);

      if (openResponse.data.success) {
        setOpenWorks(openResponse.data.data);
      }

      if (assignedResponse.data.success) {
        setAssignedWorks(assignedResponse.data.data);
      }
    } catch (error) {
      console.error('Error fetching works:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptWork = async (workId) => {
    const confirmed = await confirm.info(
      'Accept Work',
      'Do you want to accept this work task? You will be responsible for completing it.',
      'Accept',
      'Cancel'
    );
    
    if (!confirmed) return;

    try {
      const response = await api.post(`/work/tasks/${workId}/accept`);
      if (response.data.success) {
        toast.success('Work accepted successfully! 📋');
        fetchWorks();
      }
    } catch (error) {
      console.error('Accept work error:', error);
      toast.error(error.response?.data?.message || 'Failed to accept work');
    }
  };

  const handleFileUpload = async (workId, file) => {
    if (!file) return;

    setUploadingFile(true);
    const formDataUpload = new FormData();
    formDataUpload.append('file', file);

    try {
      const response = await api.post('/work/tasks/upload', formDataUpload, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        setSubmissionData(prev => ({
          ...prev,
          [workId]: {
            ...prev[workId],
            submissionUrl: response.data.fileUrl
          }
        }));
      }
    } catch (error) {
      console.error('File upload error:', error);
      toast.error('Failed to upload file. Please try again.');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmitWork = async (workId) => {
    const data = submissionData[workId] || {};
    
    if (!data.submissionUrl && !data.submissionNotes) {
      toast.warning('Please provide either a file or notes for your submission');
      return;
    }

    try {
      const response = await api.post(`/work/tasks/${workId}/submit`, {
        submissionUrl: data.submissionUrl || '',
        submissionNotes: data.submissionNotes || ''
      });

      if (response.data.success) {
        toast.success('Work submitted successfully! ✅');
        setSubmissionData(prev => {
          const newData = { ...prev };
          delete newData[workId];
          return newData;
        });
        fetchWorks();
      }
    } catch (error) {
      console.error('Submit work error:', error);
      toast.error(error.response?.data?.message || 'Failed to submit work');
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      'Open': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      'Assigned': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      'Submitted': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      'Completed': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const renderWorkCard = (work, isAssigned = false) => (
    <div key={work._id} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">{work.title}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Posted by: {work.createdBy?.username || 'Unknown'}
          </p>
          <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-2 ${getStatusBadge(work.status)}`}>
            {work.status}
          </span>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Due: {new Date(work.dueDate).toLocaleDateString()}
          </p>
          {work.budget && (
            <p className="text-lg font-semibold text-green-600 dark:text-green-400">
              ${work.budget}
            </p>
          )}
        </div>
      </div>

      <p className="text-gray-600 dark:text-gray-300 mb-4">{work.description}</p>

      {work.skillsRequired && work.skillsRequired.length > 0 && (
        <div className="mb-4">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Skills Required:</p>
          <div className="flex flex-wrap gap-2">
            {work.skillsRequired.map((skill, idx) => (
              <span key={idx} className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {work.fileUrl && (
        <div className="mb-4">
          <a
            href={`http://localhost:5000${work.fileUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            📎 View Attached File
          </a>
        </div>
      )}

      {!isAssigned && work.status === 'Open' && (
        <button
          onClick={() => handleAcceptWork(work._id)}
          className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          Accept Work
        </button>
      )}

      {isAssigned && work.status === 'Assigned' && (
        <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Submit Your Work</h4>
          
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
                Submission Notes (Optional)
              </label>
              <textarea
                value={submissionData[work._id]?.submissionNotes || ''}
                onChange={(e) => setSubmissionData(prev => ({
                  ...prev,
                  [work._id]: { ...prev[work._id], submissionNotes: e.target.value }
                }))}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:text-white text-sm"
                placeholder="Add notes about your submission..."
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
                Upload Submission File (Optional)
              </label>
              <input
                type="file"
                onChange={(e) => handleFileUpload(work._id, e.target.files[0])}
                disabled={uploadingFile}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:text-white text-sm"
              />
              {uploadingFile && <p className="text-xs text-blue-600 mt-1">Uploading...</p>}
              {submissionData[work._id]?.submissionUrl && (
                <p className="text-xs text-green-600 mt-1">✓ File uploaded</p>
              )}
            </div>

            <button
              onClick={() => handleSubmitWork(work._id)}
              disabled={uploadingFile}
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors font-medium"
            >
              Submit Work
            </button>
          </div>
        </div>
      )}

      {isAssigned && work.status === 'Submitted' && (
        <div className="mt-4 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
          <p className="text-sm font-medium text-purple-900 dark:text-purple-200">
            ✓ Work submitted - Waiting for review
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Submitted: {new Date(work.submittedAt).toLocaleString()}
          </p>
        </div>
      )}

      {isAssigned && work.status === 'Completed' && (
        <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
          <p className="text-sm font-medium text-green-900 dark:text-green-200">
            ✓ Work completed
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Completed: {new Date(work.completedAt).toLocaleString()}
          </p>
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setActiveTab('open')}
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'open'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          Open Work ({openWorks.length})
        </button>
        <button
          onClick={() => setActiveTab('assigned')}
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'assigned'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          My Work ({assignedWorks.length})
        </button>
      </div>

      {activeTab === 'open' && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Available Work Tasks
          </h2>
          {openWorks.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
              <p className="text-gray-500 dark:text-gray-400">No open work tasks available</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {openWorks.map(work => renderWorkCard(work, false))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'assigned' && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            My Assigned Work
          </h2>
          {assignedWorks.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
              <p className="text-gray-500 dark:text-gray-400">No assigned work tasks</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {assignedWorks.map(work => renderWorkCard(work, true))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WorkTasks;
