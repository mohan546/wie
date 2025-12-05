import { useState } from 'react';

function MultiSelect({ label, name, options, value = [], onChange, required = false }) {
  const [isOpen, setIsOpen] = useState(false);

  const handleToggle = (option) => {
    const newValue = value.includes(option)
      ? value.filter(item => item !== option)
      : [...value, option];
    onChange({ target: { name, value: newValue } });
  };

  return (
    <div className="mb-4">
      <label className="block text-gray-700 font-medium mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        <div
          onClick={() => setIsOpen(!isOpen)}
          className="input-field cursor-pointer flex items-center justify-between min-h-[48px]"
        >
          <div className="flex flex-wrap gap-2">
            {value.length > 0 ? (
              value.map((item, index) => (
                <span
                  key={index}
                  className="bg-[#004AAD] text-white px-3 py-1 rounded-full text-sm flex items-center gap-2"
                >
                  {item}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggle(item);
                    }}
                    className="hover:text-gray-200"
                  >
                    ×
                  </button>
                </span>
              ))
            ) : (
              <span className="text-gray-400">Select options...</span>
            )}
          </div>
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
        
        {isOpen && (
          <div className="absolute z-10 w-full mt-2 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
            {options.map((option, index) => (
              <div
                key={index}
                onClick={() => handleToggle(option)}
                className={`px-4 py-3 cursor-pointer hover:bg-gray-50 flex items-center gap-3 ${
                  value.includes(option) ? 'bg-blue-50' : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={value.includes(option)}
                  onChange={() => {}}
                  className="w-4 h-4 text-[#004AAD] focus:ring-[#004AAD]"
                />
                <span className={value.includes(option) ? 'font-medium text-[#004AAD]' : ''}>
                  {option}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MultiSelect;
