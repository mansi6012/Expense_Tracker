import { useState, useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import PropTypes from 'prop-types'
import { setBudgetRequest, fetchBudgetRequest, fetchAlertRequest } from '../redux/expense/expenseSlice'
import { useToast } from '../contexts/ToastContext'

const BudgetAlert = ({ totalSpent: propTotalSpent, limit: propLimit, breached: propBreached }) => {
  const dispatch = useDispatch()
  const { addToast } = useToast()
  const { budget: reduxBudget, alert: reduxAlert, currentMonth } = useSelector((state) => state.expense)
  const [budgetInput, setBudgetInput] = useState('')
  const [showForm, setShowForm] = useState(false)
  const prevAlertRef = useRef(null)

  // Use props if provided (for team expenses), otherwise use Redux state (for personal expenses)
  const isTeamMode = propTotalSpent !== undefined && propLimit !== undefined
  const budget = isTeamMode ? { limit: propLimit } : reduxBudget
  const alert = isTeamMode ? { totalSpent: propTotalSpent, limit: propLimit, breached: propBreached } : reduxAlert

  useEffect(() => {
    // Only fetch personal budget/alert if not in team mode
    if (!isTeamMode) {
      dispatch(fetchBudgetRequest(currentMonth))
      dispatch(fetchAlertRequest(currentMonth))
    }
  }, [currentMonth, dispatch, isTeamMode])

  useEffect(() => {
    // Check if budget was just exceeded
    if (alert && budget && alert.breached) {
      const wasNotExceeded = prevAlertRef.current === null || !prevAlertRef.current.breached
      const isNowExceeded = alert.breached
      const exceededAmount = alert.totalSpent - alert.limit
      
      if (wasNotExceeded && isNowExceeded && exceededAmount > 0) {
        // Show alert toast when budget is first exceeded (only if exceeded amount > 0)
        addToast({
          message: `🚨 ALERT! You have exceeded your monthly budget by ₹${exceededAmount.toFixed(2)}!`,
          type: 'error',
          duration: 5000
        })
      }
    }
    prevAlertRef.current = alert
  }, [alert, budget, addToast])

  const handleSetBudget = (e) => {
    e.preventDefault()
    if (!budgetInput || parseFloat(budgetInput) <= 0) {
      addToast({ message: 'Please enter a valid budget amount', type: 'error' })
      return
    }
    dispatch(setBudgetRequest({ month: currentMonth, limit: parseFloat(budgetInput) }))
    addToast({ message: 'Budget set successfully!', type: 'success' })
    setBudgetInput('')
    setShowForm(false)
  }

  const getPercentage = () => {
    if (!alert || !alert.limit) return 0
    return Math.min((alert.totalSpent / alert.limit) * 100, 100)
  }

  const percentage = getPercentage()
  const isNearLimit = percentage >= 80 && percentage < 100
  const isOverLimit = percentage >= 100

  return (
    <div className={`glass rounded-2xl shadow-soft border border-white/20 backdrop-blur-xl p-6 transition-all duration-300 card-hover ${isOverLimit ? 'animate-pulse-slow border-danger-500' : ''}`}>
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-primary rounded-xl flex items-center justify-center shadow-lg">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 8h6m-5 0a3 3 0 110 6H9l3 3m-3-6h6m6 1a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold gradient-text">Monthly Budget</h2>
        </div>
        {!isTeamMode && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-primary-100 text-primary-700 rounded-xl hover:bg-primary-200 transition-all font-semibold text-sm shadow-sm hover:shadow-md"
          >
            {budget ? '✏️ Update' : '➕ Set'}
          </button>
        )}
      </div>

      {showForm && !isTeamMode && (
        <form onSubmit={handleSetBudget} className="mb-6 animate-fade-in-down">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">₹</span>
              <input
                type="number"
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                placeholder="Enter budget limit"
                step="0.01"
                min="0"
                className="w-full pl-8 pr-4 py-3 bg-white/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 transition-all"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-gradient-primary text-white rounded-xl hover:shadow-glow transition-all font-semibold"
            >
              Save
            </button>
          </div>
        </form>
      )}

      {budget ? (
        <div>
          <div className="mb-6">
            <div className="flex justify-between items-center text-sm mb-3">
              <span className="text-gray-600 font-medium">Spent this month</span>
              <span className="font-bold text-lg">
                <span className="gradient-text">₹{alert?.totalSpent?.toFixed(2) || '0.00'}</span>
                <span className="text-gray-400 mx-2">/</span>
                <span className="text-gray-700">₹{budget.limit.toFixed(2)}</span>
              </span>
            </div>
            <div className="relative w-full bg-gray-200 rounded-full h-6 overflow-hidden shadow-inner">
              <div
                className={`h-full transition-all duration-500 relative overflow-hidden ${
                  isOverLimit ? 'bg-gradient-to-r from-danger-500 to-danger-600' : 
                  isNearLimit ? 'bg-gradient-to-r from-accent-400 to-accent-500' : 
                  'bg-gradient-to-r from-success-400 to-success-500'
                }`}
                style={{ width: `${percentage}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
              </div>
            </div>
            <div className="flex justify-between items-center mt-2">
              <span className="text-xs text-gray-500 font-medium">{percentage.toFixed(1)}% used</span>
              <span className="text-xs text-gray-500 font-medium">₹{(budget.limit - (alert?.totalSpent || 0)).toFixed(2)} remaining</span>
            </div>
          </div>

          {isOverLimit && alert.totalSpent - budget.limit > 0 && (
            <div className="bg-gradient-to-r from-danger-50 to-danger-100 border-2 border-danger-500 rounded-xl p-5 shadow-lg animate-scale-up">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-danger-100 rounded-xl flex items-center justify-center flex-shrink-0 animate-pulse">
                  <span className="text-3xl">🚨</span>
                </div>
                <div className="flex-1">
                  <p className="font-bold text-danger-900 text-lg mb-1">⚠️ Budget Exceeded!</p>
                  <p className="text-sm text-danger-800 font-semibold mb-2">
                    You've exceeded your budget by <span className="text-lg">₹{(alert.totalSpent - budget.limit).toFixed(2)}</span>
                  </p>
                  <p className="text-xs text-danger-700">Consider reducing spending or adjusting your budget limit.</p>
                </div>
              </div>
            </div>
          )}

          {isNearLimit && !isOverLimit && (
            <div className="bg-gradient-to-r from-accent-50 to-accent-100 border-2 border-accent-400 rounded-xl p-5 shadow-md animate-scale-up">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-accent-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-3xl">⚡</span>
                </div>
                <div className="flex-1">
                  <p className="font-bold text-accent-900 text-lg mb-1">Approaching Limit</p>
                  <p className="text-sm text-accent-800">
                    You've used <span className="font-bold text-lg">{percentage.toFixed(1)}%</span> of your budget
                  </p>
                  <p className="text-xs text-accent-700 mt-1">Watch your spending to stay within budget.</p>
                </div>
              </div>
            </div>
          )}

          {!isNearLimit && !isOverLimit && alert?.totalSpent > 0 && (
            <div className="bg-gradient-to-r from-success-50 to-success-100 border-2 border-success-400 rounded-xl p-5 shadow-md animate-scale-up">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-3xl">✅</span>
                </div>
                <div className="flex-1">
                  <p className="font-bold text-success-900 text-lg mb-1">On Track!</p>
                  <p className="text-sm text-success-800">
                    <span className="font-bold text-lg">₹{(budget.limit - alert.totalSpent).toFixed(2)}</span> remaining in your budget
                  </p>
                  <p className="text-xs text-success-700 mt-1">Great job managing your expenses!</p>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-gray-500 font-medium mb-2">No budget set for {currentMonth}</p>
          <p className="text-sm text-gray-400">Click "Set" to create your monthly budget</p>
        </div>
      )}
    </div>
  )
}

BudgetAlert.propTypes = {
  totalSpent: PropTypes.number,
  limit: PropTypes.number,
  breached: PropTypes.bool
}

export default BudgetAlert
