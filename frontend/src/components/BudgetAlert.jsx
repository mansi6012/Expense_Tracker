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
    // Check if budget was just exceeded or approaching limit
    if (alert && budget && alert.totalSpent > 0) {
      const wasNotExceeded = prevAlertRef.current === null || !prevAlertRef.current.breached
      const isNowExceeded = alert.breached
      const exceededAmount = alert.totalSpent - alert.limit
      const currentPercentage = (alert.totalSpent / alert.limit) * 100
      
      // Alert when budget is first exceeded
      if (wasNotExceeded && isNowExceeded && exceededAmount > 0) {
        addToast({
          message: `🚨 BUDGET ALERT! You've exceeded your monthly budget by ₹${exceededAmount.toFixed(2)}!`,
          type: 'error',
          duration: 6000
        })
      }
      
      // Warning when approaching 80% of budget
      else if (currentPercentage >= 80 && currentPercentage < 90 && 
               (!prevAlertRef.current || (prevAlertRef.current.totalSpent / prevAlertRef.current.limit) * 100 < 80)) {
        addToast({
          message: `⚠️ Budget Warning: You've used ${currentPercentage.toFixed(0)}% of your monthly budget`,
          type: 'warning',
          duration: 4000
        })
      }
      
      // Final warning when approaching 90% of budget
      else if (currentPercentage >= 90 && currentPercentage < 100 && 
               (!prevAlertRef.current || (prevAlertRef.current.totalSpent / prevAlertRef.current.limit) * 100 < 90)) {
        addToast({
          message: `🚨 Critical Warning: You've used ${currentPercentage.toFixed(0)}% of your monthly budget!`,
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
  const isCritical = percentage >= 90 && percentage < 100
  const isOverLimit = percentage >= 100

  const getBudgetStatus = () => {
    if (isOverLimit) return { status: 'exceeded', color: 'danger', icon: '🚨' }
    if (isCritical) return { status: 'critical', color: 'danger', icon: '⚠️' }
    if (isNearLimit) return { status: 'warning', color: 'accent', icon: '⚠️' }
    return { status: 'safe', color: 'success', icon: '✅' }
  }

  const budgetStatus = getBudgetStatus()

  return (
    <div className={`glass rounded-2xl shadow-soft border border-white/20 backdrop-blur-xl p-6 transition-all duration-300 card-hover ${isOverLimit ? 'animate-pulse-slow border-danger-500' : ''}`}>
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-600 rounded-xl flex items-center justify-center shadow-lg">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 8h6m-5 0a3 3 0 110 6H9l3 3m-3-6h6m6 1a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-green-800">Monthly Budget</h2>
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
              className="px-6 py-3 bg-slate-600 text-white rounded-xl hover:shadow-lg hover:bg-slate-700 transition-all font-semibold"
            >
              Save
            </button>
          </div>
        </form>
      )}

      {budget ? (
        <div>
          {/* Budget Status Card */}
          <div className={`mb-6 p-4 rounded-xl border-2 ${
            budgetStatus.status === 'exceeded' ? 'bg-red-50 border-red-200' :
            budgetStatus.status === 'critical' ? 'bg-orange-50 border-orange-200' :
            budgetStatus.status === 'warning' ? 'bg-yellow-50 border-yellow-200' :
            'bg-green-50 border-green-200'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{budgetStatus.icon}</span>
                <h3 className={`font-bold text-lg ${
                  budgetStatus.status === 'exceeded' ? 'text-red-800' :
                  budgetStatus.status === 'critical' ? 'text-orange-800' :
                  budgetStatus.status === 'warning' ? 'text-yellow-800' :
                  'text-green-800'
                }`}>
                  {budgetStatus.status === 'exceeded' ? 'Budget Exceeded!' :
                   budgetStatus.status === 'critical' ? 'Critical Alert' :
                   budgetStatus.status === 'warning' ? 'Budget Warning' :
                   'On Track'}
                </h3>
              </div>
              <div className="text-right">
                <div className="font-bold text-lg">
                  <span className="text-slate-600">₹{alert?.totalSpent?.toFixed(2) || '0.00'}</span>
                  <span className="text-gray-400 mx-2">/</span>
                  <span className="text-gray-700">₹{budget.limit.toFixed(2)}</span>
                </div>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="relative w-full bg-gray-200 rounded-full h-4 mb-2 overflow-hidden shadow-inner">
              <div
                className={`h-full transition-all duration-700 rounded-full ${
                  budgetStatus.status === 'exceeded' ? 'bg-red-500' :
                  budgetStatus.status === 'critical' ? 'bg-orange-500' :
                  budgetStatus.status === 'warning' ? 'bg-yellow-500' :
                  'bg-green-500'
                } ${budgetStatus.status === 'exceeded' ? 'animate-pulse' : ''}`}
                style={{ width: `${Math.min(percentage, 100)}%` }}
              >
                {percentage > 100 && (
                  <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-500 animate-pulse"></div>
                )}
              </div>
            </div>
            
            <div className="flex justify-between items-center text-sm">
              <span className={`font-semibold ${
                budgetStatus.status === 'exceeded' ? 'text-red-700' :
                budgetStatus.status === 'critical' ? 'text-orange-700' :
                budgetStatus.status === 'warning' ? 'text-yellow-700' :
                'text-green-700'
              }`}>
                {percentage.toFixed(1)}% used
              </span>
              <span className="text-gray-600 font-medium">
                {budget.limit - (alert?.totalSpent || 0) >= 0 ? 
                  `₹${(budget.limit - (alert?.totalSpent || 0)).toFixed(2)} remaining` :
                  `₹${Math.abs(budget.limit - (alert?.totalSpent || 0)).toFixed(2)} over budget`
                }
              </span>
            </div>
          </div>

          {/* Alert Messages */}
          {budgetStatus.status === 'exceeded' && (
            <div className="bg-red-100 border-l-4 border-red-500 p-4 mb-4 rounded-r-lg">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <span className="text-2xl">🚨</span>
                </div>
                <div className="ml-3">
                  <h3 className="text-red-800 font-bold">Budget Exceeded!</h3>
                  <p className="text-red-700 text-sm mt-1">
                    You've exceeded your monthly budget by ₹{(alert.totalSpent - budget.limit).toFixed(2)}.
                    Consider reviewing your expenses or adjusting your budget.
                  </p>
                </div>
              </div>
            </div>
          )}

          {budgetStatus.status === 'critical' && (
            <div className="bg-orange-100 border-l-4 border-orange-500 p-4 mb-4 rounded-r-lg">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <span className="text-2xl">⚠️</span>
                </div>
                <div className="ml-3">
                  <h3 className="text-orange-800 font-bold">Critical Alert</h3>
                  <p className="text-orange-700 text-sm mt-1">
                    You're very close to your budget limit. Only ₹{(budget.limit - alert.totalSpent).toFixed(2)} remaining.
                  </p>
                </div>
              </div>
            </div>
          )}

          {budgetStatus.status === 'warning' && (
            <div className="bg-yellow-100 border-l-4 border-yellow-500 p-4 mb-4 rounded-r-lg">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <span className="text-2xl">⚠️</span>
                </div>
                <div className="ml-3">
                  <h3 className="text-yellow-800 font-bold">Budget Warning</h3>
                  <p className="text-yellow-700 text-sm mt-1">
                    You've used {percentage.toFixed(1)}% of your budget. Consider monitoring your spending.
                  </p>
                </div>
              </div>
            </div>
          )}

          {budgetStatus.status === 'safe' && alert?.totalSpent > 0 && (
            <div className="bg-green-100 border-l-4 border-green-500 p-4 mb-4 rounded-r-lg">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <span className="text-2xl">✅</span>
                </div>
                <div className="ml-3">
                  <h3 className="text-green-800 font-bold">Great Job!</h3>
                  <p className="text-green-700 text-sm mt-1">
                    You're managing your budget well. Keep up the good spending habits!
                  </p>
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
