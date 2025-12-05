import { useState, useEffect } from 'react';

function RoleSelector({ selectedRole, selectedSubRole, onRoleChange }) {
  const [localSubRole, setLocalSubRole] = useState('');
  const roles = [
    {
      id: 'expert',
      label: 'Industry Expert / Student / Freelancer',
      icon: '👨‍💼',
      description: 'Individual contributors and professionals'
    },
    {
      id: 'startup',
      label: 'Startup / Organisation',
      icon: '🏢',
      description: 'Companies and organizations'
    },
    {
      id: 'vc',
      label: 'Venture Capitalist',
      icon: '💼',
      description: 'Investors and funding partners'
    }
  ];

  const expertSub = [
    { id: 'industry_expert', label: 'Industry Expert' },
    { id: 'student', label: 'Student' },
    { id: 'freelancer', label: 'Freelancer' }
  ];

  const startupSub = [
    { id: 'startup', label: 'Startup' },
    { id: 'organisation', label: 'Organisation' }
  ];

  useEffect(() => {
    // keep local select value in sync with parent prop
    setLocalSubRole(selectedSubRole || '');
  }, [selectedSubRole, selectedRole]);

  return (
    <div className="mb-6">
      <label className="block text-gray-700 font-semibold mb-4 text-lg">
        Select Your Role <span className="text-red-500">*</span>
      </label>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {roles.map((role) => (
          <button
            key={role.id}
            type="button"
            onClick={() => {
              // reset local subrole when main role changes
              setLocalSubRole('');
              // inform parent that main role changed, no subRole selected yet
              onRoleChange({ role: role.id, subRole: '' });
            }}
            className={`p-5 rounded-2xl border-2 transition-all duration-300 text-left ${
              selectedRole === role.id
                ? 'border-[#004AAD] bg-blue-50 shadow-lg scale-105'
                : 'border-gray-200 hover:border-[#00A0E4] hover:shadow-md'
            }`}
          >
            <div className="text-4xl mb-3">{role.icon}</div>
            <h3 className={`font-semibold mb-1 ${selectedRole === role.id ? 'text-[#004AAD]' : 'text-gray-800'}`}>
              {role.label}
            </h3>
            <p className="text-sm text-gray-600">{role.description}</p>
          </button>
        ))}
      </div>

      {/* Sub-option selector rendered below the cards */}
      <div className="mt-4">
        {selectedRole === 'expert' && (
          <div className="w-full">
            <label className="block text-sm text-gray-600 mb-2">I am a</label>
            <select
              className="w-full p-2 border rounded-lg"
              value={selectedSubRole || localSubRole}
              onChange={(e) => {
                const val = e.target.value;
                setLocalSubRole(val);
                onRoleChange({ role: 'expert', subRole: val });
              }}
            >
              <option value="">Select...</option>
              {expertSub.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </div>
        )}

        {selectedRole === 'startup' && (
          <div className="w-full">
            <label className="block text-sm text-gray-600 mb-2">Type</label>
            <select
              className="w-full p-2 border rounded-lg"
              value={selectedSubRole || localSubRole}
              onChange={(e) => {
                const val = e.target.value;
                setLocalSubRole(val);
                onRoleChange({ role: 'startup', subRole: val });
              }}
            >
              <option value="">Select...</option>
              {startupSub.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );
}

export default RoleSelector;
