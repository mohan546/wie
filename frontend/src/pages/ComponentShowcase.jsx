import FormInput from '../components/FormInput';
import Dropdown from '../components/Dropdown';
import MultiSelect from '../components/MultiSelect';
import TagInput from '../components/TagInput';
import RoleSelector from '../components/RoleSelector';
import { useState } from 'react';
import { Link } from 'react-router-dom';

function ComponentShowcase() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: '',
    industry: '',
    domains: [],
    skills: []
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const industryOptions = ['Technology', 'Healthcare', 'Finance', 'Education'];
  const domainOptions = ['Web Development', 'Mobile Development', 'Data Science', 'AI/ML'];

  return (
    <div className="min-h-screen bg-[#F4F7FA] py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <Link to="/" className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-[#004AAD] to-[#00A0E4] rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-2xl">C</span>
            </div>
            <h1 className="text-3xl font-bold text-[#004AAD]">CollabSphere</h1>
          </Link>
          <h2 className="text-4xl font-bold text-gray-800 mb-4">Component Showcase</h2>
          <p className="text-gray-600 text-lg">
            Interactive demo of all authentication form components
          </p>
        </div>

        {/* Components Grid */}
        <div className="space-y-8">
          
          {/* Role Selector */}
          <div className="card">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Role Selector</h3>
            <RoleSelector 
              selectedRole={formData.role}
              onRoleChange={(role) => setFormData(prev => ({ ...prev, role }))}
            />
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                Selected: <span className="font-semibold">{formData.role || 'None'}</span>
              </p>
            </div>
          </div>

          {/* Form Inputs */}
          <div className="card">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Form Inputs</h3>
            
            <FormInput
              label="Email Address"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your.email@example.com"
              required
            />

            <FormInput
              label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />

            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">
                Email: <span className="font-semibold">{formData.email || 'Not entered'}</span>
              </p>
              <p className="text-sm text-gray-600">
                Password: <span className="font-semibold">{formData.password ? '••••••••' : 'Not entered'}</span>
              </p>
            </div>
          </div>

          {/* Dropdown */}
          <div className="card">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Dropdown Select</h3>
            
            <Dropdown
              label="Industry Type"
              name="industry"
              options={industryOptions}
              value={formData.industry}
              onChange={handleChange}
              required
            />

            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                Selected: <span className="font-semibold">{formData.industry || 'None'}</span>
              </p>
            </div>
          </div>

          {/* Multi Select */}
          <div className="card">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Multi Select</h3>
            
            <MultiSelect
              label="Domains of Interest"
              name="domains"
              options={domainOptions}
              value={formData.domains}
              onChange={handleChange}
              required
            />

            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">
                Selected ({formData.domains.length}):
              </p>
              <div className="flex flex-wrap gap-2">
                {formData.domains.length > 0 ? (
                  formData.domains.map((domain, idx) => (
                    <span key={idx} className="bg-[#004AAD] text-white px-3 py-1 rounded-full text-sm">
                      {domain}
                    </span>
                  ))
                ) : (
                  <span className="text-gray-500 text-sm">None selected</span>
                )}
              </div>
            </div>
          </div>

          {/* Tag Input */}
          <div className="card">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Tag Input</h3>
            
            <TagInput
              label="Skills"
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              placeholder="Type a skill and press Enter..."
              required
            />

            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">
                Added ({formData.skills.length}):
              </p>
              <div className="flex flex-wrap gap-2">
                {formData.skills.length > 0 ? (
                  formData.skills.map((skill, idx) => (
                    <span key={idx} className="bg-[#FFC235] text-[#1A1A1A] px-3 py-1 rounded-full text-sm font-medium">
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-gray-500 text-sm">No skills added</span>
                )}
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="card">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Buttons</h3>
            
            <div className="grid md:grid-cols-3 gap-4">
              <button className="btn-primary">
                Primary Button
              </button>
              <button className="btn-secondary">
                Secondary Button
              </button>
              <button className="btn-accent">
                Accent Button
              </button>
            </div>

            <div className="mt-6">
              <button className="btn-primary w-full" disabled>
                Disabled Button
              </button>
            </div>
          </div>

          {/* Color Palette */}
          <div className="card">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Brand Colors</h3>
            
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="w-full h-24 bg-[#004AAD] rounded-lg mb-2"></div>
                <p className="font-semibold text-gray-800">Primary</p>
                <p className="text-sm text-gray-600">#004AAD</p>
              </div>
              <div className="text-center">
                <div className="w-full h-24 bg-[#00A0E4] rounded-lg mb-2"></div>
                <p className="font-semibold text-gray-800">Secondary</p>
                <p className="text-sm text-gray-600">#00A0E4</p>
              </div>
              <div className="text-center">
                <div className="w-full h-24 bg-[#FFC235] rounded-lg mb-2"></div>
                <p className="font-semibold text-gray-800">Accent</p>
                <p className="text-sm text-gray-600">#FFC235</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <div className="text-center">
                <div className="w-full h-24 bg-[#F4F7FA] rounded-lg mb-2 border border-gray-200"></div>
                <p className="font-semibold text-gray-800">Background</p>
                <p className="text-sm text-gray-600">#F4F7FA</p>
              </div>
              <div className="text-center">
                <div className="w-full h-24 bg-[#1A1A1A] rounded-lg mb-2"></div>
                <p className="font-semibold text-gray-800">Text</p>
                <p className="text-sm text-gray-600">#1A1A1A</p>
              </div>
            </div>
          </div>

        </div>

        {/* Back Link */}
        <div className="text-center mt-12">
          <Link to="/" className="text-[#004AAD] hover:text-[#00A0E4] font-semibold">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ComponentShowcase;
