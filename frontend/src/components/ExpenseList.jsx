import { useState } from 'react'
import { useSelector } from 'react-redux'
import VirtualList from './VirtualList'
import { formatDate, getCategoryColor } from '../utils/formatters'

const ExpenseList = () => {
  const { expenses, loading } = useSelector((state) => state.expense)
  const [isCollapsed, setIsCollapsed] = useState(false)

  const categoryIcons = {
    'Food': '🍔',
    'Transport': '🚗',
    'Entertainment': '🎬',
    'Shopping': '🛍️',
    'Bills': '💡',
    'Health': '⚕️',
    'Other': '📌'
  }

  if (loading) {
    return (
      <div className="glass rounded-2xl shadow-soft p-6 border border-white/20 backdrop-blur-xl">
        <div className="flex items-center justify-center py-8">
          <div className="spinner"></div>
        </div>
      </div>
    )
  }

  if (!expenses || expenses.length === 0) {
    return (
      <div className="glass rounded-2xl shadow-soft p-6 border border-white/20 backdrop-blur-xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gradient-primary rounded-xl flex items-center justify-center shadow-lg">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold gradient-text">Recent Expenses</h2>
        </div>
        <div className="text-center py-12">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
          </div>
          <p className="text-gray-500 font-medium">No expenses found</p>
          <p className="text-gray-400 text-sm mt-1">Start by adding your first expense!</p>
        </div>
      </div>
    )
  }

  const renderExpenseItem = (expense) => (
    <div className="group bg-white/60 hover:bg-white border border-gray-100 rounded-xl p-4 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-pointer">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1">
          {/* Category Icon */}
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getCategoryColor(expense.category).replace('bg-', 'from-').replace('-100', '-400')} to-${getCategoryColor(expense.category).split('-')[1]}-500 flex items-center justify-center flex-shrink-0 shadow-md`}>
            <span className="text-2xl">{categoryIcons[expense.category] || '📌'}</span>
          </div>
          
          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h3 className="font-bold text-gray-800 text-base truncate">{expense.title}</h3>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getCategoryColor(expense.category)} shadow-sm`}>
                {expense.category}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="font-medium">{formatDate(expense.date)}</span>
            </div>
            {expense.notes && (
              <p className="text-sm text-gray-600 line-clamp-2">{expense.notes}</p>
            )}
          </div>
        </div>

        {/* Amount */}
        <div className="flex flex-col items-end gap-1">
          <div className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            ₹{expense.amount.toFixed(2)}
          </div>
          <div className="w-12 h-1 bg-gradient-primary rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </div>
      </div>
    </div>
  )

  const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0)

  return (
    <div className="glass rounded-2xl shadow-soft border border-white/20 backdrop-blur-xl overflow-hidden card-hover">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-500 to-secondary-500 p-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Recent Expenses</h2>
              <p className="text-white/80 text-sm mt-0.5">{expenses.length} transaction{expenses.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center hover:bg-white/30 transition-all shadow-lg"
            aria-label={isCollapsed ? 'Expand' : 'Collapse'}
          >
            <svg
              className={`w-6 h-6 text-white transform transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
        
        {/* Total Amount */}
        <div className="mt-4 p-4 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
          <p className="text-white/80 text-sm font-medium mb-1">Total Spent</p>
          <p className="text-3xl font-bold text-white">₹{totalAmount.toFixed(2)}</p>
        </div>
      </div>

      {/* Expenses List */}
      {!isCollapsed && (
        <div className="p-6">
          {expenses.length > 10 ? (
            <VirtualList
              items={expenses}
              itemHeight={100}
              containerHeight={500}
              renderItem={renderExpenseItem}
            />
          ) : (
            <div className="space-y-3">
              {expenses.map((expense) => (
                <div key={expense._id}>
                  {renderExpenseItem(expense)}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ExpenseList
