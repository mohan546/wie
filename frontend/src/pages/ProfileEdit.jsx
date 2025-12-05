import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { useNavigate, Link } from 'react-router-dom';
import TagInput from '../components/TagInput';
import MultiSelect from '../components/MultiSelect';
import Dropdown from '../components/Dropdown';

const ProfileEdit = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    // Expert fields
    industryType: '',
    domains: [],
    skills: [],
    expertiseLevel: '',
    tools: [],
    // Startup fields
    industryRelated: '',
    companySize: '',
    // VC fields
    investmentExperience: '',
    investmentSectors: []
  });

  // Industry options
  const industryOptions = [
    'Technology', 'Healthcare', 'Finance', 'Education', 'Manufacturing',
    'Retail', 'Entertainment', 'Real Estate', 'Energy'
  ];

  // Industry to Domain mapping
  const industryDomainMapping = {
    "Technology": [
      "Software Engineering", "Mobile App Development", "Cloud Engineering",
      "Cybersecurity", "AI & Machine Learning", "Data Engineering",
      "Blockchain Solutions", "DevOps & Automation", "UI/UX Design",
      "Product Management"
    ],
    "Healthcare": [
      "Clinical Research", "Digital Health Systems", "Health Data Analytics",
      "Medical AI", "Telemedicine Solutions", "Hospital Management Systems",
      "Healthcare Cybersecurity", "Bioinformatics", "Medical Device Engineering"
    ],
    "Finance": [
      "FinTech Solutions", "Risk Analysis", "Algo Trading & Quant Research",
      "Blockchain Finance", "Fraud Detection Systems",
      "Financial Data Analytics", "Banking Automation", "RegTech & Compliance Tech"
    ],
    "Education": [
      "EdTech Solutions", "Learning Management Systems",
      "Curriculum Design", "Adaptive Learning AI", "Gamified Learning",
      "E-learning Content Development", "Assessment & Evaluation Systems",
      "Student Analytics"
    ],
    "Manufacturing": [
      "Industrial IoT", "Automation & Robotics", "Quality Control Systems",
      "Predictive Maintenance", "Supply Chain Optimization",
      "CAD/CAM Engineering", "Manufacturing Data Analytics",
      "Safety & Compliance Systems"
    ],
    "Retail": [
      "E-commerce Systems", "Inventory & Warehouse Automation",
      "Retail Analytics", "Customer Behavior Analytics", "POS Systems",
      "Demand Forecasting", "Digital Marketing Technology"
    ],
    "Entertainment": [
      "Game Development", "Animation & VFX", "Digital Media Production",
      "Music Tech", "Streaming Platforms", "Content Recommendation AI",
      "Creative Design Technology"
    ],
    "Real Estate": [
      "PropTech Solutions", "Smart Building Automation", "Property Analytics",
      "Virtual Tours & 3D Mapping", "IoT for Buildings",
      "Facility Management Systems"
    ],
    "Energy": [
      "Renewable Energy Systems", "Smart Grid Technology", "Energy Analytics",
      "IoT for Energy Monitoring", "Battery & Storage Tech",
      "Environmental Impact Modeling"
    ]
  };

  const expertiseLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
  const companySizes = ['1-10', '11-50', '51-200', '201-500', '500+'];
  const investmentSectors = [
    'SaaS', 'FinTech', 'HealthTech', 'EdTech', 'E-commerce',
    'AI/ML', 'CleanTech', 'Biotech', 'Consumer Apps', 'Enterprise Software'
  ];

  // Get dynamic domains based on selected industry
  const dynamicDomains = formData.industryType
    ? industryDomainMapping[formData.industryType] || []
    : formData.industryRelated
      ? industryDomainMapping[formData.industryRelated] || []
      : [];

  useEffect(() => {
    if (user) {
      setFormData({
        username: user.username || '',
        password: '',
        industryType: user.industryType || '',
        domains: user.domains || [],
        skills: user.skills || [],
        expertiseLevel: user.expertiseLevel || '',
        tools: user.tools || [],
        industryRelated: user.industryRelated || '',
        companySize: user.companySize || '',
        investmentExperience: user.investmentExperience || '',
        investmentSectors: user.investmentSectors || []
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Reset domains when industry changes
    if (name === 'industryType' || name === 'industryRelated') {
      setFormData(prev => ({
        ...prev,
        [name]: value,
        domains: []
      }));
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleArrayChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // Prepare update data - only send non-empty fields
      const updateData = { username: formData.username };
      
      if (formData.password) {
        updateData.password = formData.password;
      }

      if (user.role === 'expert') {
        if (formData.industryType) updateData.industryType = formData.industryType;
        if (formData.domains.length > 0) updateData.domains = formData.domains;
        if (formData.skills.length > 0) updateData.skills = formData.skills;
        if (formData.expertiseLevel) updateData.expertiseLevel = formData.expertiseLevel;
        if (formData.tools.length > 0) updateData.tools = formData.tools;
      } else if (user.role === 'startup') {
        if (formData.industryRelated) updateData.industryRelated = formData.industryRelated;
        if (formData.domains.length > 0) updateData.domains = formData.domains;
        if (formData.companySize) updateData.companySize = formData.companySize;
      } else if (user.role === 'vc') {
        if (formData.investmentExperience) updateData.investmentExperience = Number(formData.investmentExperience);
        if (formData.investmentSectors.length > 0) updateData.investmentSectors = formData.investmentSectors;
      }

      console.log('Sending update data:', updateData);
      const response = await api.put('/users/profile', updateData);
      console.log('Response:', response.data);

      if (response.data.success) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' });

        // Refetch fresh user from backend to avoid any stale fields
        try {
          const meRes = await api.get('/auth/me');
          if (meRes.data?.success && meRes.data?.user) {
            updateUser(meRes.data.user);
          } else {
            // Fallback to response user if /me not available
            updateUser(response.data.user);
          }
        } catch (refetchErr) {
          console.warn('Refetch /auth/me failed, using response user');
          updateUser(response.data.user);
        }

        // Clear password field
        setFormData(prev => ({ ...prev, password: '' }));

        // Navigate immediately to the correct dashboard
        if (user.role === 'expert') {
          navigate('/expert-dashboard');
        } else if (user.role === 'startup') {
          navigate('/startup-dashboard');
        } else if (user.role === 'vc') {
          navigate('/vc-dashboard');
        }
      }
    } catch (error) {
      console.error('Profile update error:', error);
      console.error('Error response:', error.response);
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || error.message || 'Failed to update profile' 
      });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          {/* Header */}
          <div className="mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                  {user?.username?.[0]?.toUpperCase()}
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
                    Edit Profile
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400">
                    Update your {user?.role === 'expert' ? 'expert' : user?.role === 'startup' ? 'startup' : 'VC'} information
                  </p>
                </div>
              </div>
              <Link to={user?.role === 'expert' ? '/expert-dashboard' : user?.role === 'startup' ? '/startup-dashboard' : '/vc-dashboard'}>
                <button className="btn-secondary">
                  ← Back to Dashboard
                </button>
              </Link>
            </div>
          </div>

          {message.text && (
            <div className={`mb-6 p-4 rounded-lg ${
              message.type === 'success' 
                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' 
                : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
            }`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Common Fields */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Username *
                </label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Email (Read-only)
                </label>
                <input
                  type="email"
                  value={user?.email || ''}
                  className="input-field bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
                  disabled
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                New Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="input-field"
                placeholder="Leave blank to keep current password"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Must be at least 8 characters if updating
              </p>
            </div>

            {/* Expert-specific fields */}
            {user?.role === 'expert' && (
              <>
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
                    Professional Information
                  </h3>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Industry Type *
                    </label>
                    <Dropdown
                      options={industryOptions}
                      value={formData.industryType}
                      onChange={(value) => handleChange({ target: { name: 'industryType', value } })}
                      placeholder="Select Industry"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Expertise Level *
                    </label>
                    <Dropdown
                      options={expertiseLevels}
                      value={formData.expertiseLevel}
                      onChange={(value) => handleChange({ target: { name: 'expertiseLevel', value } })}
                      placeholder="Select Level"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Domains *
                  </label>
                  <MultiSelect
                    name="domains"
                    options={dynamicDomains}
                    value={formData.domains}
                    onChange={(e) => handleArrayChange('domains', e.target.value)}
                    placeholder={formData.industryType ? "Select your domains" : "Select industry first"}
                    disabled={!formData.industryType}
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Select industry first to see available domains
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Skills *
                  </label>
                  <TagInput
                    name="skills"
                    value={formData.skills}
                    onChange={(e) => handleArrayChange('skills', e.target.value)}
                    placeholder="Type a skill and press Enter (e.g., React, Python, Node.js)"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Press Enter or comma to add each skill
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Tools
                  </label>
                  <TagInput
                    name="tools"
                    value={formData.tools}
                    onChange={(e) => handleArrayChange('tools', e.target.value)}
                    placeholder="Type a tool and press Enter (e.g., VS Code, Git, Docker)"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Press Enter or comma to add each tool
                  </p>
                </div>
              </>
            )}

            {/* Startup-specific fields */}
            {user?.role === 'startup' && (
              <>
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
                    Company Information
                  </h3>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Industry *
                    </label>
                    <Dropdown
                      options={industryOptions}
                      value={formData.industryRelated}
                      onChange={(value) => handleChange({ target: { name: 'industryRelated', value } })}
                      placeholder="Select Industry"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Company Size *
                    </label>
                    <Dropdown
                      options={companySizes}
                      value={formData.companySize}
                      onChange={(value) => handleChange({ target: { name: 'companySize', value } })}
                      placeholder="Select Size"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Domains *
                  </label>
                  <MultiSelect
                    name="domains"
                    options={dynamicDomains}
                    value={formData.domains}
                    onChange={(e) => handleArrayChange('domains', e.target.value)}
                    placeholder={formData.industryRelated ? "Select your domains" : "Select industry first"}
                    disabled={!formData.industryRelated}
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Select industry first to see available domains
                  </p>
                </div>
              </>
            )}

            {/* VC-specific fields */}
            {user?.role === 'vc' && (
              <>
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
                    Investment Information
                  </h3>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Investment Experience (years) *
                  </label>
                  <input
                    type="number"
                    name="investmentExperience"
                    value={formData.investmentExperience}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="e.g., 5"
                    min="0"
                    step="1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Investment Sectors *
                  </label>
                  <MultiSelect
                    name="investmentSectors"
                    options={investmentSectors}
                    value={formData.investmentSectors}
                    onChange={(e) => handleArrayChange('investmentSectors', e.target.value)}
                    placeholder="Select investment sectors"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Select all sectors you're interested in
                  </p>
                </div>
              </>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                    </svg>
                    Updating...
                  </span>
                ) : (
                  '💾 Save Changes'
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate(-1)}
                disabled={loading}
                className="btn-secondary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileEdit;
