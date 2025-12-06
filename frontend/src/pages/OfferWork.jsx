import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import TagInput from '../components/TagInput';
import toast from '../utils/toast';
import confirm from '../utils/confirm';

const OfferWork = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [myWorks, setMyWorks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    skillsRequired: [],
    budget: '',
    dueDate: '',
    fileUrl: ''
  });

  const [uploadingFile, setUploadingFile] = useState(false);

  useEffect(() => {
    fetchMyWorks();
  }, []);

  const fetchMyWorks = async () => {
    try {
      const response = await api.get('/work/tasks/my-works');
      if (response.data.success) {
        setMyWorks(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching works:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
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
        setFormData(prev => ({
          ...prev,
          fileUrl: response.data.fileUrl
        }));
      }
    } catch (error) {
      console.error('File upload error:', error);
      toast.error('Failed to upload file. Please try again.');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post('/work/tasks/create', formData);
      
      if (response.data.success) {
        toast.success('Work task created successfully! 📋');
        setFormData({
          title: '',
          description: '',
          skillsRequired: [],
          budget: '',
          dueDate: '',
          fileUrl: ''
        });
        setShowForm(false);
        fetchMyWorks();
      }
    } catch (error) {
      console.error('Create work error:', error);
      toast.error(error.response?.data?.message || 'Failed to create work task');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteWork = async (workId) => {
    const confirmed = await confirm.success(
      'Complete Work',
      'Are you sure you want to mark this work as completed?',
      'Mark Complete',
      'Cancel'
    );
    
    if (!confirmed) return;

    try {
      const response = await api.post(`/work/tasks/${workId}/complete`);
      if (response.data.success) {
        toast.success('Work marked as completed! 🎉');
        fetchMyWorks();
      }
    } catch (error) {
      console.error('Complete work error:', error);
      toast.error(error.response?.data?.message || 'Failed to complete work');
    }
  };

  const handleDeleteWork = async (workId) => {
    const confirmed = await confirm.danger(
      'Delete Work',
      'Are you sure you want to delete this work task? This action cannot be undone.',
      'Delete',
      'Cancel'
    );
    
    if (!confirmed) return;

    try {
      const response = await api.delete(`/work/tasks/${workId}`);
      if (response.data.success) {
        toast.success('Work deleted successfully!');
        fetchMyWork();
      }
    } catch (error) {
      console.error('Delete work error:', error);
      toast.error(error.response?.data?.message || 'Failed to delete work');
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

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Offer Work</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Create and manage work tasks for experts and freelancers</p>
          </div>
          <button
            onClick={() => navigate('/startup-dashboard')}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
          >
            Back to Dashboard
          </button>
        </div>

        {/* Create Work Button/Form */}
        <div className="mb-8">
          {!showForm ? (
            <button
              onClick={() => setShowForm(true)}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              + Create New Work Task
            </button>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Create Work Task</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                    maxLength={100}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Enter work title"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    required
                    maxLength={2000}
                    rows={5}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Describe the work in detail"
                  />
                </div>

                <TagInput
                  label="Skills Required"
                  name="skillsRequired"
                  value={formData.skillsRequired}
                  onChange={handleInputChange}
                  placeholder="Add required skills (press Enter)"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Budget (Optional)
                    </label>
                    <input
                      type="number"
                      name="budget"
                      value={formData.budget}
                      onChange={handleInputChange}
                      min={0}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="Enter budget amount"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Due Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="dueDate"
                      value={formData.dueDate}
                      onChange={handleInputChange}
                      required
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Attach File (Optional)
                  </label>
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    disabled={uploadingFile}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                  {uploadingFile && <p className="text-sm text-blue-600 mt-2">Uploading...</p>}
                  {formData.fileUrl && <p className="text-sm text-green-600 mt-2">✓ File uploaded</p>}
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
                  >
                    {loading ? 'Creating...' : 'Create Work Task'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* My Works List */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">My Work Tasks ({myWorks.length})</h2>
          
          {myWorks.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
              <p className="text-gray-500 dark:text-gray-400">No work tasks created yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {myWorks.map((work) => (
                <div key={work._id} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">{work.title}</h3>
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

                  {work.assignedTo && (
                    <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Assigned to: <span className="text-blue-600 dark:text-blue-400">{work.assignedTo.username}</span>
                        {work.assignedTo.role && ` (${work.assignedTo.role})`}
                      </p>
                    </div>
                  )}

                  {work.status === 'Submitted' && (
                    <div className="mb-4 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                      <p className="text-sm font-medium text-purple-900 dark:text-purple-200 mb-2">Submission Details:</p>
                      {work.submissionNotes && (
                        <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">{work.submissionNotes}</p>
                      )}
                      {work.submissionUrl && (
                        <a
                          href={work.submissionUrl.startsWith('http') ? work.submissionUrl : `http://localhost:5000${work.submissionUrl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          View Submission File →
                        </a>
                      )}
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        Submitted: {new Date(work.submittedAt).toLocaleString()}
                      </p>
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

                  <div className="flex gap-3 mt-4">
                    {work.status === 'Submitted' && (
                      <button
                        onClick={() => handleCompleteWork(work._id)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        ✓ Mark as Completed
                      </button>
                    )}
                    {work.status === 'Open' && (
                      <button
                        onClick={() => handleDeleteWork(work._id)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OfferWork;
