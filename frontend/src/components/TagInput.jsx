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
    <div className="mb-4">
      <label className="block text-gray-700 font-medium mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="input-field min-h-[48px] flex flex-wrap gap-2 p-2">
        {value.map((tag, index) => (
          <span
            key={index}
            className="bg-[#FFC235] text-[#1A1A1A] px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="hover:text-gray-700 font-bold"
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
          className="flex-1 min-w-[120px] outline-none bg-transparent"
        />
      </div>
      <p className="text-xs text-gray-500 mt-1">Press Enter or comma to add tags</p>
    </div>
  );
}

export default TagInput;
