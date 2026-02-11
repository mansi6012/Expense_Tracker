import { useState } from 'react'
import Modal from './Modal'
import * as api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'

const ProfileSettings = ({ isOpen, onClose }) => {
  const { user, updateUser } = useAuth()
  const { addToast } = useToast()
  const [loading, setLoading] = useState(false)
  const [showRequestForm, setShowRequestForm] = useState(false)
  const [requestReason, setRequestReason] = useState('')

  const handleSubmitManagerRequest = async (e) => {
    e.preventDefault()
    
    if (!requestReason || requestReason.trim().length < 20) {
      addToast({ message: 'Please provide a detailed reason (minimum 20 characters)', type: 'error' })
      return
    }

    try {
      setLoading(true)
      const response = await api.requestManagerRole({ reason: requestReason })
      updateUser(response.data.user)
      addToast({ message: response.data.message || 'Manager request submitted successfully!', type: 'success' })
      setRequestReason('')
      setShowRequestForm(false)
    } catch (error) {
      const errorMsg = error.response?.data?.error || error.message
      addToast({ message: errorMsg, type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleApproveRequest = async () => {
    try {
      setLoading(true)
      const response = await api.reviewManagerRequest({ action: 'approve' })
      updateUser(response.data.user)
      addToast({ message: 'Manager request approved! Welcome to the manager role.', type: 'success' })
    } catch (error) {
      const errorMsg = error.response?.data?.error || error.message
      addToast({ message: errorMsg, type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const requestStatus = user?.managerRequest?.status || 'none'
  const isManager = user?.role === 'manager'
  const isPending = requestStatus === 'pending'
  const isRejected = requestStatus === 'rejected'

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Profile Settings">
      <div className="space-y-6">
        {/* User Info */}
        <div className="bg-gradient-to-r from-slate-50 to-violet-50 rounded-xl p-5 border border-slate-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-2 h-2 bg-violet-500 rounded-full"></span>
            Account Information
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 px-3 bg-white rounded-lg">
              <span className="text-sm text-gray-600 font-medium">Name:</span>
              <span className="text-sm font-semibold text-gray-800">{user?.name}</span>
            </div>
            <div className="flex items-center justify-between py-2 px-3 bg-white rounded-lg">
              <span className="text-sm text-gray-600 font-medium">Email:</span>
              <span className="text-sm font-semibold text-gray-800">{user?.email}</span>
            </div>
            <div className="flex items-center justify-between py-2 px-3 bg-white rounded-lg">
              <span className="text-sm text-gray-600 font-medium">Role:</span>
              <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                isManager 
                  ? 'bg-violet-100 text-violet-700' 
                  : 'bg-gray-100 text-gray-700'
              }`}>
                {isManager ? '👔 Manager' : '👤 User'}
              </span>
            </div>
          </div>
        </div>

        {/* Manager Upgrade Section */}
        {!isManager && (
          <div className="space-y-4">
            {/* No Request - Show Info and Request Button */}
            {requestStatus === 'none' && (
              <div className="bg-white border-2 border-violet-200 rounded-xl p-5 shadow-sm">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-12 h-12 bg-violet-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-7 h-7 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Upgrade to Manager</h3>
                    <p className="text-sm text-gray-600 mb-3">
                      Become a manager to unlock powerful team collaboration features:
                    </p>
                    <ul className="space-y-1.5 mb-4">
                      <li className="flex items-center gap-2 text-sm text-gray-700">
                        <span className="w-1.5 h-1.5 bg-violet-500 rounded-full"></span>
                        Create and manage multiple teams
                      </li>
                      <li className="flex items-center gap-2 text-sm text-gray-700">
                        <span className="w-1.5 h-1.5 bg-violet-500 rounded-full"></span>
                        Track team expenses and budgets
                      </li>
                      <li className="flex items-center gap-2 text-sm text-gray-700">
                        <span className="w-1.5 h-1.5 bg-violet-500 rounded-full"></span>
                        Generate team analytics and reports
                      </li>
                      <li className="flex items-center gap-2 text-sm text-gray-700">
                        <span className="w-1.5 h-1.5 bg-violet-500 rounded-full"></span>
                        Invite and manage team members
                      </li>
                    </ul>

                    {!showRequestForm ? (
                      <button
                        onClick={() => setShowRequestForm(true)}
                        className="w-full px-4 py-3 bg-violet-600 text-white rounded-xl hover:bg-violet-700 font-semibold transition-all shadow-md hover:shadow-lg"
                      >
                        Request Manager Access
                      </button>
                    ) : (
                      <form onSubmit={handleSubmitManagerRequest} className="space-y-3">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Why do you need manager access? *
                          </label>
                          <textarea
                            value={requestReason}
                            onChange={(e) => setRequestReason(e.target.value)}
                            rows="4"
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-violet-500 transition-all resize-none"
                            placeholder="Please provide a detailed explanation (minimum 20 characters)&#10;&#10;Example: I need to manage expense tracking for my 5-person marketing team and create monthly budget reports..."
                            required
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            {requestReason.length}/20 characters minimum
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            disabled={loading || requestReason.trim().length < 20}
                            className="flex-1 px-4 py-3 bg-violet-600 text-white rounded-xl hover:bg-violet-700 disabled:bg-gray-300 disabled:cursor-not-allowed font-semibold transition-all"
                          >
                            {loading ? 'Submitting...' : 'Submit Request'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowRequestForm(false)
                              setRequestReason('')
                            }}
                            className="px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-semibold transition-all"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Pending Request */}
            {isPending && (
              <div className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-7 h-7 text-yellow-600 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-yellow-900 mb-2">Request Pending Review</h3>
                    <p className="text-sm text-yellow-800 mb-3">
                      Your manager access request is currently under review. You'll be notified once it's processed.
                    </p>
                    <div className="bg-white rounded-lg p-3 mb-4">
                      <p className="text-xs text-gray-500 mb-1">Your Reason:</p>
                      <p className="text-sm text-gray-700 italic">"{user?.managerRequest?.reason}"</p>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-yellow-700">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Requested on {new Date(user?.managerRequest?.requestedAt).toLocaleDateString()}
                    </div>

                    {/* Demo: Self-Approval Button */}
                    <div className="mt-4 pt-4 border-t border-yellow-200">
                      <p className="text-xs text-yellow-700 mb-2">
                        🎭 Demo Mode: Approve your own request for testing
                      </p>
                      <button
                        onClick={handleApproveRequest}
                        disabled={loading}
                        className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 font-medium transition-all text-sm"
                      >
                        {loading ? 'Approving...' : '✓ Approve Request (Demo)'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Rejected Request */}
            {isRejected && (
              <div className="bg-red-50 border-2 border-red-300 rounded-xl p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-7 h-7 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-red-900 mb-2">Request Declined</h3>
                    <p className="text-sm text-red-800 mb-3">
                      Your manager access request was not approved at this time.
                    </p>
                    <div className="flex items-center gap-2 text-xs text-red-700 mb-4">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Reviewed on {new Date(user?.managerRequest?.reviewedAt).toLocaleDateString()}
                    </div>
                    <button
                      onClick={() => {
                        // Reset request status to allow reapplication
                        setShowRequestForm(true)
                      }}
                      className="w-full px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 font-medium transition-all text-sm"
                    >
                      Submit New Request
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Manager Status - Already a Manager */}
        {isManager && (
          <div className="bg-gradient-to-r from-violet-50 to-purple-50 border-2 border-violet-300 rounded-xl p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 bg-violet-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <svg className="w-7 h-7 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-violet-900 mb-2">🎉 You're a Manager!</h3>
                <p className="text-sm text-violet-700 mb-3">
                  You have full access to all manager features including team management and advanced analytics.
                </p>
                <div className="bg-white rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">Available Features:</p>
                  <ul className="space-y-1">
                    <li className="flex items-center gap-2 text-sm text-gray-700">
                      <span className="text-green-500">✓</span>
                      Team Creation & Management
                    </li>
                    <li className="flex items-center gap-2 text-sm text-gray-700">
                      <span className="text-green-500">✓</span>
                      Team Budget Tracking
                    </li>
                    <li className="flex items-center gap-2 text-sm text-gray-700">
                      <span className="text-green-500">✓</span>
                      Advanced Reports & Analytics
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Close Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-semibold transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  )
}

export default ProfileSettings
