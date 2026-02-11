import { useState } from 'react'
import Modal from './Modal'
import * as api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'

const ProfileSettings = ({ isOpen, onClose }) => {
  const { user, updateUser } = useAuth()
  const { addToast } = useToast()
  const [loading, setLoading] = useState(false)

  const handleUpgradeToManager = async () => {
    try {
      setLoading(true)
      const response = await api.updateProfile({ role: 'manager' })
      updateUser(response.data)
      addToast({ message: 'Successfully upgraded to Manager!', type: 'success' })
      onClose()
    } catch (error) {
      const errorMsg = error.response?.data?.error || error.message
      addToast({ message: errorMsg, type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Profile Settings">
      <div className="space-y-6">
        {/* User Info */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Account Information</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Name:</span>
              <span className="text-sm font-medium">{user?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Email:</span>
              <span className="text-sm font-medium">{user?.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Role:</span>
              <span className={`text-sm font-semibold ${user?.role === 'manager' ? 'text-violet-600' : 'text-gray-600'}`}>
                {user?.role === 'manager' ? '👔 Manager' : '👤 User'}
              </span>
            </div>
          </div>
        </div>

        {/* Upgrade to Manager */}
        {user?.role !== 'manager' && (
          <div className="bg-violet-50 border border-violet-200 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-violet-900 mb-2">Upgrade to Manager</h3>
            <p className="text-sm text-violet-700 mb-3">
              Get access to team management features and advanced expense tracking.
            </p>
            <button
              onClick={handleUpgradeToManager}
              disabled={loading}
              className="w-full px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:bg-violet-300 disabled:cursor-not-allowed font-medium transition-colors"
            >
              {loading ? 'Upgrading...' : 'Become Manager'}
            </button>
          </div>
        )}
      </div>
    </Modal>
  )
}

export default ProfileSettings
