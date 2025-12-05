function RoleSelector({ selectedRole, onRoleChange }) {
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
            onClick={() => onRoleChange(role.id)}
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
    </div>
  );
}

export default RoleSelector;
