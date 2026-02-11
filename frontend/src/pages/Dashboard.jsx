import { useEffect, useState, lazy, Suspense } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { fetchExpensesRequest, setCurrentMonth } from '../redux/expense/expenseSlice'
import { useAuth } from '../contexts/AuthContext'
import Header from '../components/Header'
import ExpenseForm from '../components/ExpenseForm'
import ExpenseList from '../components/ExpenseList'
import BudgetAlert from '../components/BudgetAlert'
import DailySummary from '../components/DailySummary'
import QuickActions from '../components/QuickActions'
import LoadingSkeleton from '../components/LoadingSkeleton'
import ConfirmDialog from '../components/ConfirmDialog'

// Lazy load Charts component (heavy due to recharts library)
const Charts = lazy(() => import('../components/Charts'))

const Dashboard = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { currentMonth, error } = useSelector((state) => state.expense)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  useEffect(() => {
    dispatch(fetchExpensesRequest(currentMonth))
  }, [currentMonth, dispatch])

  const handleMonthChange = (e) => {
    dispatch(setCurrentMonth(e.target.value))
  }

  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        title="ExpenseFlow" 
        subtitle={`Welcome back, ${user?.name || 'User'}! 👋`}
        user={user}
      >
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
          <button
            onClick={() => navigate('/teams')}
            className="group relative w-full sm:w-auto px-5 py-2.5 bg-white text-primary-600 rounded-xl hover:bg-white/95 transition-all duration-300 flex items-center justify-center gap-2 border border-white/50 hover:border-white shadow-lg hover:shadow-xl hover:scale-105 overflow-hidden font-semibold"
          >
            <svg className="w-5 h-5 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span className="relative z-10">Teams</span>
          </button>
          <input
            type="month"
            value={currentMonth}
            onChange={handleMonthChange}
            className="w-full sm:w-auto px-4 py-2.5 bg-white/95 backdrop-blur-md border border-white/50 text-gray-800 placeholder-gray-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-white focus:border-white transition-all shadow-lg font-medium hover:bg-white cursor-pointer"
          />
        </div>
      </Header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {error && (
          <div className="mb-6 bg-danger-100 border-2 border-danger-400 px-5 py-4 rounded-xl shadow-soft animate-fade-in-down">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                <svg className="w-6 h-6 text-danger-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="font-bold text-danger-900">Error</p>
                <p className="text-sm mt-0.5 text-danger-800 font-medium">{error}</p>
              </div>
            </div>
          </div>
        )}  

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Forms and Budget */}
          <div className="lg:col-span-1 space-y-6 animate-fade-in-up">
            <QuickActions />
            <ExpenseForm />
            <BudgetAlert />
          </div>

          {/* Right Column - Lists and Charts */}
          <div className="lg:col-span-2 space-y-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <DailySummary />
            <ExpenseList />
            <Suspense fallback={<LoadingSkeleton type="chart" />}>
              <Charts />
            </Suspense>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="glass border-t border-white/20 mt-12 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-slate-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="font-semibold text-gray-700">ExpenseFlow</span>
            </div>
            <p className="text-center text-gray-600 text-sm">
              Built with React, Redux, Node.js & MongoDB
            </p>
            <p className="text-sm text-gray-500">© 2026 All rights reserved</p>
          </div>
        </div>
      </footer>

      {/* Logout Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={handleConfirmLogout}
        title="Logout Confirmation"
        message="Are you sure you want to logout? You'll need to login again to access your expenses."
        confirmText="Yes, Logout"
        cancelText="Cancel"
        confirmColor="red"
      />
    </div>
  )
}

export default Dashboard
