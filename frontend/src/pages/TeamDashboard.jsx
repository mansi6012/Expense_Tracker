import { useState, useEffect, useRef, lazy, Suspense } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useParams, useNavigate } from 'react-router-dom'
import {
  getTeamRequest,
  fetchTeamExpensesRequest,
  addTeamExpenseRequest,
  updateTeamExpenseRequest,
  deleteTeamExpenseRequest,
  getTeamSummaryRequest,
  setTeamBudgetRequest,
  addMemberRequest,
  removeMemberRequest,
  clearCurrentTeam,
  setCurrentMonth
} from '../redux/team/teamSlice'
import { getTeamBudget } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import Header from '../components/Header'
import TeamMemberList from '../components/TeamMemberList'
import TeamExpenseForm from '../components/TeamExpenseForm'
import TeamExpenseList from '../components/TeamExpenseList'
import BudgetAlert from '../components/BudgetAlert'
import LoadingSkeleton from '../components/LoadingSkeleton'

const Charts = lazy(() => import('../components/Charts'))

const TeamDashboard = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { teamId } = useParams()
  const { currentTeam, teamExpenses, teamSummary, teamBudget, currentMonth } =
    useSelector((state) => state.team)

  const [showExpenseForm, setShowExpenseForm] = useState(false)
  const [editingExpense, setEditingExpense] = useState(null)
  const [showBudgetForm, setShowBudgetForm] = useState(false)
  const [budgetAmount, setBudgetAmount] = useState('')
  const [activeTab, setActiveTab] = useState('expenses')
  const [loadedBudget, setLoadedBudget] = useState(null)
  const monthInputRef = useRef(null)

  useEffect(() => {
    if (teamId) {
      dispatch(getTeamRequest(teamId))
      dispatch(fetchTeamExpensesRequest({ teamId, month: currentMonth }))
      dispatch(getTeamSummaryRequest({ teamId, month: currentMonth }))
      
      // Load budget
      getTeamBudget(teamId, currentMonth).then(budget => {
        setLoadedBudget(budget)
      }).catch(() => {
        setLoadedBudget(null)
      })
    }

    return () => {
      dispatch(clearCurrentTeam())
    }
  }, [dispatch, teamId, currentMonth])

  const handleMonthChange = (e) => {
    dispatch(setCurrentMonth(e.target.value))
  }

  const handleAddExpense = (data) => {
    dispatch(addTeamExpenseRequest({ teamId, data }))
    setShowExpenseForm(false)
  }

  const handleEditExpense = (expense) => {
    setEditingExpense(expense)
    setShowExpenseForm(true)
  }

  const handleUpdateExpense = (data) => {
    dispatch(updateTeamExpenseRequest({ teamId, expenseId: editingExpense._id, data }))
    setShowExpenseForm(false)
    setEditingExpense(null)
  }

  const handleDeleteExpense = (expenseId) => {
    dispatch(deleteTeamExpenseRequest({ teamId, expenseId }))
  }

  const handleSetBudget = (e) => {
    e.preventDefault()
    dispatch(
      setTeamBudgetRequest({
        teamId,
        data: { month: currentMonth, limit: parseFloat(budgetAmount) }
      })
    )
    // Update loaded budget
    setLoadedBudget({ teamId, month: currentMonth, limit: parseFloat(budgetAmount) })
    setShowBudgetForm(false)
    setBudgetAmount('')
  }

  const handleAddMember = ({ userId, role }) => {
    dispatch(addMemberRequest({ teamId, userId, role }))
  }

  const handleRemoveMember = (userId) => {
    dispatch(removeMemberRequest({ teamId, userId }))
  }

  // Handle both populated and unpopulated managerId
  const managerId = currentTeam?.managerId?._id || currentTeam?.managerId
  const userId = user?.id || user?._id
  const isManager = managerId?.toString() === userId?.toString()
  
  // Check member role manually since getMemberRole is a backend method
  const memberData = currentTeam?.members?.find(m => {
    const memberId = m.userId?._id || m.userId
    return memberId?.toString() === userId?.toString()
  })
  const memberRole = memberData?.role
  const canCreateExpense = isManager || memberRole === 'member'

  // Use loaded budget or team budget from state
  const currentBudget = loadedBudget || teamBudget
  const alertData = currentBudget && teamSummary
    ? {
        totalSpent: teamSummary.totalSpent,
        limit: currentBudget.limit,
        breached: teamSummary.totalSpent >= currentBudget.limit
      }
    : null

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header 
        title={currentTeam?.name || 'Team'}
        subtitle={currentTeam?.department || ''}
        user={user}
      >
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <button
            onClick={() => navigate('/teams')}
            className="group relative w-full sm:w-auto px-4 py-2.5 bg-white text-primary-600 rounded-xl hover:bg-white/95 transition-all duration-300 flex items-center justify-center gap-2 border border-white/50 hover:border-white shadow-lg hover:shadow-xl hover:scale-105 overflow-hidden font-semibold"
          >
            <svg className="w-5 h-5 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="relative z-10">Back to Teams</span>
          </button>
          <button
            onClick={() => navigate('/')}
            className="group relative w-full sm:w-auto px-4 py-2.5 bg-white text-primary-600 rounded-xl hover:bg-white/95 transition-all duration-300 flex items-center justify-center gap-2 border border-white/50 hover:border-white shadow-lg hover:shadow-xl hover:scale-105 overflow-hidden font-semibold"
          >
            <svg className="w-5 h-5 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className="relative z-10">Dashboard</span>
          </button>
          <input
            ref={monthInputRef}
            type="month"
            value={currentMonth}
            onChange={handleMonthChange}
            onClick={(e) => {
              e.currentTarget.showPicker?.()
            }}
            className="w-full sm:w-auto px-4 py-2.5 bg-white/95 backdrop-blur-md border border-white/50 text-gray-800 placeholder-gray-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-white focus:border-white transition-all shadow-lg font-medium hover:bg-white cursor-pointer"
          />
        </div>
      </Header>

      {/* Main Content */}
      <div className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

        {/* Budget Alert */}
        {alertData && (
          <div className="mb-4 sm:mb-6">
            <BudgetAlert
              totalSpent={alertData.totalSpent}
              limit={alertData.limit}
              breached={alertData.breached}
            />
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
            <h3 className="text-xs sm:text-sm font-medium text-gray-500">Total Spent</h3>
            <p className="mt-2 text-xl sm:text-3xl font-bold text-gray-900">
              ₹{teamSummary?.totalSpent?.toFixed(2) || '0.00'}
            </p>
          </div>
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
            <h3 className="text-xs sm:text-sm font-medium text-gray-500">Budget</h3>
            <p className="mt-2 text-xl sm:text-3xl font-bold text-slate-600">
              ₹{teamSummary?.budget?.toFixed(2) || '0.00'}
            </p>
            {isManager && (
              <button
                onClick={() => setShowBudgetForm(!showBudgetForm)}
                className="mt-2 text-xs sm:text-sm text-slate-600 hover:text-slate-800"
              >
                Set Budget
              </button>
            )}
          </div>
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
            <h3 className="text-xs sm:text-sm font-medium text-gray-500">
              {(teamSummary?.remaining ?? 0) >= 0 ? 'Remaining' : 'Overused'}
            </h3>
            <p className={`mt-2 text-xl sm:text-3xl font-bold ${(teamSummary?.remaining ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ₹{teamSummary?.remaining !== undefined ? (teamSummary.remaining >= 0 ? teamSummary.remaining.toFixed(2) : Math.abs(teamSummary.remaining).toFixed(2)) : '0.00'}
            </p>
          </div>
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
            <h3 className="text-xs sm:text-sm font-medium text-gray-500">Expenses</h3>
            <p className="mt-2 text-xl sm:text-3xl font-bold text-gray-900">
              {teamSummary?.expenseCount || 0}
            </p>
          </div>
        </div>

        {/* Budget Form */}
        {showBudgetForm && (
          <div className="mb-6 bg-white p-4 rounded-lg shadow">
            <form onSubmit={handleSetBudget} className="flex items-end space-x-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Budget Amount
                </label>
                <input
                  type="number"
                  value={budgetAmount}
                  onChange={(e) => setBudgetAmount(e.target.value)}
                  required
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="Enter budget amount"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-slate-600 text-white rounded-md hover:bg-slate-700"
              >
                Set Budget
              </button>
              <button
                type="button"
                onClick={() => setShowBudgetForm(false)}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
            </form>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('expenses')}
                className={`${
                  activeTab === 'expenses'
                    ? 'border-violet-500 text-violet-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
              >
                Expenses
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`${
                  activeTab === 'analytics'
                    ? 'border-violet-500 text-violet-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
              >
                Analytics
              </button>
              <button
                onClick={() => setActiveTab('members')}
                className={`${
                  activeTab === 'members'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
              >
                Members
              </button>
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'expenses' && (
          <div>
            <div className="mb-4 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">Team Expenses</h2>
              {canCreateExpense && (
                <button
                  onClick={() => {
                    setEditingExpense(null)
                    setShowExpenseForm(true)
                  }}
                  className="px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700"
                >
                  Add Expense
                </button>
              )}
            </div>
            <TeamExpenseList
              expenses={teamExpenses}
              team={currentTeam}
              currentUser={user}
              onEdit={handleEditExpense}
              onDelete={handleDeleteExpense}
            />
          </div>
        )}

        {activeTab === 'analytics' && teamSummary && (
          <div className="space-y-6">
            <Suspense fallback={<LoadingSkeleton />}>
              <Charts summary={teamSummary} />
            </Suspense>
          </div>
        )}

        {activeTab === 'members' && (
          <TeamMemberList
            team={currentTeam}
            currentUser={user}
            onAddMember={handleAddMember}
            onRemoveMember={handleRemoveMember}
          />
        )}

        {/* Expense Form */}
        <TeamExpenseForm
          isOpen={showExpenseForm}
          onClose={() => {
            setShowExpenseForm(false)
            setEditingExpense(null)
          }}
          onSubmit={editingExpense ? handleUpdateExpense : handleAddExpense}
          expense={editingExpense}
        />
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="w-full px-4 py-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-500">
            © 2026 Expense Tracker. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}

export default TeamDashboard
