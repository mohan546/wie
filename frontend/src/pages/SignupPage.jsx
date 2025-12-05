import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FormInput from '../components/FormInput';
import RoleSelector from '../components/RoleSelector';
import Dropdown from '../components/Dropdown';
import MultiSelect from '../components/MultiSelect';
import TagInput from '../components/TagInput';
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

  // ---------- Industry → Domain Mapping ----------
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
  // ---------- Static Options ----------
  const industryOptions = [
    'Technology', 'Healthcare', 'Finance', 'Education', 'Manufacturing',
    'Retail', 'Entertainment', 'Real Estate', 'Energy'
  ];

  const expertiseLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
  const companySizes = ['1-10', '11-50', '51-200', '201-500', '500+'];
  const investmentSectors = [
    'SaaS', 'FinTech', 'HealthTech', 'EdTech', 'E-commerce',
    'AI/ML', 'CleanTech', 'Biotech', 'Consumer Apps', 'Enterprise Software'
  ];

  // ---------- Dynamic Domain List ----------
  const dynamicDomains = formData.industryType
    ? industryDomainMapping[formData.industryType] || []
    : formData.industryRelated
      ? industryDomainMapping[formData.industryRelated] || []
      : [];

  // ---------- Input Handler ----------
  const handleChange = (e) => {
    const { name, value } = e.target;

    // Reset domain list when industry changes (expert or startup)
    if (name === 'industryType' || name === 'industryRelated') {
      setFormData(prev => ({
        ...prev,
        [name]: value,
        domains: [] // reset domains because new industry → new domain list
      }));
      return;
    }

    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // ---------- Role Handler ----------
  const handleRoleChange = (role) => {
    if (typeof role === 'string') {
      setFormData(prev => ({ ...prev, role, subRole: '' }));
    } else if (role && typeof role === 'object') {
      const { role: r = '', subRole = '' } = role;
      setFormData(prev => ({ ...prev, role: r, subRole }));
    }

    if (errors.role) setErrors(prev => ({ ...prev, role: '' }));
  };

  // ---------- Validation ----------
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

    // -------- Role-specific validation --------
    if (formData.role === 'expert') {
      if (!formData.industryType) newErrors.industryType = 'Industry type is required';
      if (formData.domains.length === 0) newErrors.domains = 'Select at least one domain';
      if (formData.skills.length === 0) newErrors.skills = 'Add at least one skill';
      if (!formData.expertiseLevel) newErrors.expertiseLevel = 'Expertise level is required';
    }

    if (formData.role === 'startup') {
      if (!formData.industryRelated) newErrors.industryRelated = 'Industry is required';
      if (formData.domains.length === 0) newErrors.domains = 'Select at least one domain';
      if (!formData.companySize) newErrors.companySize = 'Company size is required';
    }

    if (formData.role === 'vc') {
      if (!formData.investmentExperience) newErrors.investmentExperience = 'Investment experience is required';
      if (formData.investmentSectors.length === 0) newErrors.investmentSectors = 'Select at least one sector';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ---------- Submit ----------
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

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

  // ---------- Render Role-specific Fields ----------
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

            <MultiSelect
              label="Domain of Interest"
              name="domains"
              options={dynamicDomains}
              value={formData.domains}
              onChange={handleChange}
              required
            />

            <TagInput
              label="Skills"
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              placeholder="Add your skills..."
              required
            />

            <Dropdown
              label="Expertise Level"
              name="expertiseLevel"
              options={expertiseLevels}
              value={formData.expertiseLevel}
              onChange={handleChange}
              required
            />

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

            <MultiSelect
              label="Domains"
              name="domains"
              options={dynamicDomains}
              value={formData.domains}
              onChange={handleChange}
              required
            />

            <Dropdown
              label="Company Size"
              name="companySize"
              options={companySizes}
              value={formData.companySize}
              onChange={handleChange}
              required
            />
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
          </>
        );

      default:
        return null;
    }
  };

  // ---------- UI ----------
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F4F7FA] to-[#E8F0FE] py-12 px-4">
      <div className="max-w-3xl w-full mx-auto">

        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-[#004AAD] to-[#00A0E4] rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-2xl">C</span>
            </div>
            <h1 className="text-3xl font-bold text-[#004AAD]">CollabSphere</h1>
          </Link>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Create Your Account</h2>
          <p className="text-gray-600">Join the collaborative ecosystem today</p>
        </div>

        {/* Form Card */}
        <div className="card">
          <form onSubmit={handleSubmit}>

            <RoleSelector
              selectedRole={formData.role}
              selectedSubRole={formData.subRole}
              onRoleChange={handleRoleChange}
            />

            {errors.role && <p className="text-red-500 text-sm mb-4 -mt-2">{errors.role}</p>}

            <FormInput
              label="Username"
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              error={errors.username}
            />

            <FormInput
              label="Email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              error={errors.email}
            />

            <FormInput
              label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              error={errors.password}
            />

            <FormInput
              label="Confirm Password"
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              error={errors.confirmPassword}
            />

            {formData.role && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Additional Information</h3>
                {renderRoleSpecificFields()}
              </div>
            )}

            {errors.submit && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600">
                {errors.submit}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || !formData.role}
              className="btn-accent w-full mt-6 disabled:opacity-50"
            >
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-[#004AAD] font-semibold">Login</Link>
            </p>
          </div>
        </div>

        <div className="text-center mt-6">
          <Link to="/" className="text-gray-600 text-sm">← Back to Home</Link>
        </div>

      </div>
    </div>
  );
}

export default SignupPage;
