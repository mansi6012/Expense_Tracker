import { useState, useEffect } from 'react'

const SearchFilter = ({ 
  expenses = [], 
  onFilteredExpenses = () => {}, 
  categories = [] 
}) => {
  const [filters, setFilters] = useState({
    searchText: '',
    category: '',
    dateFrom: '',
    dateTo: '',
    amountMin: '',
    amountMax: '',
    sortBy: 'date-desc' // date-desc, date-asc, amount-desc, amount-asc
  })
  const [isExpanded, setIsExpanded] = useState(false)

  useEffect(() => {
    let filtered = [...expenses]

    // Text search (title and notes)
    if (filters.searchText) {
      const searchLower = filters.searchText.toLowerCase()
      filtered = filtered.filter(expense => 
        expense.title.toLowerCase().includes(searchLower) ||
        (expense.notes && expense.notes.toLowerCase().includes(searchLower))
      )
    }

    // Category filter
    if (filters.category) {
      filtered = filtered.filter(expense => expense.category === filters.category)
    }

    // Date range filter
    if (filters.dateFrom) {
      filtered = filtered.filter(expense => expense.date >= filters.dateFrom)
    }
    if (filters.dateTo) {
      filtered = filtered.filter(expense => expense.date <= filters.dateTo)
    }

    // Amount range filter
    if (filters.amountMin) {
      filtered = filtered.filter(expense => expense.amount >= parseFloat(filters.amountMin))
    }
    if (filters.amountMax) {
      filtered = filtered.filter(expense => expense.amount <= parseFloat(filters.amountMax))
    }

    // Sorting
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'date-asc':
          return new Date(a.date) - new Date(b.date)
        case 'date-desc':
          return new Date(b.date) - new Date(a.date)
        case 'amount-asc':
          return a.amount - b.amount
        case 'amount-desc':
          return b.amount - a.amount
        default:
          return new Date(b.date) - new Date(a.date)
      }
    })

    onFilteredExpenses(filtered)
  }, [filters, expenses, onFilteredExpenses])

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const clearFilters = () => {
    setFilters({
      searchText: '',
      category: '',
      dateFrom: '',
      dateTo: '',
      amountMin: '',
      amountMax: '',
      sortBy: 'date-desc'
    })
  }

  const hasActiveFilters = Object.values(filters).some(value => value !== '' && value !== 'date-desc')
  const activeFilterCount = Object.entries(filters).filter(([key, value]) => 
    value !== '' && value !== 'date-desc'
  ).length

  return (
    <div className="glass rounded-2xl shadow-soft border border-white/20 backdrop-blur-xl overflow-hidden">
      {/* Header */}
      <div className="bg-slate-700 p-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Search & Filter</h3>
              {activeFilterCount > 0 && (
                <p className="text-violet-300 text-sm">
                  {activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''} active
                </p>
              )}
            </div>
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center hover:bg-white/30 transition-all shadow-lg"
          >
            <svg
              className={`w-6 h-6 text-white transform transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="p-6 space-y-4">
          {/* Search Text */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Search in title & notes
            </label>
            <div className="relative">
              <input
                type="text"
                value={filters.searchText}
                onChange={(e) => handleFilterChange('searchText', e.target.value)}
                placeholder="Search expenses..."
                className="w-full pl-10 pr-4 py-3 bg-white/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-violet-500 focus:bg-white transition-all duration-300"
              />
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Category Filter */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Category
              </label>
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="w-full px-4 py-3 bg-white/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-violet-500 focus:bg-white transition-all duration-300"
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Sort By */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Sort by
              </label>
              <select
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                className="w-full px-4 py-3 bg-white/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-violet-500 focus:bg-white transition-all duration-300"
              >
                <option value="date-desc">Newest First</option>
                <option value="date-asc">Oldest First</option>
                <option value="amount-desc">Highest Amount</option>
                <option value="amount-asc">Lowest Amount</option>
              </select>
            </div>
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Date Range
            </label>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                placeholder="From Date"
                className="w-full px-4 py-3 bg-white/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-violet-500 focus:bg-white transition-all duration-300"
              />
              <input
                type="date"
                value={filters.dateTo}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                placeholder="To Date"
                className="w-full px-4 py-3 bg-white/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-violet-500 focus:bg-white transition-all duration-300"
              />
            </div>
          </div>

          {/* Amount Range */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Amount Range
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">₹</span>
                <input
                  type="number"
                  value={filters.amountMin}
                  onChange={(e) => handleFilterChange('amountMin', e.target.value)}
                  placeholder="Min Amount"
                  min="0"
                  className="w-full pl-8 pr-4 py-3 bg-white/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-violet-500 focus:bg-white transition-all duration-300"
                />
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">₹</span>
                <input
                  type="number"
                  value={filters.amountMax}
                  onChange={(e) => handleFilterChange('amountMax', e.target.value)}
                  placeholder="Max Amount"
                  min="0"
                  className="w-full pl-8 pr-4 py-3 bg-white/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-violet-500 focus:bg-white transition-all duration-300"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {hasActiveFilters && (
            <div className="flex justify-end pt-2">
              <button
                onClick={clearFilters}
                className="px-4 py-2 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-all duration-300 flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Clear Filters
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default SearchFilter