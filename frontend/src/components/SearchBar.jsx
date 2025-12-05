import { useState } from 'react';

function SearchBar({ placeholder = "Search...", onSearch, filters = [] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilters, setSelectedFilters] = useState({});

  const handleSearch = (e) => {
    e.preventDefault();
    onSearch({ searchTerm, filters: selectedFilters });
  };

  const handleFilterChange = (filterName, value) => {
    setSelectedFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-[16px] p-4 shadow-sm transition-colors duration-300">
      <form onSubmit={handleSearch}>
        <div className="flex gap-3 mb-3">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={placeholder}
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#6366F1] transition-colors"
          />
          <button
            type="submit"
            className="btn-primary px-6"
          >
            Search
          </button>
        </div>
        
        {filters.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <select
                key={filter}
                onChange={(e) => handleFilterChange(filter, e.target.value)}
                className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#6366F1] transition-colors"
              >
                <option value="">{filter}</option>
                {/* Add filter options dynamically based on filter type */}
              </select>
            ))}
          </div>
        )}
      </form>
    </div>
  );
}

export default SearchBar;
