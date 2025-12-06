import { useState } from 'react';

function TagInput({ label, name, value = [], onChange, placeholder, required = false }) {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const tag = inputValue.trim();
      if (tag && !value.includes(tag)) {
        onChange({ target: { name, value: [...value, tag] } });
        setInputValue('');
      }
    } else if (e.key === 'Backspace' && !inputValue && value.length > 0) {
      onChange({ target: { name, value: value.slice(0, -1) } });
    }
  };

  const removeTag = (tagToRemove) => {
    onChange({ target: { name, value: value.filter(tag => tag !== tagToRemove) } });
  };

  return (
    <div>
      {label && (
        <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="input-field min-h-[48px] flex flex-wrap gap-2 p-2 bg-white dark:bg-gray-800">
        {value.map((tag, index) => (
          <span
            key={index}
            className="bg-[#FFC235] dark:bg-[#F59E0B] text-[#1A1A1A] dark:text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="hover:text-gray-700 dark:hover:text-gray-300 font-bold"
            >
              ×
            </button>
          </span>
        ))}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={value.length === 0 ? placeholder : ''}
          className="flex-1 min-w-[120px] outline-none bg-transparent text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-400"
        />
      </div>
    </div>
  );
}

export default TagInput;
