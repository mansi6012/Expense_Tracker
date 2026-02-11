import { useState } from 'react'
import { useSelector } from 'react-redux'
import { formatDate } from '../utils/formatters'

const ExportExpenses = ({ 
  expenses = [], 
  filteredExpenses = [],
  onClose = () => {}
}) => {
  const { currentMonth } = useSelector((state) => state.expense)
  const [exportOptions, setExportOptions] = useState({
    format: 'csv', // csv or json
    includeNotes: true,
    useFiltered: true, // export filtered results or all expenses
    dateRange: 'current', // current, all, custom
    customDateFrom: '',
    customDateTo: ''
  })
  const [isExporting, setIsExporting] = useState(false)

  const handleOptionChange = (key, value) => {
    setExportOptions(prev => ({ ...prev, [key]: value }))
  }

  const getExportData = () => {
    let dataToExport = exportOptions.useFiltered ? filteredExpenses : expenses
    
    // Apply date range filter if custom
    if (exportOptions.dateRange === 'custom') {
      if (exportOptions.customDateFrom) {
        dataToExport = dataToExport.filter(exp => exp.date >= exportOptions.customDateFrom)
      }
      if (exportOptions.customDateTo) {
        dataToExport = dataToExport.filter(exp => exp.date <= exportOptions.customDateTo)
      }
    }
    
    return dataToExport
  }

  const exportToCSV = (data) => {
    const headers = ['Date', 'Title', 'Category', 'Amount (₹)']
    if (exportOptions.includeNotes) {
      headers.push('Notes')
    }

    const csvContent = [
      headers.join(','),
      ...data.map(expense => {
        const row = [
          formatDate(expense.date),
          `"${expense.title.replace(/"/g, '""')}"`, // Escape quotes
          expense.category,
          expense.amount.toFixed(2)
        ]
        
        if (exportOptions.includeNotes) {
          const notes = expense.notes ? expense.notes.replace(/"/g, '""') : ''
          row.push(`"${notes}"`)
        }
        
        return row.join(',')
      })
    ].join('\n')

    return csvContent
  }

  const exportToJSON = (data) => {
    const exportData = {
      exportDate: new Date().toISOString(),
      totalExpenses: data.length,
      totalAmount: data.reduce((sum, exp) => sum + exp.amount, 0),
      expenses: data.map(expense => ({
        date: expense.date,
        title: expense.title,
        category: expense.category,
        amount: expense.amount,
        ...(exportOptions.includeNotes && expense.notes ? { notes: expense.notes } : {})
      }))
    }
    
    return JSON.stringify(exportData, null, 2)
  }

  const downloadFile = (content, filename, mimeType) => {
    const blob = new Blob([content], { type: mimeType })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  }

  const handleExport = async () => {
    setIsExporting(true)
    
    try {
      const data = getExportData()
      
      if (data.length === 0) {
        alert('No expenses to export!')
        return
      }

      const timestamp = new Date().toISOString().slice(0, 10)
      const baseName = `expenses_${timestamp}`
      
      if (exportOptions.format === 'csv') {
        const csvContent = exportToCSV(data)
        downloadFile(csvContent, `${baseName}.csv`, 'text/csv;charset=utf-8;')
      } else if (exportOptions.format === 'json') {
        const jsonContent = exportToJSON(data)
        downloadFile(jsonContent, `${baseName}.json`, 'application/json')
      }
      
      // Close modal after successful export
      setTimeout(() => {
        onClose()
      }, 500)
    } catch (error) {
      console.error('Export failed:', error)
      alert('Export failed. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  const previewData = getExportData()
  const previewStats = {
    count: previewData.length,
    total: previewData.reduce((sum, exp) => sum + exp.amount, 0),
    dateRange: previewData.length > 0 ? {
      from: Math.min(...previewData.map(exp => new Date(exp.date))),
      to: Math.max(...previewData.map(exp => new Date(exp.date)))
    } : null
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden max-w-2xl mx-auto">
      {/* Header */}
      <div className="bg-slate-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Export Expenses</h3>
              <p className="text-violet-300 text-sm">Download your expense data</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-all"
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Export Options */}
        <div className="space-y-4">
          {/* Format Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Export Format
            </label>
            <div className="flex gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="csv"
                  checked={exportOptions.format === 'csv'}
                  onChange={(e) => handleOptionChange('format', e.target.value)}
                  className="text-violet-600 focus:ring-violet-500"
                />
                <span className="text-sm font-medium">CSV (Excel compatible)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="json"
                  checked={exportOptions.format === 'json'}
                  onChange={(e) => handleOptionChange('format', e.target.value)}
                  className="text-violet-600 focus:ring-violet-500"
                />
                <span className="text-sm font-medium">JSON (Data format)</span>
              </label>
            </div>
          </div>

          {/* Data Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Data to Export
            </label>
            <div className="flex gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value={true}
                  checked={exportOptions.useFiltered === true}
                  onChange={() => handleOptionChange('useFiltered', true)}
                  className="text-violet-600 focus:ring-violet-500"
                />
                <span className="text-sm font-medium">Filtered Results ({filteredExpenses.length} items)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value={false}
                  checked={exportOptions.useFiltered === false}
                  onChange={() => handleOptionChange('useFiltered', false)}
                  className="text-violet-600 focus:ring-violet-500"
                />
                <span className="text-sm font-medium">All Expenses ({expenses.length} items)</span>
              </label>
            </div>
          </div>

          {/* Include Notes */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="includeNotes"
              checked={exportOptions.includeNotes}
              onChange={(e) => handleOptionChange('includeNotes', e.target.checked)}
              className="rounded text-violet-600 focus:ring-violet-500"
            />
            <label htmlFor="includeNotes" className="text-sm font-medium text-gray-700 cursor-pointer">
              Include notes in export
            </label>
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Date Range
            </label>
            <div className="space-y-3">
              <div className="flex gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value="current"
                    checked={exportOptions.dateRange === 'current'}
                    onChange={(e) => handleOptionChange('dateRange', e.target.value)}
                    className="text-violet-600 focus:ring-violet-500"
                  />
                  <span className="text-sm font-medium">Current Selection</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value="custom"
                    checked={exportOptions.dateRange === 'custom'}
                    onChange={(e) => handleOptionChange('dateRange', e.target.value)}
                    className="text-violet-600 focus:ring-violet-500"
                  />
                  <span className="text-sm font-medium">Custom Range</span>
                </label>
              </div>
              
              {exportOptions.dateRange === 'custom' && (
                <div className="grid grid-cols-2 gap-3 pl-6">
                  <input
                    type="date"
                    value={exportOptions.customDateFrom}
                    onChange={(e) => handleOptionChange('customDateFrom', e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500"
                    placeholder="From Date"
                  />
                  <input
                    type="date"
                    value={exportOptions.customDateTo}
                    onChange={(e) => handleOptionChange('customDateTo', e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500"
                    placeholder="To Date"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Preview Stats */}
        <div className="bg-gray-50 rounded-xl p-4">
          <h4 className="font-semibold text-gray-700 mb-2">Export Preview</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Total Expenses:</span>
              <span className="font-semibold ml-2">{previewStats.count}</span>
            </div>
            <div>
              <span className="text-gray-500">Total Amount:</span>
              <span className="font-semibold ml-2 text-green-600">₹{previewStats.total.toFixed(2)}</span>
            </div>
            {previewStats.dateRange && (
              <>
                <div>
                  <span className="text-gray-500">From:</span>
                  <span className="font-semibold ml-2">{formatDate(previewStats.dateRange.from.toISOString().slice(0, 10))}</span>
                </div>
                <div>
                  <span className="text-gray-500">To:</span>
                  <span className="font-semibold ml-2">{formatDate(previewStats.dateRange.to.toISOString().slice(0, 10))}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            onClick={handleExport}
            disabled={isExporting || previewStats.count === 0}
            className="flex-1 bg-slate-600 text-white py-3 px-6 rounded-xl hover:bg-slate-700 disabled:bg-gray-400 transition-all duration-300 font-semibold flex items-center justify-center gap-2"
          >
            {isExporting ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Exporting...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export {exportOptions.format.toUpperCase()}
              </>
            )}
          </button>
          <button
            onClick={onClose}
            className="px-6 py-3 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-all duration-300 font-semibold"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

export default ExportExpenses