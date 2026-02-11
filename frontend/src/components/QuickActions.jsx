import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { addExpenseRequest } from '../redux/expense/expenseSlice'
import { useToast } from '../contexts/ToastContext'

const QuickActions = () => {
  const dispatch = useDispatch()
  const { addToast } = useToast()
  const [isExpanded, setIsExpanded] = useState(false)

  // Quick expense templates
  const quickExpenses = [
    { title: 'Coffee', amount: 50, category: 'Food', icon: '☕' },
    { title: 'Lunch', amount: 200, category: 'Food', icon: '🍽️' },
    { title: 'Gas', amount: 100, category: 'Transport', icon: '⛽' },
    { title: 'Taxi', amount: 150, category: 'Transport', icon: '🚕' },
    { title: 'Groceries', amount: 500, category: 'Shopping', icon: '🛒' },
    { title: 'Medicine', amount: 300, category: 'Health', icon: '💊' }
  ]

  const handleQuickExpense = (template) => {
    const expense = {
      ...template,
      date: new Date().toISOString().slice(0, 10),
      notes: `Quick add - ${template.title}`
    }
    
    dispatch(addExpenseRequest(expense))
    addToast({ 
      message: `₹${template.amount} ${template.title} added successfully!`, 
      type: 'success' 
    })
  }

  return (
    <div className="glass rounded-2xl shadow-soft border border-white/20 backdrop-blur-xl overflow-hidden">
      {/* Header */}
      <div className="bg-slate-700 p-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Quick Actions</h3>
              <p className="text-violet-300 text-sm">Add common expenses instantly</p>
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
        <div className="p-6">
          {/* Quick Expense Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
            {quickExpenses.map((expense, index) => (
              <button
                key={index}
                onClick={() => handleQuickExpense(expense)}
                className="group p-4 bg-white/60 hover:bg-white border border-gray-100 rounded-xl transition-all duration-300 hover:shadow-lg hover:-translate-y-1 text-left"
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">{expense.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 text-sm truncate">{expense.title}</p>
                    <p className="text-xs text-gray-500">{expense.category}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-slate-600">₹{expense.amount}</span>
                  <svg className="w-4 h-4 text-gray-400 group-hover:text-slate-600 transform group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </div>
              </button>
            ))}
          </div>

          {/* Quick Actions Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Today's Budget Progress */}
            <div className="bg-gradient-to-r from-violet-100 to-purple-100 rounded-xl p-4 border border-violet-200">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">🎯</span>
                <span className="text-sm font-semibold text-violet-700">Today's Budget</span>
              </div>
              <div className="text-sm text-gray-600">
                <div className="w-full bg-violet-200 rounded-full h-2 mb-1">
                  <div className="bg-violet-500 h-2 rounded-full w-3/5"></div>
                </div>
                <span className="text-xs">₹250 of ₹400 used</span>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-gradient-to-r from-green-100 to-emerald-100 rounded-xl p-4 border border-green-200">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">📊</span>
                <span className="text-sm font-semibold text-green-700">This Week</span>
              </div>
              <div className="text-sm">
                <p className="text-green-800 font-bold">15 expenses</p>
                <p className="text-xs text-green-600">₹3,450 total</p>
              </div>
            </div>

            {/* Streak Counter */}
            <div className="bg-gradient-to-r from-orange-100 to-yellow-100 rounded-xl p-4 border border-orange-200">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">🔥</span>
                <span className="text-sm font-semibold text-orange-700">Tracking Streak</span>
              </div>
              <div className="text-sm">
                <p className="text-orange-800 font-bold">12 days</p>
                <p className="text-xs text-orange-600">Keep it going!</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default QuickActions