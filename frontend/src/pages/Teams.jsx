import { useState, useEffect, lazy, Suspense } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { fetchTeamsRequest, createTeamRequest } from '../redux/team/teamSlice'
import { useAuth } from '../contexts/AuthContext'
import Header from '../components/Header'
import TeamForm from '../components/TeamForm'
import LoadingSkeleton from '../components/LoadingSkeleton'

// Lazy load TeamList component
const TeamList = lazy(() => import('../components/TeamList'))

const Teams = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { teams, loading } = useSelector((state) => state.team)
  const [showCreateForm, setShowCreateForm] = useState(false)

  useEffect(() => {
    dispatch(fetchTeamsRequest())
  }, [dispatch])

  const handleCreateTeam = (data) => {
    dispatch(createTeamRequest(data))
    setShowCreateForm(false)
  }

  const handleTeamClick = (teamId) => {
    navigate(`/teams/${teamId}`)
  }

  const isManager = user?.role === 'manager'

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 flex flex-col">
      <Header 
        title="ExpenseFlow" 
        subtitle="Manage and track team expenses"
        user={user}
      >
        <button
          onClick={() => navigate('/')}
          className="group relative w-full sm:w-auto px-5 py-2.5 bg-white/20 backdrop-blur-md text-white rounded-xl hover:bg-white/30 transition-all duration-300 flex items-center justify-center gap-2 border border-white/30 hover:border-white/50 shadow-lg hover:shadow-xl overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
          <svg className="w-5 h-5 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span className="font-semibold relative z-10">Dashboard</span>
        </button>
      </Header>

      {/* Main Content */}
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 w-full">
        
        {/* Action buttons */}
        <div className="mb-6 sm:mb-8 flex items-center justify-between animate-fade-in-up">
          {isManager && (
            <button
              onClick={() => setShowCreateForm(true)}
              className="group relative px-6 py-3 bg-gradient-primary text-white rounded-xl hover:shadow-glow transition-all duration-300 flex items-center justify-center gap-2 font-semibold overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
              <svg className="w-6 h-6 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span className="relative z-10">Create New Team</span>
            </button>
          )}
        </div>

        {/* Not a Manager Notice */}
        {!isManager && (
          <div className="mb-8 glass border-l-4 border-primary-500 rounded-xl overflow-hidden shadow-soft animate-fade-in-up">
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-800 mb-2">
                    Want to create a team?
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    To create and manage teams, upgrade your account to <span className="font-semibold text-primary-600">Manager role</span>. 
                    Go to <span className="font-semibold">Profile Settings</span> to upgrade your account.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Teams List */}
        {loading ? (
          <LoadingSkeleton type="list" />
        ) : (
          <Suspense fallback={<LoadingSkeleton type="list" />}>
            <TeamList teams={teams} onTeamClick={handleTeamClick} />
          </Suspense>
        )}

        {/* Create Team Form */}
        <TeamForm
          isOpen={showCreateForm}
          onClose={() => setShowCreateForm(false)}
          onSubmit={handleCreateTeam}
        />
      </div>

      {/* Footer */}
      <footer className="glass border-t border-white/20 mt-auto backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="font-semibold text-gray-700">ExpenseFlow</span>
            </div>
            <p className="text-center text-gray-600 text-sm">
              © 2026 All rights reserved
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Teams
