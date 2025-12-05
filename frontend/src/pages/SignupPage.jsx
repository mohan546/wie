import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FormInput from '../components/FormInput';
import RoleSelector from '../components/RoleSelector';
import Dropdown from '../components/Dropdown';
import MultiSelect from '../components/MultiSelect';
import TagInput from '../components/TagInput';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';

function SignupPage() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
    subRole: '',
    // Expert/Student/Freelancer fields
    industryType: '',
    domains: [],
    skills: [],
    expertiseLevel: '',
    tools: [],
    // Startup/Organization fields
    industryRelated: '',
    companySize: '',
    // VC fields
    investmentExperience: '',
    investmentSectors: []
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // Options for dropdowns and multi-selects
  const industryOptions = [
    'Technology', 'Healthcare', 'Finance', 'Education', 'Manufacturing',
    'Retail', 'Entertainment', 'Real Estate', 'Agriculture', 'Energy'
  ];

  const domainOptions = [
    'Web Development', 'Mobile Development', 'Data Science', 'AI/ML',
    'Cloud Computing', 'Cybersecurity', 'DevOps', 'UI/UX Design',
    'Blockchain', 'IoT', 'Game Development', 'Digital Marketing'
  ];

  const expertiseLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
  const companySizes = ['1-10', '11-50', '51-200', '201-500', '500+'];
  const investmentSectors = [
    'SaaS', 'FinTech', 'HealthTech', 'EdTech', 'E-commerce',
    'AI/ML', 'CleanTech', 'Biotech', 'Consumer Apps', 'Enterprise Software'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleRoleChange = (role) => {
    // role can be a string or an object { role, subRole }
    if (typeof role === 'string') {
      setFormData(prev => ({ ...prev, role, subRole: '' }));
    } else if (role && typeof role === 'object') {
      const { role: r = '', subRole = '' } = role;
      setFormData(prev => ({ ...prev, role: r, subRole }));
    }
    if (errors.role) {
      setErrors(prev => ({ ...prev, role: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.role) newErrors.role = 'Please select your role';
    if (!formData.username) newErrors.username = 'Username is required';
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Role-specific validation
    if (formData.role === 'expert') {
      if (!formData.industryType) newErrors.industryType = 'Industry type is required';
      if (formData.domains.length === 0) newErrors.domains = 'Select at least one domain';
      if (formData.skills.length === 0) newErrors.skills = 'Add at least one skill';
      if (!formData.expertiseLevel) newErrors.expertiseLevel = 'Expertise level is required';
    } else if (formData.role === 'startup') {
      if (!formData.industryRelated) newErrors.industryRelated = 'Industry is required';
      if (formData.domains.length === 0) newErrors.domains = 'Select at least one domain';
      if (!formData.companySize) newErrors.companySize = 'Company size is required';
    } else if (formData.role === 'vc') {
      if (!formData.investmentExperience) newErrors.investmentExperience = 'Investment experience is required';
      if (formData.investmentSectors.length === 0) newErrors.investmentSectors = 'Select at least one sector';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      await signup(formData);
      navigate('/dashboard');
    } catch (error) {
      setErrors({ submit: error.response?.data?.message || 'Signup failed. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const renderRoleSpecificFields = () => {
    switch (formData.role) {
      case 'expert':
        return (
          <>
            <Dropdown
              label="Industry Type"
              name="industryType"
              options={industryOptions}
              value={formData.industryType}
              onChange={handleChange}
              required
            />
            {errors.industryType && <p className="text-red-500 text-sm -mt-2 mb-4">{errors.industryType}</p>}

            <MultiSelect
              label="Domain of Interest"
              name="domains"
              options={domainOptions}
              value={formData.domains}
              onChange={handleChange}
              required
            />
            {errors.domains && <p className="text-red-500 text-sm -mt-2 mb-4">{errors.domains}</p>}

            <TagInput
              label="Skills"
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              placeholder="Add your skills..."
              required
            />
            {errors.skills && <p className="text-red-500 text-sm -mt-2 mb-4">{errors.skills}</p>}

            <Dropdown
              label="Expertise Level"
              name="expertiseLevel"
              options={expertiseLevels}
              value={formData.expertiseLevel}
              onChange={handleChange}
              required
            />
            {errors.expertiseLevel && <p className="text-red-500 text-sm -mt-2 mb-4">{errors.expertiseLevel}</p>}

            <TagInput
              label="Tools Known"
              name="tools"
              value={formData.tools}
              onChange={handleChange}
              placeholder="Add tools you're proficient with..."
            />
          </>
        );

      case 'startup':
        return (
          <>
            <Dropdown
              label="Industry Related"
              name="industryRelated"
              options={industryOptions}
              value={formData.industryRelated}
              onChange={handleChange}
              required
            />
            {errors.industryRelated && <p className="text-red-500 text-sm -mt-2 mb-4">{errors.industryRelated}</p>}

            <MultiSelect
              label="Domains"
              name="domains"
              options={domainOptions}
              value={formData.domains}
              onChange={handleChange}
              required
            />
            {errors.domains && <p className="text-red-500 text-sm -mt-2 mb-4">{errors.domains}</p>}

            <Dropdown
              label="Company Size"
              name="companySize"
              options={companySizes}
              value={formData.companySize}
              onChange={handleChange}
              required
            />
            {errors.companySize && <p className="text-red-500 text-sm -mt-2 mb-4">{errors.companySize}</p>}
          </>
        );

      case 'vc':
        return (
          <>
            <FormInput
              label="Years of Investment Experience"
              type="number"
              name="investmentExperience"
              value={formData.investmentExperience}
              onChange={handleChange}
              placeholder="Enter years of experience"
              required
              error={errors.investmentExperience}
            />

            <MultiSelect
              label="Investment Sectors"
              name="investmentSectors"
              options={investmentSectors}
              value={formData.investmentSectors}
              onChange={handleChange}
              required
            />
            {errors.investmentSectors && <p className="text-red-500 text-sm -mt-2 mb-4">{errors.investmentSectors}</p>}
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gradient-to-br dark:from-gray-900 dark:to-gray-800 py-12 px-4 transition-colors duration-300">
      <div className="max-w-3xl w-full mx-auto">
        {/* Theme Toggle - Fixed Position */}
        <div className="fixed top-6 right-6 z-50">
          <ThemeToggle />
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-2xl">C</span>
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] bg-clip-text text-transparent">CollabSphere</h1>
          </Link>
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Create Your Account</h2>
          <p className="text-gray-600 dark:text-gray-400">Join the collaborative ecosystem today</p>
        </div>

        {/* Signup Form Card */}
        <div className="card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 transition-colors duration-300">
          <form onSubmit={handleSubmit}>
            {/* Role Selector */}
            <RoleSelector 
              selectedRole={formData.role}
              selectedSubRole={formData.subRole}
              onRoleChange={handleRoleChange}
            />
            {errors.role && <p className="text-red-500 text-sm mb-4 -mt-2">{errors.role}</p>}

            {/* Common Fields */}
            <FormInput
              label="Username"
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Choose a username"
              required
              error={errors.username}
            />

            <FormInput
              label="Email Address"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your.email@example.com"
              required
              error={errors.email}
            />

            <FormInput
              label="Create Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Minimum 8 characters"
              required
              error={errors.password}
            />

            <FormInput
              label="Confirm Password"
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter your password"
              required
              error={errors.confirmPassword}
            />

            {/* Role-Specific Fields */}
            {formData.role && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Additional Information</h3>
                {renderRoleSpecificFields()}
              </div>
            )}

            {/* Submit Error */}
            {errors.submit && (
              <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
                {errors.submit}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || !formData.role}
              className="btn-accent w-full mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-600 dark:text-gray-400">
              Already have an account?{' '}
              <Link to="/login" className="text-[#6366F1] hover:text-[#8B5CF6] font-semibold transition-colors">
                Login
              </Link>
            </p>
          </div>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <Link to="/" className="text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 text-sm transition-colors">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default SignupPage;
