import { useState } from 'react';

function MultiSelect({ label, name, options, value = [], onChange, required = false, placeholder = 'Select options...', disabled = false }) {
  const [isOpen, setIsOpen] = useState(false);

  const handleToggle = (option) => {
    if (disabled) return;
    const newValue = value.includes(option)
      ? value.filter(item => item !== option)
      : [...value, option];
    onChange({ target: { name, value: newValue } });
  };

  return (
    <div>
      {label && (
        <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="relative">
        <div
          onClick={() => !disabled && setIsOpen(!isOpen)}
          className={`input-field ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} flex items-center justify-between min-h-[48px]`}
        >
          <div className="flex flex-wrap gap-2">
            {value.length > 0 ? (
              value.map((item, index) => (
                <span
                  key={index}
                  className="bg-[#004AAD] dark:bg-[#6366F1] text-white px-3 py-1 rounded-full text-sm flex items-center gap-2"
                >
                  {item}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!disabled) handleToggle(item);
                    }}
                    className="hover:text-gray-200"
                  >
                    ×
                  </button>
                </span>
              ))
            ) : (
              <span className="text-gray-400 dark:text-gray-500">{placeholder}</span>
            )}
          </div>
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
        
        {isOpen && !disabled && (
          <div className="absolute z-10 w-full mt-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-60 overflow-y-auto">
            {options.length > 0 ? (
              options.map((option, index) => (
                <div
                  key={index}
                  onClick={() => handleToggle(option)}
                  className={`px-4 py-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-3 ${
                    value.includes(option) ? 'bg-blue-50 dark:bg-blue-900/30' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={value.includes(option)}
                    onChange={() => {}}
                    className="w-4 h-4 text-[#004AAD] focus:ring-[#004AAD]"
                  />
                  <span className={`${value.includes(option) ? 'font-medium text-[#004AAD] dark:text-[#6366F1]' : 'text-gray-700 dark:text-gray-300'}`}>
                    {option}
                  </span>
                </div>
              ))
            ) : (
              <div className="px-4 py-3 text-gray-500 dark:text-gray-400 text-center">
                No options available
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default MultiSelect;
