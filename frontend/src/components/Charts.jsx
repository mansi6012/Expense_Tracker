import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import PropTypes from 'prop-types'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { fetchSummaryRequest } from '../redux/expense/expenseSlice'

const Charts = ({ summary: propSummary }) => {
  const dispatch = useDispatch()
  const { summary: reduxSummary, currentMonth } = useSelector((state) => state.expense)
  
  // Use prop summary if provided (for team data), otherwise use Redux summary (for personal data)
  const summary = propSummary || reduxSummary

  useEffect(() => {
    // Only fetch personal summary if no prop summary provided
    if (!propSummary) {
      dispatch(fetchSummaryRequest(currentMonth))
    }
  }, [currentMonth, dispatch, propSummary])

  // Transform team summary format (byCategory object) to categories array if needed
  let categories = summary?.categories || []
  
  // If summary has byCategory (team format), convert to categories array
  if (summary?.byCategory && !summary?.categories) {
    categories = Object.entries(summary.byCategory).map(([category, total]) => ({
      category,
      total,
      count: 1 // We don't have count in byCategory, default to 1
    }))
  }

  if (!summary || !categories || categories.length === 0) {
    return (
      <div className="glass rounded-2xl shadow-soft p-6 border border-white/20 backdrop-blur-xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-slate-600 rounded-xl flex items-center justify-center shadow-lg">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Category Reports</h2>
        </div>
        <div className="text-center py-12">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-gray-500 font-medium">No expense data available</p>
          <p className="text-gray-400 text-sm mt-1">Charts will appear once you add expenses</p>
        </div>
      </div>
    )
  }

  const COLORS = [
    '#8b5cf6', // violet
    '#06b6d4', // cyan  
    '#10b981', // emerald
    '#f59e0b', // amber
    '#ef4444', // red
    '#8b5a2c', // brown
    '#6366f1', // indigo
    '#ec4899', // pink
    '#84cc16', // lime
    '#f97316'  // orange
  ]

  const pieData = categories.map((cat) => ({
    name: cat.category,
    value: cat.total
  }))

  const barData = categories.map((cat) => ({
    category: cat.category,
    amount: cat.total,
    count: cat.count
  }))

  return (
    <div className="glass rounded-2xl shadow-soft border border-white/20 backdrop-blur-xl overflow-hidden">
      {/* Header */}
      <div className="bg-slate-700 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center shadow-lg">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-white">Category Reports</h2>
        </div>
        
        <div className="p-4 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
          <p className="text-black/80 text-sm font-medium mb-1">
            Total Spending{propSummary ? '' : ` for ${currentMonth}`}
          </p>
          <p className="text-4xl font-bold text-black/70">₹{summary.totalSpent?.toFixed(2) || '0.00'}</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="p-6">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Pie Chart */}
          <div className="bg-white/60 rounded-xl p-5 border border-gray-100">
            <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
              <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
              Spending Distribution
            </h3>
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => window.innerWidth > 640 ? `${name}: ${(percent * 100).toFixed(0)}%` : `${(percent * 100).toFixed(0)}%`}
                  outerRadius={window.innerWidth > 640 ? 100 : 80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value) => `₹${value.toFixed(2)}`}
                  contentStyle={{
                    background: 'rgba(255, 255, 255, 0.95)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Bar Chart */}
          <div className="bg-white/60 rounded-xl p-5 border border-gray-100">
            <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
              <span className="w-2 h-2 bg-secondary-500 rounded-full"></span>
              Category Breakdown
            </h3>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={barData} margin={{ top: 20, right: 10, bottom: 60, left: 10 }}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#667eea" stopOpacity={0.8}/>
                    <stop offset="100%" stopColor="#764ba2" stopOpacity={0.8}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis 
                  dataKey="category" 
                  angle={-45} 
                  textAnchor="end" 
                  height={80}
                  stroke="#666"
                  style={{ fontSize: '12px', fontWeight: 500 }}
                />
                <YAxis stroke="#666" style={{ fontSize: '12px' }} />
                <Tooltip 
                  formatter={(value, name) => {
                    if (name === 'amount') return [`₹${value.toFixed(2)}`, 'Amount']
                    return [value, 'Count']
                  }}
                  contentStyle={{
                    background: 'rgba(255, 255, 255, 0.95)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}
                />
                <Legend />
                <Bar dataKey="amount" fill="url(#barGradient)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Details Table */}
        <div className="mt-6 bg-white/60 rounded-xl p-5 border border-gray-100">
          <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
            <span className="w-2 h-2 bg-accent-500 rounded-full"></span>
            Detailed Breakdown
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="p-3 text-left text-sm font-bold text-gray-700">Category</th>
                  <th className="p-3 text-right text-sm font-bold text-gray-700">Amount</th>
                  <th className="p-3 text-center text-sm font-bold text-gray-700">Trans.</th>
                  <th className="p-3 text-right text-sm font-bold text-gray-700">% Total</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-white/80 transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full shadow-sm" 
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        ></div>
                        <span className="font-semibold text-gray-700">{cat.category}</span>
                      </div>
                    </td>
                    <td className="p-3 text-right font-bold text-gray-800">₹{cat.total.toFixed(2)}</td>
                    <td className="p-3 text-center">
                      <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-semibold">
                        {cat.count}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="flex-1 h-2 bg-gray-100 rounded-full max-w-[80px]">
                          <div 
                            className="h-full rounded-full bg-violet-500"
                            style={{ width: `${(cat.total / summary.totalSpent) * 100}%` }}
                          ></div>
                        </div>
                        <span className="font-semibold text-gray-700 text-sm w-12">
                          {((cat.total / summary.totalSpent) * 100).toFixed(1)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

Charts.propTypes = {
  summary: PropTypes.shape({
    totalSpent: PropTypes.number,
    categories: PropTypes.arrayOf(
      PropTypes.shape({
        category: PropTypes.string,
        total: PropTypes.number,
        count: PropTypes.number
      })
    )
  })
}

export default Charts
