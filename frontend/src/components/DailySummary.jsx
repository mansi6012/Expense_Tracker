import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { formatCurrency } from '../utils/formatters'

const DailySummary = () => {
  const { expenses, budget, currentMonth } = useSelector((state) => state.expense)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10))
  const [weekView, setWeekView] = useState(false)

  // Get today's expenses
  const todaysExpenses = expenses?.filter(exp => exp.date === selectedDate) || []
  const todaysTotal = todaysExpenses.reduce((sum, exp) => sum + exp.amount, 0)

  // Get this week's data (last 7 days from selected date)
  const getWeekDates = (endDate) => {
    const dates = []
    const end = new Date(endDate)
    for (let i = 6; i >= 0; i--) {
      const date = new Date(end)
      date.setDate(date.getDate() - i)
      dates.push(date.toISOString().slice(0, 10))
    }
    return dates
  }

  const weekDates = getWeekDates(selectedDate)
  const weekExpenses = weekDates.map(date => {
    const dayExpenses = expenses?.filter(exp => exp.date === date) || []
    const dayTotal = dayExpenses.reduce((sum, exp) => sum + exp.amount, 0)
    return {
      date,
      expenses: dayExpenses,
      total: dayTotal,
      count: dayExpenses.length
    }
  })
  const weekTotal = weekExpenses.reduce((sum, day) => sum + day.total, 0)

  // Get monthly summary
  const monthlyTotal = expenses?.reduce((sum, exp) => sum + exp.amount, 0) || 0
  const monthlyAverage = expenses?.length ? monthlyTotal / expenses.length : 0
  const daysInMonth = new Date(new Date(currentMonth).getFullYear(), new Date(currentMonth).getMonth() + 1, 0).getDate()
  const dailyBudget = budget ? budget.amount / daysInMonth : 0

  // Category breakdown for selected view
  const getExpensesForView = () => {
    if (weekView) {
      return weekExpenses.flatMap(day => day.expenses)
    }
    return todaysExpenses
  }

  const viewExpenses = getExpensesForView()
  const categoryBreakdown = viewExpenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount
    return acc
  }, {})

  const categoryIcons = {
    'Food': '🍔',
    'Transport': '🚗',
    'Entertainment': '🎬',
    'Shopping': '🛍️',
    'Bills': '💡',
    'Health': '⚕️',
    'Other': '📌'
  }

  const isToday = selectedDate === new Date().toISOString().slice(0, 10)
  const displayDate = new Date(selectedDate).toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })

  return (
    <div className="glass rounded-2xl shadow-soft p-6 border border-white/20 backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-slate-600 rounded-xl flex items-center justify-center shadow-lg">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-800">
              {weekView ? 'Weekly Summary' : 'Daily Summary'}
            </h3>
            <p className="text-gray-600 text-sm">
              {weekView ? `Last 7 days ending ${displayDate}` : displayDate}
            </p>
          </div>
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 bg-white/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-violet-500 focus:bg-white transition-all text-sm"
          />
          <button
            onClick={() => setWeekView(!weekView)}
            className={`px-4 py-2 rounded-xl font-semibold text-sm transition-all ${
              weekView
                ? 'bg-violet-500 text-white shadow-lg'
                : 'bg-white/50 text-gray-700 hover:bg-violet-100'
            }`}
          >
            {weekView ? 'Week' : 'Day'}
          </button>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white/60 rounded-xl p-4 border border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">💰</span>
            <span className="text-sm font-semibold text-gray-600">
              {weekView ? 'Week Total' : 'Today Total'}
            </span>
          </div>
          <p className="text-2xl font-bold text-slate-700">
            ₹{weekView ? weekTotal.toFixed(2) : todaysTotal.toFixed(2)}
          </p>
          {!weekView && dailyBudget > 0 && (
            <p className={`text-xs mt-1 ${todaysTotal > dailyBudget ? 'text-red-600' : 'text-green-600'}`}>
              Budget: ₹{dailyBudget.toFixed(0)} {todaysTotal > dailyBudget ? '(Over!)' : '(Under)'}
            </p>
          )}
        </div>

        <div className="bg-white/60 rounded-xl p-4 border border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">📊</span>
            <span className="text-sm font-semibold text-gray-600">
              {weekView ? 'Transactions' : 'Expenses'}
            </span>
          </div>
          <p className="text-2xl font-bold text-slate-700">
            {weekView ? weekExpenses.reduce((sum, day) => sum + day.count, 0) : todaysExpenses.length}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {weekView ? 'This week' : 'Today'}
          </p>
        </div>

        <div className="bg-white/60 rounded-xl p-4 border border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">📈</span>
            <span className="text-sm font-semibold text-gray-600">Average</span>
          </div>
          <p className="text-2xl font-bold text-slate-700">
            ₹{weekView 
              ? (weekTotal / 7).toFixed(2) 
              : viewExpenses.length ? (todaysTotal / viewExpenses.length).toFixed(2) : '0.00'
            }
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {weekView ? 'Per day' : 'Per expense'}
          </p>
        </div>

        <div className="bg-white/60 rounded-xl p-4 border border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">🏆</span>
            <span className="text-sm font-semibold text-gray-600">Top Category</span>
          </div>
          {Object.keys(categoryBreakdown).length > 0 ? (
            <>
              <p className="text-lg font-bold text-slate-700">
                {Object.keys(categoryBreakdown).reduce((a, b) => 
                  categoryBreakdown[a] > categoryBreakdown[b] ? a : b
                )}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                ₹{Math.max(...Object.values(categoryBreakdown)).toFixed(0)}
              </p>
            </>
          ) : (
            <p className="text-lg font-bold text-gray-400">No data</p>
          )}
        </div>
      </div>

      {/* Week View Chart */}
      {weekView && (
        <div className="mb-6 bg-white/60 rounded-xl p-4 border border-gray-100">
          <h4 className="font-semibold text-gray-700 mb-3">7-Day Spending Trend</h4>
          <div className="space-y-2">
            {weekExpenses.map((day, index) => {
              const dayName = new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
              const percentage = weekTotal > 0 ? (day.total / weekTotal) * 100 : 0
              return (
                <div key={day.date} className="flex items-center gap-3">
                  <div className="w-16 text-xs text-gray-600 font-medium">{dayName}</div>
                  <div className="flex-1">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-violet-400 to-violet-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="w-20 text-right">
                    <span className="text-sm font-semibold text-slate-700">₹{day.total.toFixed(0)}</span>
                    <span className="text-xs text-gray-500 ml-1">({day.count})</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Category Breakdown */}
      {Object.keys(categoryBreakdown).length > 0 && (
        <div className="bg-white/60 rounded-xl p-4 border border-gray-100">
          <h4 className="font-semibold text-gray-700 mb-3">Category Breakdown</h4>
          <div className="space-y-2">
            {Object.entries(categoryBreakdown)
              .sort(([,a], [,b]) => b - a)
              .map(([category, amount]) => {
                const total = weekView ? weekTotal : todaysTotal
                const percentage = total > 0 ? (amount / total) * 100 : 0
                return (
                  <div key={category} className="flex items-center gap-3">
                    <span className="text-xl">{categoryIcons[category] || '📌'}</span>
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-gray-700">{category}</span>
                        <span className="text-sm font-semibold text-slate-700">₹{amount.toFixed(2)}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div 
                          className="bg-gradient-to-r from-slate-400 to-slate-600 h-1.5 rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                    <span className="text-xs text-gray-500 w-12 text-right">
                      {percentage.toFixed(1)}%
                    </span>
                  </div>
                )
              })
            }
          </div>
        </div>
      )}

      {/* Recent Expenses List - Only for daily view */}
      {!weekView && todaysExpenses.length > 0 && (
        <div className="mt-6 bg-white/60 rounded-xl p-4 border border-gray-100">
          <h4 className="font-semibold text-gray-700 mb-3">
            {isToday ? "Today's Expenses" : `${displayDate} Expenses`}
          </h4>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {todaysExpenses.map((expense) => (
              <div key={expense._id} className="flex items-center justify-between p-2 bg-white rounded-lg border border-gray-100">
                <div className="flex items-center gap-3">
                  <span className="text-lg">{categoryIcons[expense.category] || '📌'}</span>
                  <div>
                    <p className="font-medium text-gray-800 text-sm">{expense.title}</p>
                    <p className="text-xs text-gray-500">{expense.category}</p>
                  </div>
                </div>
                <span className="font-semibold text-slate-700">₹{expense.amount.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {((weekView && weekTotal === 0) || (!weekView && todaysExpenses.length === 0)) && (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <p className="text-gray-500 font-medium">
            {weekView ? 'No expenses this week' : (isToday ? 'No expenses today' : 'No expenses on this date')}
          </p>
          <p className="text-gray-400 text-sm mt-1">
            {isToday ? 'Add your first expense to get started!' : 'Try selecting a different date'}
          </p>
        </div>
      )}
    </div>
  )
}

export default DailySummary